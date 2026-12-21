import { scarFinallyKingCoconut } from "./001-scar-finally-king";
import { arielSpectacularSingerCoconut } from "./002-ariel-spectacular-singer";
import { dumboNinthWonderOfTheUniverseCoconut } from "./018-dumbo-ninth-wonder-of-the-universe";
import type { CoconutDefinition } from "./types";

// Format Coconut cards (see README.md). A Coconut is not a card of the game
// (ruling Q1), so these definitions are exported only here ("./cards/coconut")
// and never join the card catalog, the deck lookups or the legacy card map.

/** Every Coconut at its current version, in catalog order. */
export const allCoconuts: CoconutDefinition[] = [
  scarFinallyKingCoconut,
  arielSpectacularSingerCoconut,
  dumboNinthWonderOfTheUniverseCoconut,
];

export const allCoconutsById: Record<string, CoconutDefinition> = {};
for (const coconut of allCoconuts) {
  allCoconutsById[coconut.id] = coconut;
}

export {
  scarFinallyKingCoconut,
  arielSpectacularSingerCoconut,
  dumboNinthWonderOfTheUniverseCoconut,
};
export {
  coconutDeckInput,
  coconutEngineCard,
  coconutInstanceId,
  withCoconuts,
} from "./coconut-card";
export type { CoconutDefinition, CoconutTextSource, CoconutVersionLabel } from "./types";
