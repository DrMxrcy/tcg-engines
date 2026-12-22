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
import { mrIncredibleSuperStrongCoconut } from "./011-mr-incredible-super-strong";
import { moanaCuriousExplorerCoconut } from "./012-moana-curious-explorer";
import { johnSilverGreedyTreasureSeekerCoconut } from "./013-john-silver-greedy-treasure-seeker";
import { robinHoodSneakySleuthCoconut } from "./014-robin-hood-sneaky-sleuth";
import { tinkerBellGiantFairyCoconut } from "./015-tinker-bell-giant-fairy";
import { sisuEmboldenedWarriorCoconut } from "./016-sisu-emboldened-warrior";
import { pocahontasPeacekeeperCoconut } from "./017-pocahontas-peacekeeper";
import { dumboNinthWonderOfTheUniverseCoconut } from "./018-dumbo-ninth-wonder-of-the-universe";
import { woodyBuzzLightyearBestBuddiesCoconut } from "./019-woody-buzz-lightyear-best-buddies";
import { belleAndBeastCertainAsTheSunCoconut } from "./020-belle-and-beast-certain-as-the-sun";
import { peterPanTinkerBellFastFriendsCoconut } from "./021-peter-pan-tinker-bell-fast-friends";
import { theMadrigalFamilyEveryGenerationCoconut } from "./022-the-madrigal-family-every-generation";
import { aladdinAndGenieMischievousPalsCoconut } from "./023-aladdin-and-genie-mischievous-pals";
import { theVineToweringStalkCoconut } from "./024-the-vine-towering-stalk";
import { darkwingDuckAndLaunchpadStCanardsFinestCoconut } from "./025-darkwing-duck-and-launchpad-st-canards-finest";
import { peteBadGuyCoconut } from "./026-pete-bad-guy";
import { theBlackCauldronCoconut } from "./027-the-black-cauldron";
import { meridaWispConjurerCoconut } from "./028-merida-wisp-conjurer";
import { judyHoppsUncoveringCluesCoconut } from "./029-judy-hopps-uncovering-clues";
import { mauiHalfSharkCoconut } from "./030-maui-half-shark";
import { scroogeMcduckReformedEbenezerCoconut } from "./031-scrooge-mcduck-reformed-ebenezer";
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
  mrIncredibleSuperStrongCoconut,
  moanaCuriousExplorerCoconut,
  johnSilverGreedyTreasureSeekerCoconut,
  robinHoodSneakySleuthCoconut,
  tinkerBellGiantFairyCoconut,
  sisuEmboldenedWarriorCoconut,
  pocahontasPeacekeeperCoconut,
  dumboNinthWonderOfTheUniverseCoconut,
  woodyBuzzLightyearBestBuddiesCoconut,
  belleAndBeastCertainAsTheSunCoconut,
  peterPanTinkerBellFastFriendsCoconut,
  theMadrigalFamilyEveryGenerationCoconut,
  aladdinAndGenieMischievousPalsCoconut,
  theVineToweringStalkCoconut,
  darkwingDuckAndLaunchpadStCanardsFinestCoconut,
  peteBadGuyCoconut,
  theBlackCauldronCoconut,
  meridaWispConjurerCoconut,
  judyHoppsUncoveringCluesCoconut,
  mauiHalfSharkCoconut,
  scroogeMcduckReformedEbenezerCoconut,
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
  mrIncredibleSuperStrongCoconut,
  moanaCuriousExplorerCoconut,
  johnSilverGreedyTreasureSeekerCoconut,
  robinHoodSneakySleuthCoconut,
  tinkerBellGiantFairyCoconut,
  sisuEmboldenedWarriorCoconut,
  pocahontasPeacekeeperCoconut,
  dumboNinthWonderOfTheUniverseCoconut,
  woodyBuzzLightyearBestBuddiesCoconut,
  belleAndBeastCertainAsTheSunCoconut,
  peterPanTinkerBellFastFriendsCoconut,
  theMadrigalFamilyEveryGenerationCoconut,
  aladdinAndGenieMischievousPalsCoconut,
  theVineToweringStalkCoconut,
  darkwingDuckAndLaunchpadStCanardsFinestCoconut,
  peteBadGuyCoconut,
  theBlackCauldronCoconut,
  meridaWispConjurerCoconut,
  judyHoppsUncoveringCluesCoconut,
  mauiHalfSharkCoconut,
  scroogeMcduckReformedEbenezerCoconut,
};
export {
  coconutCollectionInstanceId,
  coconutDeckInput,
  coconutEngineCard,
  coconutInstanceId,
  withCoconuts,
} from "./coconut-card";
export type { CoconutDefinition, CoconutTextSource, CoconutVersionLabel } from "./types";
