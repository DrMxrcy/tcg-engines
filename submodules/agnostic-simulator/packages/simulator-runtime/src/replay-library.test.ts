import { describe, expect, it, vi } from "vitest";
import type { ReplayPlaybackV1 } from "@tcg/game-page-contract";
import { materializeReplayFrameAtCursor } from "@tcg/game-page-contract/replay-materializer";
import {
  createReplayArchive,
  listDeviceReplays,
  loadReplayWithSource,
  parseReplayArchive,
  replayArchiveFilename,
  ReplayArchiveError,
  type SavedBrowserReplay,
} from "./replay-library";

const playback: ReplayPlaybackV1 = {
  schemaVersion: 1,
  trust: "server_authoritative",
  publishedAt: "2026-09-07T12:00:00.000Z",
  resources: { cards: { card1: { name: "Test card" } } },
  presentation: {
    schemaVersion: 1,
    manifestId: "a".repeat(64),
    catalog: { revision: "b".repeat(64), url: "https://assets.example/catalog.json" },
    records: {},
    aliases: {},
  },
  presentationBindings: { printingIdByInstanceId: {} },
  replay: {
    version: 3,
    gameId: "game-1",
    matchId: "match-1",
    gameType: "flesh-and-blood",
    seed: "seed",
    participants: [
      { id: "p1", seat: 1, displayName: "One" },
      { id: "p2", seat: 2, displayName: "Two" },
    ],
    initialState: { turn: 1 },
    checkpoints: [],
    steps: [],
    metadata: {
      totalMoves: 0,
      totalTurns: 1,
      createdAt: "2026-09-07T11:00:00.000Z",
      completedAt: "2026-09-07T12:00:00.000Z",
    },
  },
};

describe("canonical replay archive", () => {
  it("round trips the complete canonical payload and marks imports unverified", async () => {
    const archive = createReplayArchive(playback);
    const imported = await parseReplayArchive(
      new File([archive], replayArchiveFilename(playback), { type: archive.type }),
      "flesh-and-blood",
    );
    expect(imported.trust).toBe("player_authored_unverified");
    expect(imported.resources).toEqual(playback.resources);
    expect(imported.presentation).toEqual(playback.presentation);
    expect(imported.presentationBindings).toEqual(playback.presentationBindings);
    expect(imported.replay).toEqual(playback.replay);
  });

  it("materializes a card reveal from the archive without a server request", async () => {
    const recorded: ReplayPlaybackV1 = {
      ...playback,
      resources: {
        cardInstances: { hero: "hero-definition" },
        cardDefinitions: { "hero-definition": { name: "Hero" } },
      },
      replay: {
        ...playback.replay,
        initialState: { visibleCardIds: ["hero"] },
        steps: [
          {
            acceptedMove: {
              stateVersion: 1,
              turnNumber: 1,
              actorId: "p1",
              moveId: "reveal",
              timestamp: 1,
            },
            patches: [{ op: "add", path: "/visibleCardIds/-", value: "attack" }],
            resourcePatches: [
              { op: "add", path: "/cardInstances/attack", value: "attack-definition" },
              {
                op: "add",
                path: "/cardDefinitions/attack-definition",
                value: { name: "Attack" },
              },
            ],
            logs: [],
          },
        ],
      },
    };
    const archive = createReplayArchive(recorded);
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockRejectedValue(new Error("Network unavailable"));
    let imported: ReplayPlaybackV1;
    try {
      imported = await parseReplayArchive(new File([archive], "fab.replay.zip"), "flesh-and-blood");
      expect(fetchSpy).not.toHaveBeenCalled();
    } finally {
      fetchSpy.mockRestore();
    }

    expect(materializeReplayFrameAtCursor(imported, 0).resources).toEqual(recorded.resources);
    expect(materializeReplayFrameAtCursor(imported, 1)).toMatchObject({
      state: { visibleCardIds: ["hero", "attack"] },
      resources: {
        cardInstances: { hero: "hero-definition", attack: "attack-definition" },
        cardDefinitions: {
          "hero-definition": { name: "Hero" },
          "attack-definition": { name: "Attack" },
        },
      },
    });
  });

  it("rejects a valid replay imported into the wrong game", async () => {
    const archive = createReplayArchive(playback);
    await expect(
      parseReplayArchive(new File([archive], "test.replay.zip"), "cyberpunk"),
    ).rejects.toThrow("Replay belongs to flesh-and-blood, not cyberpunk");
  });

  it("rejects an archive whose manifest identity was altered", async () => {
    const bytes = new Uint8Array(await createReplayArchive(playback).arrayBuffer());
    const needle = new TextEncoder().encode("game-1");
    const replacement = new TextEncoder().encode("game-x");
    const offset = bytes.findIndex((_, index) =>
      needle.every((value, needleIndex) => bytes[index + needleIndex] === value),
    );
    bytes.set(replacement, offset);

    await expect(parseReplayArchive(new File([bytes], "tampered.replay.zip"))).rejects.toThrow(
      "Replay manifest does not match replay.json",
    );
  });
});

describe("crafted ZIP files", () => {
  interface Entry {
    name: string;
    declaredSize?: number;
    localOffset?: number;
    method?: number;
  }
  /** One local entry with `data`, and a directory whose entries all describe those bytes. */
  const craftedZip = (data: Uint8Array, entries: Entry[], directoryOffset?: number) => {
    const local = new Uint8Array(30 + data.length);
    new DataView(local.buffer).setUint32(0, 0x04034b50, true);
    local.set(data, 30);
    const directory = entries.map((entry) => {
      const name = new TextEncoder().encode(entry.name);
      const bytes = new Uint8Array(46 + name.length);
      const view = new DataView(bytes.buffer);
      view.setUint32(0, 0x02014b50, true);
      view.setUint16(10, entry.method ?? 0, true);
      view.setUint32(20, data.length, true);
      view.setUint32(24, entry.declaredSize ?? data.length, true);
      view.setUint16(28, name.length, true);
      view.setUint32(42, entry.localOffset ?? 0, true);
      bytes.set(name, 46);
      return bytes;
    });
    const end = new Uint8Array(22);
    const view = new DataView(end.buffer);
    view.setUint32(0, 0x06054b50, true);
    view.setUint16(10, entries.length, true);
    view.setUint32(16, directoryOffset ?? local.length, true);
    return new File([local, ...directory, end], "crafted.replay.zip");
  };
  const replayBytes = new TextEncoder().encode(JSON.stringify(playback));

  it("reads a crafted file that is valid", async () => {
    const imported = await parseReplayArchive(craftedZip(replayBytes, [{ name: "replay.json" }]));
    expect(imported.replay.gameId).toBe("game-1");
  });

  it("refuses an uncompressed entry that declares another size", async () => {
    await expect(
      parseReplayArchive(craftedZip(replayBytes, [{ name: "replay.json", declaredSize: 0 }])),
    ).rejects.toBeInstanceOf(ReplayArchiveError);
  });

  it("does not copy the same bytes for every directory entry", async () => {
    const data = new Uint8Array(1024 * 1024);
    const entries = Array.from({ length: 200 }, (_, index) => ({
      name: `${index}.bin`,
      declaredSize: 0,
    }));
    const slice = vi.spyOn(Uint8Array.prototype, "slice");
    try {
      await expect(parseReplayArchive(craftedZip(data, entries))).rejects.toBeInstanceOf(
        ReplayArchiveError,
      );
      const copied = slice.mock.results.reduce(
        (sum, result) => sum + (result.type === "return" ? result.value.byteLength : 0),
        0,
      );
      expect(copied).toBeLessThan(2 * 1024 * 1024);
    } finally {
      slice.mockRestore();
    }
  });

  it("does not unpack a second entry with the same name", async () => {
    const entry = { name: "replay.json" };
    await expect(parseReplayArchive(craftedZip(replayBytes, [entry, entry]))).rejects.toThrow(
      "the same file twice",
    );
  });

  it.each([
    ["directory", craftedZip(replayBytes, [{ name: "replay.json" }], 0xfffffff0)],
    ["entry", craftedZip(replayBytes, [{ name: "replay.json", localOffset: 0xfffffff0 }])],
    ["compressed data", craftedZip(replayBytes, [{ name: "replay.json", method: 8 }])],
  ])("gives the archive error for a bad %s", async (_, file) => {
    await expect(parseReplayArchive(file)).rejects.toBeInstanceOf(ReplayArchiveError);
  });
});

describe("replay size limits and old saves", () => {
  const gzip = async (bytes: BlobPart) =>
    new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream("gzip")));

  it("stops unpacking a small file that expands beyond the limit", async () => {
    const bomb = await (await gzip(new Uint8Array(40 * 1024 * 1024))).arrayBuffer();
    expect(bomb.byteLength).toBeLessThan(1024 * 1024);
    await expect(parseReplayArchive(new File([bomb], "bomb.json.gz"))).rejects.toThrow(
      "expands beyond the allowed size",
    );
  });

  it("one corrupt old save does not stop saved replays from being listed", async () => {
    // Gzip header, then nonsense.
    const corrupt = new Uint8Array([0x1f, 0x8b, 8, 0, 0, 0, 0, 0, 0, 0, 255, 255, 255]).buffer;
    const answer = <T>(result: T) => {
      const request = { result, onsuccess: null as null | (() => void), onerror: null };
      queueMicrotask(() => request.onsuccess?.());
      return request;
    };
    const legacyNames = ["lorcana-replays", "cyberpunk-replays", "gundam-replays"];
    vi.stubGlobal("indexedDB", {
      databases: async () => legacyNames.map((name) => ({ name })),
      open: (name: string) =>
        answer({
          close: () => {},
          objectStoreNames: { contains: () => true },
          transaction: () => ({
            objectStore: () => ({
              index: () => ({ getAll: () => answer([]) }),
              getAll: () => answer(legacyNames.includes(name) ? [{ data: corrupt }] : []),
            }),
          }),
        }),
    });
    try {
      await expect(listDeviceReplays()).resolves.toEqual([]);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

describe("old saves after a storage error", () => {
  const answer = <T>(result: T, error?: Error) => {
    const request = {
      result,
      error,
      onsuccess: null as null | (() => void),
      onerror: null as null | (() => void),
    };
    queueMicrotask(() => (error ? request.onerror?.() : request.onsuccess?.()));
    return request;
  };
  /** Three old databases with one save each, and the shared store they are copied into. */
  const setup = async () => {
    vi.resetModules();
    let library = await import("./replay-library");
    const reload = async () => {
      vi.resetModules();
      library = await import("./replay-library");
    };
    const saved = new Map<string, SavedBrowserReplay>();
    const opened: string[] = [];
    const broken = new Set<string>();
    vi.stubGlobal("indexedDB", {
      databases: async () => {
        if (broken.has("databases")) throw new Error("storage unavailable");
        return ["lorcana", "cyberpunk", "gundam"].map((slug) => ({ name: `${slug}-replays` }));
      },
      open: (name: string) => {
        opened.push(name);
        if (broken.has(name)) return answer(null, new Error("storage unavailable"));
        const gameType = name.replace("-replays", "");
        const saves = (
          broken.has("quota") && gameType === "lorcana" ? ["game-1", "big"] : ["game-1"]
        )
          .map((gameId) => ({ ...playback, replay: { ...playback.replay, gameType, gameId } }))
          .map((save) => ({ data: new TextEncoder().encode(JSON.stringify(save)).buffer }));
        return answer({
          close: () => {},
          objectStoreNames: { contains: () => true },
          transaction: () => {
            const transaction = {
              oncomplete: null as null | (() => void),
              objectStore: () => store,
            };
            const store = {
              getAll: () => answer(name === "tcg-replays" ? [...saved.values()] : saves),
              put: (value: SavedBrowserReplay) => {
                if (value.gameId === "big") throw new Error("storage is full");
                saved.set(value.gameSlug, value);
                queueMicrotask(() => transaction.oncomplete?.());
              },
            };
            return transaction;
          },
        });
      },
    });
    const list = async () => (await library.listDeviceReplays()).map((replay) => replay.gameSlug);
    return { list, opened, broken, saved, reload };
  };

  it("one old database that fails does not hide the others, and is tried again", async () => {
    const { list, opened, broken } = await setup();
    broken.add("lorcana-replays");
    try {
      expect((await list()).sort()).toEqual(["cyberpunk", "gundam"]);
      broken.clear();
      expect((await list()).sort()).toEqual(["cyberpunk", "gundam", "lorcana"]);
      await list();
      expect(opened.filter((name) => name === "gundam-replays")).toHaveLength(1);
      expect(opened.filter((name) => name === "lorcana-replays")).toHaveLength(2);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("lists the replays on the call after a failed migration", async () => {
    const { list, broken } = await setup();
    broken.add("databases");
    try {
      expect(await list()).toEqual([]);
      broken.clear();
      expect(await list()).toHaveLength(3);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("does not bring back a deleted replay when another one can't be copied", async () => {
    const { list, broken, saved } = await setup();
    broken.add("quota");
    try {
      expect((await list()).sort()).toEqual(["cyberpunk", "gundam", "lorcana"]);
      saved.delete("lorcana");
      expect((await list()).sort()).toEqual(["cyberpunk", "gundam"]);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("does not copy an old save again after the page is loaded again", async () => {
    const { list, saved, reload } = await setup();
    const items = new Map<string, string>();
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => items.get(key) ?? null,
      setItem: (key: string, value: string) => void items.set(key, value),
    });
    try {
      expect((await list()).sort()).toEqual(["cyberpunk", "gundam", "lorcana"]);
      saved.delete("lorcana");
      const kept = saved.get("gundam");
      await reload();
      expect((await list()).sort()).toEqual(["cyberpunk", "gundam"]);
      expect(saved.get("gundam")).toBe(kept);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("copies the old saves when the browser storage can't be read or written", async () => {
    const { list } = await setup();
    const blocked = () => {
      throw new Error("blocked");
    };
    vi.stubGlobal("localStorage", { getItem: blocked, setItem: blocked });
    try {
      expect(await list()).toHaveLength(3);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("never runs two migrations at the same time", async () => {
    const { list, opened, broken } = await setup();
    broken.add("lorcana-replays");
    try {
      await Promise.all([list(), list()]);
      expect(opened.filter((name) => name === "lorcana-replays")).toHaveLength(1);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

describe("loadReplayWithSource", () => {
  it("plays the cloud replay when this browser has no saved copy", async () => {
    vi.stubGlobal("indexedDB", {
      open: () => {
        const request = {
          result: null,
          error: new DOMException("storage unavailable"),
          onsuccess: null as null | (() => void),
          onerror: null as null | (() => void),
          onupgradeneeded: null as null | (() => void),
        };
        queueMicrotask(() => request.onerror?.());
        return request;
      },
    });
    const fetcher = vi.fn(async (url: string) => {
      if (url.endsWith("/chat")) return new Response("no", { status: 404 });
      return Response.json({
        ...playback,
        chatMessages: [
          {
            id: "baked",
            senderPlayerId: "p2",
            senderSeat: 2,
            kind: "text",
            text: "secret",
            timestamp: 1,
          },
        ],
      });
    });

    try {
      const loaded = await loadReplayWithSource({
        gameSlug: "cyberpunk",
        gameId: "missing-on-device",
        cloudUrl: "https://api.example/replays/missing-on-device",
        preferredSource: "device",
        fetcher,
      });
      expect(loaded.source).toBe("cloud");
      expect(loaded.playback.replay.gameId).toBe("game-1");
      expect(loaded.playback.chatMessages).toBeUndefined();
      expect(fetcher).toHaveBeenCalledTimes(2);
      expect(fetcher).toHaveBeenCalledWith(
        "https://api.example/replays/missing-on-device/chat",
        expect.objectContaining({ credentials: "include" }),
      );
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("attaches participant chat and ignores chat baked into the public document", async () => {
    const fetcher = vi.fn(async (url: string) => {
      if (url.endsWith("/chat")) {
        return Response.json({
          object: "replay_chat",
          data: [
            {
              id: "chat-1",
              senderPlayerId: "p1",
              senderSeat: 1,
              kind: "text",
              text: "hello",
              timestamp: 10,
            },
          ],
        });
      }
      return Response.json({
        ...playback,
        chatMessages: [
          {
            id: "baked",
            senderPlayerId: "p2",
            senderSeat: 2,
            kind: "text",
            text: "secret",
            timestamp: 1,
          },
        ],
      });
    });

    const loaded = await loadReplayWithSource({
      gameSlug: "cyberpunk",
      gameId: "game-1",
      cloudUrl: "https://api.example/replays/game-1",
      fetcher,
    });

    expect(loaded.playback.chatMessages).toEqual([
      {
        id: "chat-1",
        senderPlayerId: "p1",
        senderSeat: 1,
        kind: "text",
        text: "hello",
        timestamp: 10,
      },
    ]);
  });
});
