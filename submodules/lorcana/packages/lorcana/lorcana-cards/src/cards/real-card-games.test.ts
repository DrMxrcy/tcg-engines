// Plan 384: random games with real cards. At every step the player who has to act must have a
// move that works, and nobody may be shown a card that is hidden from them.
// More games: REAL_CARD_GAMES=60 REAL_CARD_FROM=1000 bun test src/cards/real-card-games.test.ts
import { expect, it } from "bun:test";
import type { LorcanaCard } from "@tcg/lorcana-types";
import { LorcanaMultiplayerTestEngine, PLAYER_ONE, PLAYER_TWO } from "@tcg/lorcana-engine/testing";
import { getAllCards } from "./index";

const FROM = Number(process.env.REAL_CARD_FROM ?? 0);
const GAMES = Number(process.env.REAL_CARD_GAMES ?? 3);
const STEPS = Number(process.env.REAL_CARD_STEPS ?? (process.env.REAL_CARD_FROM ? 250 : 80));

const createRandom = (seed: number) => (limit: number) => {
  seed = (seed * 48271) % 2147483647;
  return seed % limit;
};

/** Plays one game with random moves of the bot's lists and returns what went wrong. */
const playGame = (cards: LorcanaCard[], game: number): string[] => {
  const random = createRandom(7919 * (game + 1));
  const draw = (count: number) => Array.from({ length: count }, () => cards[random(cards.length)]!);
  // Half of the games start in the middle: more cards to play, and more odd situations.
  const side = () =>
    game % 2 === 0
      ? { hand: draw(7), inkwell: draw(2 + random(6)), deck: draw(30) }
      : {
          hand: draw(6 + random(10)),
          inkwell: draw(8 + random(4)),
          discard: draw(random(8)),
          play: draw(8)
            .filter(({ cardType }) => cardType !== "action")
            .map((card) => ({
              card,
              isDrying: false,
              exerted: random(3) === 0,
              damage: card.cardType === "character" ? random(card.willpower) : 0,
            })),
          deck: draw(random(4) === 0 ? 3 : 25),
        };
  const seats = 2 + (game % 3);
  const others = ["player_three", "player_four"].slice(0, seats - 2);
  const players = [PLAYER_ONE, PLAYER_TWO, ...others] as string[];
  const server = LorcanaMultiplayerTestEngine.createWithFixture(side(), side(), {
    seed: `real-${game}`,
    additionalPlayers: Object.fromEntries(others.map((id) => [id, side()])),
  }).asServer();
  const nameOf = (id: unknown) => {
    const card = server.getCardDefinitionByInstanceId(id as never) as LorcanaCard | undefined;
    return card ? `${card.name} ${card.set}/${card.cardNumber}` : String(id);
  };
  const problems: string[] = [];
  let what = "";
  const report = (kind: string, detail: string) =>
    problems.push(`${kind} ${what}: ${detail} (game ${game}, ${seats} players)`);

  for (let step = 0; step < STEPS; step += 1) {
    const state = server.getState();
    if (state.ctx.status.gameEnded) break;
    const actor = server.getCurrentActorId() as string;
    const pending = state.G.pendingEffects[0];
    const bagItem = state.G.triggeredAbilities.bag.items[0];
    what = pending
      ? `${pending.kind} of ${nameOf(pending.sourceCardId)}`
      : bagItem
        ? `trigger of ${nameOf(bagItem.sourceId)}`
        : "main";
    const { cardIndex } = state.ctx.zones.private;
    const isInOthersHand = (id: string) => {
      const zone = cardIndex[id]?.zoneKey ?? "";
      return zone.startsWith("hand:") && zone !== `hand:${actor}`;
    };
    const offers = server.enumerateAutomatedActionsForCurrentActor().candidates;

    // A prompt of this player may offer the cards of a hand they look at.
    const prompt =
      pending?.chooserId === actor ? (JSON.stringify(pending.selectionContext) ?? "") : "";
    for (const offer of offers) {
      const targets = "targets" in offer ? ((offer.targets ?? []) as readonly string[]) : [];
      const hidden = targets.find((id) => isInOthersHand(id) && !prompt.includes(`"${id}"`));
      if (hidden) report("HAND CARD OFFERED", `${offer.family} ${nameOf(hidden)}`);
    }

    if (step % 5 === 0) {
      for (const playerID of players) {
        const board = server.engine
          .getRuntime()
          .getProjectedBoardView({ role: "player", playerID }, { serverTimestamp: 0 } as never);
        const { bagEffects, cards: shown } = board as unknown as {
          bagEffects: { chooserId?: string; sourceId?: string }[];
          cards: Record<string, { hidden?: boolean }>;
        };
        // Who answers an ability knows its source, also when that went to a hidden zone (plan 408).
        const text = JSON.stringify({
          ...board,
          bagEffects: bagEffects.map((entry) =>
            entry.chooserId === playerID ? { ...entry, sourceId: undefined } : entry,
          ),
        });
        for (const [zone, ids] of Object.entries(state.ctx.zones.private.zoneCards)) {
          // Players keep the ids of their own hand, and of ink they saw.
          if (!/^(hand|deck|inkwell):/.test(zone) || zone === `hand:${playerID}`) continue;
          // A card its board lists openly was revealed to this player.
          const isKnownInk = (id: string) =>
            zone === `inkwell:${playerID}` &&
            !(state.ctx.zones.private.cardMeta[id] as { unseenInk?: boolean } | undefined)
              ?.unseenInk;
          // Cards this player looks at now, or that a card reveals to everybody.
          const isOffered = (id: string) =>
            (playerID === actor ||
              (JSON.stringify(pending?.effect) ?? "").includes('"revealAll":true')) &&
            prompt.includes(`"${id}"`);
          const leaked = ids.find(
            (id) =>
              !isKnownInk(id) &&
              !isOffered(id) &&
              text.includes(`"${id}"`) &&
              (!shown[id] || shown[id].hidden),
          );
          if (leaked) report("HIDDEN CARD SHOWN", `${nameOf(leaked)} in ${zone} to ${playerID}`);
        }
      }
    }

    if (offers.length === 0 || random(6) === 0) {
      if (server.dispatch("passTurn", actor as never, {} as never).success) continue;
      if (offers.length === 0) {
        report("NO MOVE", `${actor} can't act`);
        break;
      }
    }
    const offer = offers[random(offers.length)]!;
    const result = server.executeAutomatedActionCandidateForCurrentActor(offer);
    if (!result.success) {
      const card = "cardId" in offer ? ` ${nameOf(offer.cardId)}` : "";
      report("REFUSED MOVE", `${offer.family}${card} ${JSON.stringify(result).slice(0, 200)}`);
      break;
    }
  }
  return problems;
};

it("random games with real cards never get stuck and show no hidden card", async () => {
  const cards = ((await getAllCards()) as LorcanaCard[]).filter(({ id }) => id);
  const problems: string[] = [];
  for (let game = FROM; game < FROM + GAMES; game += 1) {
    const found = [];
    try {
      found.push(...playGame(cards, game));
    } catch (error) {
      found.push(`CRASH ${String((error as Error).stack).slice(0, 500)} (game ${game})`);
    }
    problems.push(...found);
    // A long run can be stopped at any time.
    if (process.env.REAL_CARD_FROM) {
      console.log([`RCGDONE ${game}`, ...found.map((line) => `RCG ${line}`)].join("\n"));
    }
  }
  expect(problems).toEqual([]);
}, 3_600_000);
