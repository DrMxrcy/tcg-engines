import { scarFinallyKingCoconut } from "./001-scar-finally-king";
import { arielSpectacularSingerCoconut } from "./002-ariel-spectacular-singer";
import { winnieThePoohHunnyWizardCoconut } from "./003-winnie-the-pooh-hunny-wizard";
import { stitchRockStarCoconut } from "./004-stitch-rock-star";
import { ursulaDeceiverOfAllCoconut } from "./005-ursula-deceiver-of-all";
import { mickeyMouseBraveLittleTailorCoconut } from "./006-mickey-mouse-brave-little-tailor";
import { mufasaRulerOfPrideRockCoconut } from "./007-mufasa-ruler-of-pride-rock";
import { nickWildeWilyFoxCoconut } from "./008-nick-wilde-wily-fox";
import { snowWhiteMerryAsTheMorningCoconut } from "./009-snow-white-merry-as-the-morning";
import { donaldDuckFredHoneywellCoconut } from "./010-donald-duck-fred-honeywell";
import { moanaCuriousExplorerCoconut } from "./012-moana-curious-explorer";
import { johnSilverGreedyTreasureSeekerCoconut } from "./013-john-silver-greedy-treasure-seeker";
import { sisuEmboldenedWarriorCoconut } from "./016-sisu-emboldened-warrior";
import { pocahontasPeacekeeperCoconut } from "./017-pocahontas-peacekeeper";
import { dumboNinthWonderOfTheUniverseCoconut } from "./018-dumbo-ninth-wonder-of-the-universe";
import { woodyBuzzLightyearBestBuddiesCoconut } from "./019-woody-buzz-lightyear-best-buddies";
import { peterPanTinkerBellFastFriendsCoconut } from "./021-peter-pan-tinker-bell-fast-friends";
import { theVineToweringStalkCoconut } from "./024-the-vine-towering-stalk";
import { meridaWispConjurerCoconut } from "./028-merida-wisp-conjurer";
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
  stitchRockStarCoconut,
  ursulaDeceiverOfAllCoconut,
  mickeyMouseBraveLittleTailorCoconut,
  mufasaRulerOfPrideRockCoconut,
  nickWildeWilyFoxCoconut,
  snowWhiteMerryAsTheMorningCoconut,
  donaldDuckFredHoneywellCoconut,
  moanaCuriousExplorerCoconut,
  johnSilverGreedyTreasureSeekerCoconut,
  sisuEmboldenedWarriorCoconut,
  pocahontasPeacekeeperCoconut,
  dumboNinthWonderOfTheUniverseCoconut,
  woodyBuzzLightyearBestBuddiesCoconut,
  peterPanTinkerBellFastFriendsCoconut,
  theVineToweringStalkCoconut,
  meridaWispConjurerCoconut,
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
  stitchRockStarCoconut,
  ursulaDeceiverOfAllCoconut,
  mickeyMouseBraveLittleTailorCoconut,
  mufasaRulerOfPrideRockCoconut,
  nickWildeWilyFoxCoconut,
  snowWhiteMerryAsTheMorningCoconut,
  donaldDuckFredHoneywellCoconut,
  moanaCuriousExplorerCoconut,
  johnSilverGreedyTreasureSeekerCoconut,
  sisuEmboldenedWarriorCoconut,
  pocahontasPeacekeeperCoconut,
  dumboNinthWonderOfTheUniverseCoconut,
  woodyBuzzLightyearBestBuddiesCoconut,
  peterPanTinkerBellFastFriendsCoconut,
  theVineToweringStalkCoconut,
  meridaWispConjurerCoconut,
  mauiHalfSharkCoconut,
};
export {
  coconutDeckInput,
  coconutEngineCard,
  coconutInstanceId,
  withCoconuts,
} from "./coconut-card";
export type { CoconutDefinition, CoconutTextSource, CoconutVersionLabel } from "./types";
