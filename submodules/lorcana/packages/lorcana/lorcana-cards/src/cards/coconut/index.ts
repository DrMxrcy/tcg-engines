import { scarFinallyKingCoconut } from "./001-scar-finally-king";
import { arielSpectacularSingerCoconut } from "./002-ariel-spectacular-singer";
import { winnieThePoohHunnyWizardCoconut } from "./003-winnie-the-pooh-hunny-wizard";
import { ursulaDeceiverOfAllCoconut } from "./005-ursula-deceiver-of-all";
import { mickeyMouseBraveLittleTailorCoconut } from "./006-mickey-mouse-brave-little-tailor";
import { donaldDuckFredHoneywellCoconut } from "./010-donald-duck-fred-honeywell";
import { moanaCuriousExplorerCoconut } from "./012-moana-curious-explorer";
import { johnSilverGreedyTreasureSeekerCoconut } from "./013-john-silver-greedy-treasure-seeker";
import { sisuEmboldenedWarriorCoconut } from "./016-sisu-emboldened-warrior";
import { dumboNinthWonderOfTheUniverseCoconut } from "./018-dumbo-ninth-wonder-of-the-universe";
import { theVineToweringStalkCoconut } from "./024-the-vine-towering-stalk";
import { mauiHalfSharkCoconut } from "./030-maui-half-shark";
import type { CoconutDefinition } from "./types";

// Format Coconut cards (see README.md). A Coconut is not a card of the game
// (ruling Q1), so these definitions are exported only here ("./cards/coconut")
// and never join the card catalog, the deck lookups or the legacy card map.

/** Every Coconut at its current version, in catalog order. */
export const allCoconuts: CoconutDefinition[] = [
  scarFinallyKingCoconut,
  arielSpectacularSingerCoconut,
  winnieThePoohHunnyWizardCoconut,
  ursulaDeceiverOfAllCoconut,
  mickeyMouseBraveLittleTailorCoconut,
  donaldDuckFredHoneywellCoconut,
  moanaCuriousExplorerCoconut,
  johnSilverGreedyTreasureSeekerCoconut,
  sisuEmboldenedWarriorCoconut,
  dumboNinthWonderOfTheUniverseCoconut,
  theVineToweringStalkCoconut,
  mauiHalfSharkCoconut,
];

export const allCoconutsById: Record<string, CoconutDefinition> = {};
for (const coconut of allCoconuts) {
  allCoconutsById[coconut.id] = coconut;
}

export {
  scarFinallyKingCoconut,
  arielSpectacularSingerCoconut,
  winnieThePoohHunnyWizardCoconut,
  ursulaDeceiverOfAllCoconut,
  mickeyMouseBraveLittleTailorCoconut,
  donaldDuckFredHoneywellCoconut,
  moanaCuriousExplorerCoconut,
  johnSilverGreedyTreasureSeekerCoconut,
  sisuEmboldenedWarriorCoconut,
  dumboNinthWonderOfTheUniverseCoconut,
  theVineToweringStalkCoconut,
  mauiHalfSharkCoconut,
};
export {
  coconutDeckInput,
  coconutEngineCard,
  coconutInstanceId,
  withCoconuts,
} from "./coconut-card";
export type { CoconutDefinition, CoconutTextSource, CoconutVersionLabel } from "./types";
