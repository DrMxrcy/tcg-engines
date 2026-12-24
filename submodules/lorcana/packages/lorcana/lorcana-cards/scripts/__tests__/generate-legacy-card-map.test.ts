import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  collectCardFiles,
  collectValidatedTests,
  generateLegacyCardMapRows,
  NEW_CARDS_ROOT,
  normalizeKind,
  normalizeSlug,
} from "../generate-legacy-card-map";

// The legacy repository is not part of this one, so the tests build a small
// copy of both card trees.
const NEW_FILES = [
  "001/actions/064-friends-on-the-other-side.ts",
  "001/characters/176-cerberus-three-headed-dog.ts",
  "001/characters/index.ts",
  "001/characters/characters.ts",
  "001/characters/test-helpers.ts",
  "002/actions/063-im-stuck.ts",
  "002/characters/205-cinderella-ballroom-sensation-enchanted.ts",
  "008/characters/004-goofy-groundbreaking-chef.ts",
  "008/characters/004-goofy-groundbreaking-chef.test.ts",
];
const LEGACY_FILES = [
  "001/characters/176-cerberus-threeheaded-dog.ts",
  "001/songs/064-friends-on-the-other-side.ts",
  "002/actions/063-i-m-stuck-.ts",
  "008/character/004-goofy-groundbreaking-chef.ts",
  "008/character/004-goofy-groundbreaking-chef.test.ts",
];

let root = "";
let newRoot = "";
let legacyRoot = "";

function writeFiles(base: string, files: readonly string[]): void {
  for (const file of files) {
    const target = path.join(base, file);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, "export {};\n");
  }
}

function rowFor(newCardPath: string) {
  const rows = generateLegacyCardMapRows(newRoot, legacyRoot);
  return rows.find((row) => row.new_card_path === path.join(newRoot, newCardPath));
}

describe("generate-legacy-card-map", () => {
  beforeAll(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), "legacy-card-map-"));
    newRoot = path.join(root, "new");
    legacyRoot = path.join(root, "legacy");
    writeFiles(newRoot, NEW_FILES);
    writeFiles(legacyRoot, LEGACY_FILES);
    fs.writeFileSync(
      path.join(newRoot, "AUDIT_INVENTORY.md"),
      [
        "- [x] **008/characters/004-goofy-groundbreaking-chef.test.ts**",
        "- [ ] **002/actions/063-im-stuck.test.ts**",
      ].join("\n"),
    );
  });

  afterAll(() => {
    fs.rmSync(root, { recursive: true, force: true });
  });

  it("normalizes known kind aliases", () => {
    expect(normalizeKind("character")).toBe("characters");
    expect(normalizeKind("songs")).toBe("actions");
    expect(normalizeKind("abilities")).toBeNull();
  });

  it("normalizes punctuation drift used by legacy filenames", () => {
    expect(normalizeSlug("031-world-s-greatest-criminal-mind")).toBe(
      "worlds greatest criminal mind",
    );
    expect(normalizeSlug("063-i-m-stuck-")).toBe("im stuck");
    expect(normalizeSlug("176-cerberus-threeheaded-dog")).toBe("cerberus threeheaded dog");
    expect(normalizeSlug("176-cerberus-three-headed-dog")).toBe("cerberus three headed dog");
  });

  it("maps the goofy example card and test paths", () => {
    expect(rowFor("008/characters/004-goofy-groundbreaking-chef.ts")).toEqual({
      sort_name: "goofy groundbreaking chef",
      new_card_path: path.join(newRoot, "008/characters/004-goofy-groundbreaking-chef.ts"),
      new_test_path: path.join(newRoot, "008/characters/004-goofy-groundbreaking-chef.test.ts"),
      legacy_card_path: path.join(legacyRoot, "008/character/004-goofy-groundbreaking-chef.ts"),
      legacy_test_path: path.join(
        legacyRoot,
        "008/character/004-goofy-groundbreaking-chef.test.ts",
      ),
      match_type: "exact",
      validated_by_llm: "true",
    });
  });

  it("reads validated tests from checked audit inventory entries only", () => {
    expect([...collectValidatedTests(newRoot)]).toEqual([
      path.join(newRoot, "008/characters/004-goofy-groundbreaking-chef.test.ts"),
    ]);
  });

  it("matches punctuation-drifted filenames by slug, then by card number", () => {
    expect(rowFor("002/actions/063-im-stuck.ts")).toMatchObject({
      legacy_card_path: path.join(legacyRoot, "002/actions/063-i-m-stuck-.ts"),
      match_type: "exact",
    });
    expect(rowFor("001/characters/176-cerberus-three-headed-dog.ts")).toMatchObject({
      legacy_card_path: path.join(legacyRoot, "001/characters/176-cerberus-threeheaded-dog.ts"),
      match_type: "number_only",
    });
  });

  it("falls back from legacy songs to new actions", () => {
    expect(rowFor("001/actions/064-friends-on-the-other-side.ts")?.legacy_card_path).toBe(
      path.join(legacyRoot, "001/songs/064-friends-on-the-other-side.ts"),
    );
  });

  it("excludes index, aggregator, and helper files", () => {
    for (const cards of [collectCardFiles(newRoot), collectCardFiles(NEW_CARDS_ROOT)]) {
      expect(cards.length).toBeGreaterThan(0);
      for (const card of cards) {
        expect(path.basename(card.absolutePath)).toMatch(/^\d{3}-.*\.ts$/);
      }
    }
  });

  it("sorts by normalized card name instead of numeric prefix", () => {
    expect(generateLegacyCardMapRows(newRoot, legacyRoot).map((row) => row.sort_name)).toEqual([
      "cerberus three headed dog",
      "cinderella ballroom sensation enchanted",
      "friends on the other side",
      "goofy groundbreaking chef",
      "im stuck",
    ]);
  });

  it("marks unresolved cards as missing instead of guessing", () => {
    expect(rowFor("002/characters/205-cinderella-ballroom-sensation-enchanted.ts")).toMatchObject({
      legacy_card_path: "MISSING",
      legacy_test_path: "MISSING",
      match_type: "missing",
      validated_by_llm: "false",
    });
  });
});
