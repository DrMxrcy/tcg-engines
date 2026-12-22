import type { AbilityDefinition, InkType, LorcanaCard } from "@tcg/lorcana-types";

/**
 * Version footer printed on a Coconut's official image ("[Format Coconut] • Beta 2.1").
 * Add a label here when Ravensburger prints a new one.
 */
export type CoconutVersionLabel = "Beta" | "Beta 1.1" | "Beta 2" | "Beta 2.1" | "Beta 3";

/** Where a Coconut's text was read, word for word. */
export type CoconutTextSource = {
  /** The official image the text was read from (catalog number, Discord post). */
  image: string;
  /** Date the text was checked against that image (YYYY-MM-DD). */
  checkedOn: string;
};

/**
 * A Format Coconut card. A Coconut is not a card of the game (ruling Q1, plan
 * 152): it is outside the game and never part of a deck, so it is not a
 * `LorcanaCard` and stays out of the card catalog, the deck lookups and the
 * legacy card map. `coconutEngineCard` builds the definition the engine runs
 * from the player's `command` zone.
 */
export type CoconutDefinition = {
  /** Stable id, "coconut-" plus the catalog number ("coconut-002"). */
  id: string;
  /** Number in the official app catalog (001-030); the Beta 3 Coconuts after it. */
  catalogNumber: number;
  name: string;
  /** Absent when the Coconut has no version name (The Black Cauldron). */
  version?: string;
  /** "Ariel - Spectacular Singer" */
  fullName: string;
  /** Version footer of the text this definition carries. */
  versionLabel: CoconutVersionLabel;
  /** One ink, or two for a dual-ink Coconut (both count toward the deck's 3 inks, Q10). */
  inkType: InkType[];
  /**
   * Full names of the cards a deck may have up to 4 copies of: the linked card,
   * plus any extra card the Coconut's text names (Q11). Feeds
   * `validateCoconutDeck` through `coconutDeckInput`.
   */
  fourCopyCardNames: string[];
  /** The reminder line on the image, word for word. */
  reminderText: string;
  /** The ability text on the image, word for word ({I}, {L}, {S}, {E} for the icons). */
  text: string;
  source: CoconutTextSource;
  /**
   * Cards the text brings from outside the game ("from your collection"), one
   * copy of each. They are not part of the deck or its copy limits (ruling Q4).
   */
  collection?: LorcanaCard[];
  /** The abilities in the normal ability DSL, as if printed on a card. */
  abilities: AbilityDefinition[];
};
