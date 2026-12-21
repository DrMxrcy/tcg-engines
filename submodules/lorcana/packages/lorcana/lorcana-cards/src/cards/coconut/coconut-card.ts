import {
  LANGUAGES,
  type CharacterCard,
  type CoconutDeckInput,
  type I18nProperties,
  type Languages,
} from "@tcg/lorcana-types";
import type { CoconutDefinition } from "./types";

/**
 * The engine definition of a Coconut: a card definition with the Coconut's
 * abilities that the engine keeps in its player's `command` zone (plan 156).
 * It is never in play and no effect chooses or counts it, so its card type and
 * zero stats only satisfy the definition shape.
 */
export function coconutEngineCard(coconut: CoconutDefinition): CharacterCard {
  const text = `${coconut.reminderText} ${coconut.text}`;
  const i18n = Object.fromEntries(
    LANGUAGES.map((language) => [
      language,
      {
        name: coconut.name,
        ...(coconut.version === undefined ? {} : { version: coconut.version }),
        text,
      },
    ]),
  ) as Record<Languages, I18nProperties>;
  const collectorNumber = String(coconut.catalogNumber).padStart(3, "0");
  return {
    id: coconut.id,
    canonicalId: `ci_${coconut.id}`,
    slug: `lorcana-ci_${coconut.id}`,
    printings: [
      {
        id: coconut.id,
        artId: coconut.id,
        setCode: "coconut",
        collectorNumber,
        rarity: "special",
        imageUrl: "",
      },
    ],
    cardType: "character",
    name: coconut.name,
    ...(coconut.version === undefined ? {} : { version: coconut.version }),
    fullName: coconut.fullName,
    inkType: [...coconut.inkType],
    cost: 0,
    inkable: false,
    strength: 0,
    willpower: 0,
    lore: 0,
    classifications: [],
    set: "coconut",
    cardNumber: coconut.catalogNumber,
    text,
    abilities: coconut.abilities,
    i18n,
  };
}

/** What `validateCoconutDeck` needs from a Coconut. */
export function coconutDeckInput(coconut: CoconutDefinition): CoconutDeckInput {
  return { inkTypes: [...coconut.inkType], fourCopyCardNames: [...coconut.fourCopyCardNames] };
}

/** Card instance id the match gives a player's Coconut. */
export function coconutInstanceId(playerId: string): string {
  return `${playerId}-coconut`;
}

type CardsMaps = {
  cardInstances: Record<string, string>;
  owners: Record<string, string[]>;
};

/**
 * Add each player's Coconut to a match: its instance joins the player's cards
 * (the engine takes it out of the deck into the `command` zone at setup), the
 * match rules name it, and its engine definition goes into the card catalog.
 * The input maps are not changed. A player with no entry plays without one.
 *
 * @returns `cardsMaps` and `matchRules` for `LorcanaServer`, and the
 *   definitions to add to its `cardCatalog`.
 */
export function withCoconuts(args: {
  cardsMaps: CardsMaps;
  coconuts: Readonly<Record<string, CoconutDefinition>>;
}): {
  cardsMaps: CardsMaps;
  matchRules: { coconut: { cardIds: Record<string, string> } };
  cardDefinitions: Record<string, CharacterCard>;
} {
  const cardInstances = { ...args.cardsMaps.cardInstances };
  const owners: Record<string, string[]> = {};
  for (const [playerId, cards] of Object.entries(args.cardsMaps.owners)) {
    owners[playerId] = [...cards];
  }
  const cardIds: Record<string, string> = {};
  const cardDefinitions: Record<string, CharacterCard> = {};
  for (const [playerId, coconut] of Object.entries(args.coconuts)) {
    const instanceId = coconutInstanceId(playerId);
    if (cardInstances[instanceId] !== undefined) {
      throw new Error(`withCoconuts: card instance ${instanceId} already exists`);
    }
    cardInstances[instanceId] = coconut.id;
    (owners[playerId] ??= []).push(instanceId);
    cardIds[playerId] = instanceId;
    cardDefinitions[coconut.id] = coconutEngineCard(coconut);
  }
  return {
    cardsMaps: { cardInstances, owners },
    matchRules: { coconut: { cardIds } },
    cardDefinitions,
  };
}
