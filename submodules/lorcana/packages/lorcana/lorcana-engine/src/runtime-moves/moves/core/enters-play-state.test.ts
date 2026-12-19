import { describe, expect, it } from "bun:test";
import type { CharacterCard } from "@tcg/lorcana-types";
import { LorcanaMultiplayerTestEngine, PLAYER_ONE, createMockCharacter } from "../../../testing";

// CR 4.3.3 / 6.7.9: effects that modify how a card enters play apply before it
// is put into play; the card is never observable in play without its enter
// state. A "whenever you play a character" trigger therefore sees the entering
// card already exerted / damaged, and lethal entry damage is only checked at
// the next game state check (CR 1.8.1), after the play trigger is added to the
// bag (CR 4.3.4.2). Shift and normal play must behave the same.

function playObserver(id: string, filters?: Array<{ type: "damaged" | "exerted" }>) {
  return createMockCharacter({
    id,
    name: `Observer ${id}`,
    cost: 1,
    abilities: [
      {
        id: `${id}-1`,
        type: "triggered",
        text: "Whenever you play a character, gain 1 lore.",
        trigger: {
          event: "play",
          on: {
            controller: "you",
            cardType: "character",
            ...(filters ? { filters } : {}),
          },
          timing: "whenever",
        },
        effect: { type: "gain-lore", amount: 1, target: "CONTROLLER" },
      } as unknown as NonNullable<CharacterCard["abilities"]>[number],
    ],
  });
}

const damagedObserver = playObserver("enter-state-damaged-observer", [{ type: "damaged" }]);
const exertedObserver = playObserver("enter-state-exerted-observer", [{ type: "exerted" }]);
const anyObserver = playObserver("enter-state-any-observer");

const shiftBase = createMockCharacter({
  id: "enter-state-base",
  name: "Entry Base",
  cost: 2,
  willpower: 2,
});

function entering(
  id: string,
  opts: { damage?: number; exerted?: boolean; willpower?: number; shift?: boolean },
): CharacterCard {
  const abilities: NonNullable<CharacterCard["abilities"]> = [];
  if (opts.damage) {
    abilities.push({
      id: `${id}-dmg`,
      type: "static",
      text: `This character enters play with ${opts.damage} damage.`,
      effect: { type: "enters-with-damage", amount: opts.damage },
    } as unknown as NonNullable<CharacterCard["abilities"]>[number]);
  }
  if (opts.exerted) {
    abilities.push({
      id: `${id}-ex`,
      type: "static",
      text: "This character enters play exerted.",
      effect: { type: "restriction", restriction: "enters-play-exerted", target: "SELF" },
    } as unknown as NonNullable<CharacterCard["abilities"]>[number]);
  }
  if (opts.shift) {
    abilities.push({
      id: `${id}-shift`,
      type: "keyword",
      keyword: "Shift",
      cost: { ink: 1 },
      text: "Shift 1",
    } as unknown as NonNullable<CharacterCard["abilities"]>[number]);
  }
  return createMockCharacter({
    id,
    name: opts.shift ? "Entry Base" : `Entering ${id}`,
    ...(opts.shift ? { version: `Shifted ${id}` } : {}),
    cost: 3,
    willpower: opts.willpower ?? 5,
    abilities,
  });
}

function play(
  card: CharacterCard,
  observer: CharacterCard,
  mode: "normal" | "shift",
  baseDamage = 0,
) {
  const engine = LorcanaMultiplayerTestEngine.createWithFixture({
    hand: [card],
    play: mode === "shift" ? [observer, { card: shiftBase, damage: baseDamage }] : [observer],
    inkwell: card.cost,
    deck: 2,
  });
  const result =
    mode === "shift"
      ? engine.asPlayerOne().playCard(card, {
          cost: {
            cost: "shift",
            shiftTarget: engine.findCardInstanceId(shiftBase, "play", PLAYER_ONE),
          },
        })
      : engine.asPlayerOne().playCard(card);
  expect(result).toBeSuccessfulCommand();
  return engine;
}

describe("enter-play state is applied before the card is in play (CR 4.3.3, 6.7.9)", () => {
  for (const mode of ["normal", "shift"] as const) {
    describe(mode, () => {
      it("a played-character trigger filtering on damage sees enters-with-damage", () => {
        const card = entering(`enter-dmg-${mode}`, { damage: 1, shift: mode === "shift" });
        const engine = play(card, damagedObserver, mode);
        expect(engine.asPlayerOne().getCard(card).damage).toBe(1);
        expect(engine.getLore(PLAYER_ONE)).toBe(1);
      });

      it("a played-character trigger filtering on exerted sees enters-play-exerted", () => {
        const card = entering(`enter-ex-${mode}`, { exerted: true, shift: mode === "shift" });
        const engine = play(card, exertedObserver, mode);
        expect(engine.asPlayerOne().isExerted(card)).toBe(true);
        expect(engine.getLore(PLAYER_ONE)).toBe(1);
      });

      it("lethal entry damage banishes at the game state check, after the play trigger", () => {
        // normal: 1 willpower, enters with 1 damage.
        // shift: 2 willpower, base carries 1 damage, enters with 1 more.
        const card = entering(`enter-lethal-${mode}`, {
          damage: 1,
          willpower: mode === "shift" ? 2 : 1,
          shift: mode === "shift",
        });
        const engine = play(card, anyObserver, mode, mode === "shift" ? 1 : 0);
        expect(engine.asPlayerOne().getCardZone(card)).toBe("discard");
        expect(engine.getLore(PLAYER_ONE)).toBe(1);
      });
    });
  }
});
