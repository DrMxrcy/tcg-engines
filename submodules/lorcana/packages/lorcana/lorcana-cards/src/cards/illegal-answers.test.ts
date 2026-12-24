// A client can send any answer to a prompt, not only what the prompt offers. An answer the
// rules do not allow must be refused and leave the game as it was (CR 1.7.6, 1.7.7).
import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { teethAndAmbitions } from "./002/actions/130-teeth-and-ambitions";
import { luciferCunningCat } from "./002/characters/085-lucifer-cunning-cat";
import { divebomb } from "./003/actions/128-divebomb";
import { scarHeartlessHunter } from "./006/characters/127-scar-heartless-hunter";
import { hadesFastTalker } from "./007/characters/052-hades-fast-talker";
import { madameMedusaDeceivingPartner } from "./008/characters/047-madame-medusa-deceiving-partner";
import { doYouWantToBuildASnowman } from "./011/actions/061-do-you-want-to-build-a-snowman";
import { bellwetherHighlyQualified } from "./014/characters/159-bellwether-highly-qualified";

const own = createMockCharacter({ id: "illegal-own", name: "Own", cost: 1, willpower: 6 });
const cheap = createMockCharacter({ id: "illegal-cheap", name: "Cheap", cost: 1, willpower: 6 });
const other = createMockCharacter({ id: "illegal-other", name: "Other", cost: 2, willpower: 6 });
const reckless = createMockCharacter({
  id: "illegal-reckless",
  name: "Reckless",
  cost: 2,
  strength: 5,
  abilities: [{ id: "illegal-reckless-1", type: "keyword", keyword: "Reckless" }],
});
const weak = createMockCharacter({ id: "illegal-weak", name: "Weak", cost: 1, strength: 1 });
const warded = createMockCharacter({
  id: "illegal-warded",
  name: "Warded",
  cost: 9,
  abilities: [{ id: "illegal-warded-1", type: "keyword", keyword: "Ward" }],
});

type Game = LorcanaMultiplayerTestEngine;

function answerBag(game: Game, params: Record<string, unknown>) {
  const [bag] = game.asPlayerOne().getBagEffects();
  return game.asPlayerOne().resolveBag(bag!.id, params as never);
}

describe("illegal answers are refused", () => {
  it("`playerTargets` can't name a card: Bellwether can't move a Warded character", () => {
    const game = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [bellwetherHighlyQualified],
        inkwell: bellwetherHighlyQualified.cost,
        discard: [own],
        deck: 2,
      },
      { play: [warded, cheap], deck: 2 },
    );
    const me = game.asPlayerOne();
    const wardedId = game.findCardInstanceId(warded, "play", PLAYER_TWO);
    const cheapId = game.findCardInstanceId(cheap, "play", PLAYER_TWO);
    const discardId = game.findCardInstanceId(own, "discard", PLAYER_ONE);
    expect(me.playCard(bellwetherHighlyQualified)).toBeSuccessfulCommand();

    for (const params of [
      { targets: [wardedId] },
      { playerTargets: [wardedId] },
      { playerTargets: wardedId },
      { playerTargets: [discardId] },
      { targets: [cheapId], playerTargets: [wardedId] },
    ]) {
      expect(answerBag(game, { resolveOptional: true, ...params })).not.toBeSuccessfulCommand();
    }
    expect(me.getCardZone(wardedId)).toBe("play");
    expect(me.getCardZone(discardId)).toBe("discard");

    expect(answerBag(game, { resolveOptional: true, targets: [cheapId] })).toBeSuccessfulCommand();
    expect(me.getCardZone(cheapId)).toBe("inkwell");
  });

  for (const card of [hadesFastTalker, madameMedusaDeceivingPartner, scarHeartlessHunter]) {
    it(`${card.name}: an opposing character can't be the one of yours that pays`, () => {
      const game = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [card], play: [own], inkwell: card.cost, deck: 2 },
        { play: [cheap, other], deck: 2 },
      );
      const cheapId = game.findCardInstanceId(cheap, "play", PLAYER_TWO);
      const otherId = game.findCardInstanceId(other, "play", PLAYER_TWO);
      expect(game.asPlayerOne().playCard(card)).toBeSuccessfulCommand();
      expect(
        answerBag(game, { resolveOptional: true, targets: [cheapId, otherId] }),
      ).not.toBeSuccessfulCommand();

      const ownId = game.findCardInstanceId(own, "play", PLAYER_ONE);
      expect(
        answerBag(game, { resolveOptional: true, targets: [ownId, cheapId] }),
      ).toBeSuccessfulCommand();
    });
  }

  it('declining a later "may" does not let an illegal card through', () => {
    const triggered = createMockCharacter({
      id: "illegal-later-may",
      name: "Later May",
      cost: 1,
      abilities: [
        {
          id: "illegal-later-may-1",
          type: "triggered",
          trigger: { event: "play", on: "SELF", timing: "when" },
          effect: {
            type: "sequence",
            steps: [
              {
                type: "deal-damage",
                amount: 1,
                target: {
                  selector: "chosen",
                  count: 1,
                  owner: "opponent",
                  zones: ["play"],
                  cardTypes: ["character"],
                  filter: [{ type: "cost-comparison", comparison: "less-or-equal", value: 1 }],
                },
              },
              {
                type: "optional",
                chooser: "CONTROLLER",
                effect: { type: "draw", amount: 1, target: "CONTROLLER" },
              },
            ],
          },
        },
      ],
    });
    const game = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [triggered], inkwell: 1, deck: 2 },
      { play: [cheap, other], deck: 2 },
    );
    const cheapId = game.findCardInstanceId(cheap, "play", PLAYER_TWO);
    const otherId = game.findCardInstanceId(other, "play", PLAYER_TWO);
    expect(game.asPlayerOne().playCard(triggered)).toBeSuccessfulCommand();
    expect(
      answerBag(game, { resolveOptional: false, targets: [otherId] }),
    ).not.toBeSuccessfulCommand();
    expect(answerBag(game, { resolveOptional: false, targets: [cheapId] })).toBeSuccessfulCommand();
    expect(game.asPlayerTwo().getDamage(cheap)).toBe(1);
    expect(game.asPlayerTwo().getDamage(other)).toBe(0);
  });

  it("Teeth and Ambitions: both characters can't be opposing", () => {
    const game = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [teethAndAmbitions], play: [own], inkwell: teethAndAmbitions.cost, deck: 2 },
      { play: [cheap, other], deck: 2 },
    );
    const me = game.asPlayerOne();
    expect(me.playCard(teethAndAmbitions, { targets: [cheap, other] })).not.toBeSuccessfulCommand();
    expect(me.playCard(teethAndAmbitions, { targets: [other] })).not.toBeSuccessfulCommand();
    expect(me.playCard(teethAndAmbitions, { targets: [own, other] })).toBeSuccessfulCommand();
    expect(me.getDamage(own)).toBe(2);
    expect(game.asPlayerTwo().getDamage(other)).toBe(2);
  });

  it("Divebomb: an opponent's Reckless character can't be the one you banish", () => {
    const game = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [divebomb], play: [own], inkwell: divebomb.cost, deck: 2 },
      { play: [reckless, weak], deck: 2 },
    );
    expect(
      game.asPlayerOne().playCard(divebomb, { targets: [reckless, weak] }),
    ).not.toBeSuccessfulCommand();
    expect(game.asPlayerTwo().getCardZone(weak)).toBe("play");
  });

  it("Lucifer - Cunning Cat: an opponent with no action card can't choose to discard one", () => {
    const game = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [luciferCunningCat], inkwell: luciferCunningCat.cost, deck: 1 },
      { hand: [own, cheap, other], deck: 1 },
    );
    expect(game.asPlayerOne().playCard(luciferCunningCat)).toBeSuccessfulCommand();
    const opponent = game.asPlayerTwo();
    expect(opponent.resolveNextPending({ choiceIndex: 1 })).not.toBeSuccessfulCommand();
    expect(opponent.getPendingEffects()).toHaveLength(1);
    expect(opponent.resolveNextPending({ choiceIndex: 0 })).toBeSuccessfulCommand();
  });

  it("Do You Want to Build A Snowman?: an opponent with no character can't choose to banish one", () => {
    const game = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [doYouWantToBuildASnowman], inkwell: doYouWantToBuildASnowman.cost, deck: 2 },
      { deck: 5 },
    );
    expect(game.asPlayerOne().playCard(doYouWantToBuildASnowman)).toBeSuccessfulCommand();
    const opponent = game.asPlayerTwo();
    expect(opponent.resolveNextPending({ choiceIndex: 1 })).not.toBeSuccessfulCommand();
    expect(opponent.resolveNextPending({ choiceIndex: 0 })).toBeSuccessfulCommand();
    expect(game.asPlayerOne().getLore(PLAYER_ONE)).toBe(3);
  });
});
