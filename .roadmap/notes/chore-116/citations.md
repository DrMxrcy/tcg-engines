# CHORE-116 CR 2.3.0 citation audit (ink/app 327f52626, fork diff 6de59de1c..327f52626)

Scope: added lines in lorcana-engine/src and lorcana-cards (all hits are tests) citing a rule number, plus the plan's named resolve-bag line.

| file:line | old cite | new cite | 2.3.0 rule text | verdict |
|---|---|---|---|---|
| lorcana-cards/src/cards/001/characters/107-captain-hook-ruthless-pirate.test.ts:49 | 8.7.3 | 8.7.3 | The second ability means “You can’t declare the end of your turn if this character is ready and can challenge  | ok |
| lorcana-cards/src/cards/001/items/033-lantern.test.ts:162 | 4.3.6 | 4.3.6 | Payment modifiers that apply to “the next [Card Type] you play” always apply to the next card of that type you | ok |
| lorcana-cards/src/cards/001/items/033-lantern.test.ts:165 | 4.3.6 | 4.3.6 | Payment modifiers that apply to “the next [Card Type] you play” always apply to the next card of that type you | ok |
| lorcana-cards/src/cards/002/characters/006-dopey-always-playful.test.ts:82 | 3.2.1.3 | 3.2.1.3 | Effects that end at “the start of your turn” or at “the start of your next turn” end. | ok |
| lorcana-cards/src/cards/002/characters/189-namaari-morning-mist.test.ts:173 | 8.3.3 | 8.3.3 | The second is a static ability that creates a challenging limiter. This ability means “If an opponent would ch | ok |
| lorcana-cards/src/cards/003/characters/073-friar-tuck-priest-of-nottingham.test.ts:114 | 6.7.5 | 6.7.6 | If multiple players would act at the same time because of a resolving effect, the active player performs their | stale -> fixed |
| lorcana-cards/src/cards/003/characters/113-maui-soaring-demigod.test.ts:40 | 8.7.3 | 8.7.3 | The second ability means “You can’t declare the end of your turn if this character is ready and can challenge  | ok |
| lorcana-cards/src/cards/003/characters/113-maui-soaring-demigod.test.ts:80 | 8.7.3 | 8.7.3 | The second ability means “You can’t declare the end of your turn if this character is ready and can challenge  | ok |
| lorcana-cards/src/cards/003/items/099-starlight-vial.test.ts:57 | 4.3.6 | 4.3.6 | Payment modifiers that apply to “the next [Card Type] you play” always apply to the next card of that type you | ok |
| lorcana-cards/src/cards/003/items/099-starlight-vial.test.ts:58 | 1.5.5.1 | 1.5.5.1 | Singing a song (see 5.4.4.2) is an alternate cost. | ok |
| lorcana-cards/src/cards/003/items/201-map-of-treasure-planet.test.ts:66 | 4.3.2.3 | 4.3.2.3 | Third, the player determines the total cost needed to play the card. The total cost is the ink cost or alterna | ok |
| lorcana-cards/src/cards/004/characters/117-namaari-heir-of-fang.test.ts:100 | 6.1.6 | 6.1.6 | If an ability or effect refers to “another” or “other,” it refers to any card that effect or ability doesn’t o | ok |
| lorcana-cards/src/cards/004/items/032-record-player.test.ts:182 | 8.11.3 | 8.11.3 | If an effect says a character “counts as having +N cost to sing songs” and is applied to a character with Sing | ok |
| lorcana-cards/src/cards/004/locations/033-atlantica-concert-hall.test.ts:76 | 8.11.3 | 8.11.3 | If an effect says a character “counts as having +N cost to sing songs” and is applied to a character with Sing | ok |
| lorcana-cards/src/cards/005/characters/015-minnie-mouse-drum-major.test.ts:140 | 6.1.14.1 | 6.1.14.1 | To reveal a card, the player shows the face of the card to all other players in the game. The player can revea | ok |
| lorcana-cards/src/cards/005/characters/085-anna-diplomatic-queen.test.ts:174 | 6.1.5.1 | 6.1.5.1 | If the effect is “[A} to [B}” or “[A]. If you do, [B],” [A] is required as a part of the resolving effect. [A] | ok |
| lorcana-cards/src/cards/005/characters/143-pacha-emperors-guide.test.ts:43 | 6.2.4 | 6.2.4 | Some triggered abilities are written as “[Trigger Condition], if [Secondary Condition], [Effect].” Such an abi | ok |
| lorcana-cards/src/cards/005/characters/143-pacha-emperors-guide.test.ts:92 | 6.2.4 | 6.2.4 | Some triggered abilities are written as “[Trigger Condition], if [Secondary Condition], [Effect].” Such an abi | ok |
| lorcana-cards/src/cards/005/items/098-prince-johns-mirror.test.ts:131 | 6.2.4 | 6.2.4 | Some triggered abilities are written as “[Trigger Condition], if [Secondary Condition], [Effect].” Such an abi | ok |
| lorcana-cards/src/cards/005/locations/102-tropical-rainforest-jaguar-lair.test.ts:78 | 8.7.3 | 8.7.3 | The second ability means “You can’t declare the end of your turn if this character is ready and can challenge  | ok |
| lorcana-cards/src/cards/006/characters/041-juju-mama-odies-companion.test.ts:102 | 1.2.3 | 1.2.3 | If an effect tells a player to do something, the player does as much as possible even if some part of that eff | ok |
| lorcana-cards/src/cards/006/characters/041-juju-mama-odies-companion.test.ts:102 | 6.1.2 | 6.1.2 | A card’s abilities and effects are made up of one or more sentences, separated by periods. Each sentence is a  | ok |
| lorcana-cards/src/cards/006/characters/041-juju-mama-odies-companion.test.ts:127 | 1.2.3 | 1.2.3 | If an effect tells a player to do something, the player does as much as possible even if some part of that eff | ok |
| lorcana-cards/src/cards/006/characters/041-juju-mama-odies-companion.test.ts:127 | 6.1.2 | 6.1.2 | A card’s abilities and effects are made up of one or more sentences, separated by periods. Each sentence is a  | ok |
| lorcana-cards/src/cards/006/characters/074-honey-lemon-chemical-genius.test.ts:42 | 6.1.5.1 | 6.1.5.1 | If the effect is “[A} to [B}” or “[A]. If you do, [B],” [A] is required as a part of the resolving effect. [A] | ok |
| lorcana-cards/src/cards/006/characters/074-honey-lemon-chemical-genius.test.ts:71 | 6.1.5.1 | 6.1.5.1 | If the effect is “[A} to [B}” or “[A]. If you do, [B],” [A] is required as a part of the resolving effect. [A] | ok |
| lorcana-cards/src/cards/006/characters/p2-011-honey-lemon-chemical-genius-challenge.test.ts:44 | 6.1.5.1 | 6.1.5.1 | If the effect is “[A} to [B}” or “[A]. If you do, [B],” [A] is required as a part of the resolving effect. [A] | ok |
| lorcana-cards/src/cards/006/characters/p2-011-honey-lemon-chemical-genius-challenge.test.ts:75 | 6.1.5.1 | 6.1.5.1 | If the effect is “[A} to [B}” or “[A]. If you do, [B],” [A] is required as a part of the resolving effect. [A] | ok |
| lorcana-cards/src/cards/006/items/031-naveens-ukulele.test.ts:96 | 8.11.3 | 8.11.3 | If an effect says a character “counts as having +N cost to sing songs” and is applied to a character with Sing | ok |
| lorcana-cards/src/cards/007/actions/201-restoring-atlantis.test.ts:91 | 6.4.2.1 | 6.4.2.1 | Continuous static abilities generated from resolved effects affect all cards in play, game rules, and game sta | ok |
| lorcana-cards/src/cards/007/characters/029-pongo-dear-old-dad.test.ts:46 | 4.3.6 | 4.3.6 | Payment modifiers that apply to “the next [Card Type] you play” always apply to the next card of that type you | ok |
| lorcana-cards/src/cards/007/characters/059-yzma-transformed-kitten.test.ts:120 | 6.2.4 | 6.2.4 | Some triggered abilities are written as “[Trigger Condition], if [Secondary Condition], [Effect].” Such an abi | ok |
| lorcana-cards/src/cards/007/characters/059-yzma-transformed-kitten.test.ts:132 | 6.2.4 | 6.2.4 | Some triggered abilities are written as “[Trigger Condition], if [Secondary Condition], [Effect].” Such an abi | ok |
| lorcana-cards/src/cards/007/characters/159-belle-apprentice-inventor.test.ts:190 | 4.3.2 | 4.3.2 | The process for playing a card listed in sections 4.3.2.1 through 4.3.2.4 applies to all cards that can be pla | ok |
| lorcana-cards/src/cards/007/characters/159-belle-apprentice-inventor.test.ts:191 | 4.3.2 | 4.3.2 | The process for playing a card listed in sections 4.3.2.1 through 4.3.2.4 applies to all cards that can be pla | ok |
| lorcana-cards/src/cards/007/characters/161-dawson-puzzling-sleuth.test.ts:98 | 6.1.13.1 | 6.1.13.1 | During – An ability with this duration applies only at the specified moment or within a specific period listed | ok |
| lorcana-cards/src/cards/007/characters/161-dawson-puzzling-sleuth.test.ts:98 | 6.1.13.6 | 6.1.13.6 | Some abilities and effects use a combination of the durations above. Such an ability or effect is active and f | ok |
| lorcana-cards/src/cards/007/items/044-the-glass-slipper.test.ts:97 | 6.1.14.1 | 6.1.14.1 | To reveal a card, the player shows the face of the card to all other players in the game. The player can revea | ok |
| lorcana-cards/src/cards/008/actions/177-down-in-new-orleans.test.ts:30 | 4.3.6 | 4.3.6 | Payment modifiers that apply to “the next [Card Type] you play” always apply to the next card of that type you | ok |
| lorcana-cards/src/cards/008/characters/005-antonio-madrigal-friend-to-all.test.ts:172 | 6.1.13.1 | 6.1.13.1 | During – An ability with this duration applies only at the specified moment or within a specific period listed | ok |
| lorcana-cards/src/cards/008/characters/005-antonio-madrigal-friend-to-all.test.ts:172 | 6.1.13.6 | 6.1.13.6 | Some abilities and effects use a combination of the durations above. Such an ability or effect is active and f | ok |
| lorcana-cards/src/cards/008/characters/005-antonio-madrigal-friend-to-all.test.ts:186 | 6.1.14.1 | 6.1.14.1 | To reveal a card, the player shows the face of the card to all other players in the game. The player can revea | ok |
| lorcana-cards/src/cards/008/characters/034-alma-madrigal-accepting-grandmother.test.ts:176 | 6.1.13.1 | 6.1.13.1 | During – An ability with this duration applies only at the specified moment or within a specific period listed | ok |
| lorcana-cards/src/cards/008/characters/034-alma-madrigal-accepting-grandmother.test.ts:176 | 6.1.13.6 | 6.1.13.6 | Some abilities and effects use a combination of the durations above. Such an ability or effect is active and f | ok |
| lorcana-cards/src/cards/009/characters/110-powerline-worlds-greatest-rock-star.test.ts:186 | 6.1.13.1 | 6.1.13.1 | During – An ability with this duration applies only at the specified moment or within a specific period listed | ok |
| lorcana-cards/src/cards/009/characters/110-powerline-worlds-greatest-rock-star.test.ts:186 | 6.1.13.6 | 6.1.13.6 | Some abilities and effects use a combination of the durations above. Such an ability or effect is active and f | ok |
| lorcana-cards/src/cards/009/locations/034-atlantica-concert-hall.test.ts:76 | 8.11.3 | 8.11.3 | If an effect says a character “counts as having +N cost to sing songs” and is applied to a character with Sing | ok |
| lorcana-cards/src/cards/010/actions/026-search-for-clues.test.ts:107 | 6.7.5 | 6.7.6 | If multiple players would act at the same time because of a resolving effect, the active player performs their | stale -> fixed |
| lorcana-cards/src/cards/010/characters/085-baloo-carefree-bear.test.ts:158 | 6.7.5 | 6.7.6 | If multiple players would act at the same time because of a resolving effect, the active player performs their | stale -> fixed |
| lorcana-cards/src/cards/010/characters/088-shere-khan-fearsome-tiger.test.ts:150 | 6.1.6 | 6.1.6 | If an ability or effect refers to “another” or “other,” it refers to any card that effect or ability doesn’t o | ok |
| lorcana-cards/src/cards/010/characters/104-ares-god-of-war.test.ts:144 | 6.1.13.1 | 6.1.13.1 | During – An ability with this duration applies only at the specified moment or within a specific period listed | ok |
| lorcana-cards/src/cards/010/characters/104-ares-god-of-war.test.ts:144 | 6.1.13.6 | 6.1.13.6 | Some abilities and effects use a combination of the durations above. Such an ability or effect is active and f | ok |
| lorcana-cards/src/cards/011/characters/092-tod-knows-all-the-tricks.test.ts:175 | 6.1.1 | 6.1.1 | An ability is any card text in the text box on a character, item, or location that can affect the game. An abi | ok |
| lorcana-cards/src/cards/011/characters/092-tod-knows-all-the-tricks.test.ts:175 | 6.1.13.2 | 6.1.13.2 | Once – An ability with this duration can happen only a single time within the specified period listed after th | ok |
| lorcana-cards/src/cards/011/characters/161-chief-tui-weaving-a-tale.test.ts:70 | 6.1.13.1 | 6.1.13.1 | During – An ability with this duration applies only at the specified moment or within a specific period listed | ok |
| lorcana-cards/src/cards/011/characters/161-chief-tui-weaving-a-tale.test.ts:70 | 6.1.13.6 | 6.1.13.6 | Some abilities and effects use a combination of the durations above. Such an ability or effect is active and f | ok |
| lorcana-cards/src/cards/011/characters/230-tod-knows-all-the-tricks-enchanted.test.ts:146 | 6.1.1 | 6.1.1 | An ability is any card text in the text box on a character, item, or location that can affect the game. An abi | ok |
| lorcana-cards/src/cards/011/characters/230-tod-knows-all-the-tricks-enchanted.test.ts:146 | 6.1.13.2 | 6.1.13.2 | Once – An ability with this duration can happen only a single time within the specified period listed after th | ok |
| lorcana-cards/src/cards/012/actions/031-metamorphosis.test.ts:68 | 4.3.6 | 4.3.6 | Payment modifiers that apply to “the next [Card Type] you play” always apply to the next card of that type you | ok |
| lorcana-cards/src/cards/012/actions/065-dont-be-nervous.test.ts:118 | 6.1.14.1 | 6.1.14.1 | To reveal a card, the player shows the face of the card to all other players in the game. The player can revea | ok |
| lorcana-cards/src/cards/012/characters/016-isabela-madrigal-such-a-lovely-voice.test.ts:97 | 8.11.3 | 8.11.3 | If an effect says a character “counts as having +N cost to sing songs” and is applied to a character with Sing | ok |
| lorcana-cards/src/cards/012/characters/154-bruno-madrigal-oasis-oracle.test.ts:97 | 6.1.1 | 6.1.1 | An ability is any card text in the text box on a character, item, or location that can affect the game. An abi | ok |
| lorcana-cards/src/cards/012/characters/154-bruno-madrigal-oasis-oracle.test.ts:97 | 6.1.13.2 | 6.1.13.2 | Once – An ability with this duration can happen only a single time within the specified period listed after th | ok |
| lorcana-cards/src/cards/012/items/166-julietas-arepas.test.ts:74 | 6.2.4 | 6.2.4 | Some triggered abilities are written as “[Trigger Condition], if [Secondary Condition], [Effect].” Such an abi | ok |
| lorcana-cards/src/cards/013/actions/137-prophetic-vision.test.ts:73 | 6.1.4 | 6.1.4 | If an effect contains the word “may,” the player whose ability generated the effect can choose whether they wa | ok |
| lorcana-cards/src/cards/013/characters/050-merida-wisp-conjurer.test.ts:220 | 6.1.13.1 | 6.1.13.1 | During – An ability with this duration applies only at the specified moment or within a specific period listed | ok |
| lorcana-cards/src/cards/013/characters/074-carl-fredricksen-loving-husband.test.ts:63 | 4.3.6 | 4.3.6 | Payment modifiers that apply to “the next [Card Type] you play” always apply to the next card of that type you | ok |
| lorcana-cards/src/cards/014/characters/015-clawhauser-safety-officer.test.ts:275 | 4.3.2 | 4.3.2 | The process for playing a card listed in sections 4.3.2.1 through 4.3.2.4 applies to all cards that can be pla | ok |
| lorcana-cards/src/cards/014/characters/152-thomas-omalley-savvy-vagabond.test.ts:237 | 6.7.6.1 | 6.7.6.1 | If multiple players would act at the same time because of a resolving effect and that effect has multiple effe | ok |
| lorcana-cards/src/cards/014/characters/152-thomas-omalley-savvy-vagabond.test.ts:238 | 6.7.6.1 | 6.7.6.1 | If multiple players would act at the same time because of a resolving effect and that effect has multiple effe | ok |
| lorcana-cards/src/cards/014/items/031-ancestral-guitar.test.ts:183 | 8.11.3 | 8.11.3 | If an effect says a character “counts as having +N cost to sing songs” and is applied to a character with Sing | ok |
| lorcana-cards/src/cards/014/items/031-ancestral-guitar.test.ts:301 | 1.2.3 | 1.2.3 | If an effect tells a player to do something, the player does as much as possible even if some part of that eff | ok |
| lorcana-cards/src/cards/014/items/031-ancestral-guitar.test.ts:302 | 8.11.3 | 8.11.3 | If an effect says a character “counts as having +N cost to sing songs” and is applied to a character with Sing | ok |
| lorcana-cards/src/cards/promo/characters/c3-028-hades-dark-usurper-challenge.test.ts:200 | 7.5.4 | 7.5.4 | The inkwell is a private zone. Players can’t look at a card in an inkwell at any time, even their own. Players | ok |
| lorcana-engine/src/automation/must-quest-planner.test.ts:20 | 8.16 | 8.16 | Adventurous 5. CARDS AND CARD TYPES | ok |
| lorcana-engine/src/automation/must-quest-planner.test.ts:20 | 8.16.2 | 8.16.2 | The first ability means, “This character can’t challenge.” | ok |
| lorcana-engine/src/automation/must-quest-planner.test.ts:78 | 8.16 | 8.16 | Adventurous 5. CARDS AND CARD TYPES | ok |
| lorcana-engine/src/automation/must-quest-planner.test.ts:116 | 8.16.4 | 8.16.4 | A player can still exert a character with Adventurous to use abilities or sing songs if able. 9. MULTIPLAYER | ok |
| lorcana-engine/src/automation/planner.ts:1117 | 6.1.5.2 | 6.1.5.2 | If the effect is “[A] or [B],” the player is required to choose [A] or [B] as part of the resolving effect. If | ok |
| lorcana-engine/src/automation/planner.ts:2337 | 8.11.3 | 8.11.3 | If an effect says a character “counts as having +N cost to sing songs” and is applied to a character with Sing | ok |
| lorcana-engine/src/automation/planner.ts:2921 | 6.6.1.1 | 6.6.1.1 | A modifier applies to a card continuously, either for a fixed length of time or for as long as the card genera | ok |
| lorcana-engine/src/automation/planner.ts:3122 | 4.7 | 4.7 | Move a Character                                                             8.15. Ward | ok |
| lorcana-engine/src/automation/resolve-policy-inventory.ts:14 | 7.5.4 | 7.5.4 | The inkwell is a private zone. Players can’t look at a card in an inkwell at any time, even their own. Players | ok |
| lorcana-engine/src/automation/strategy/families/resolve.ts:321 | 7.5.4 | 7.5.4 | The inkwell is a private zone. Players can’t look at a card in an inkwell at any time, even their own. Players | ok |
| lorcana-engine/src/card-utils.ts:490 | 5.2.6.1 | 5.2.6.1 | Some characters have two singular names in addition to their printed name. These characters have an ampersand  | ok |
| lorcana-engine/src/card-utils.ts:545 | 5.2.6 | 5.2.6 | Name – The name of the card appears in larger print. A card’s name applies in all zones. An effect that looks  | ok |
| lorcana-engine/src/card-utils.ts:545 | 5.2.6.1 | 5.2.6.1 | Some characters have two singular names in addition to their printed name. These characters have an ampersand  | ok |
| lorcana-engine/src/core/runtime/zone-operations.ts:278 | 10.2.2.1 | 10.2.2.1 | Marketing cards can’t be moved from the inkwell to any other zone. disneylorcana.com ©Disney ©Disney/Pixar ©Di | ok |
| lorcana-engine/src/flow/runtime-flow-config.ts:53 | 10.2.3 | 10.2.3 | The starting hand size for Pack Rush is 5. | ok |
| lorcana-engine/src/lorcana-engine-base.ts:4012 | 6.1.5.2 | 6.1.5.2 | If the effect is “[A] or [B],” the player is required to choose [A] or [B] as part of the resolving effect. If | ok |
| lorcana-engine/src/lorcana-server.ts:92 | 10.2 | 10.2 | Pack Rush | ok |
| lorcana-engine/src/rules/conditions/__tests__/target-query.test.ts:134 | 5.2.6.1 | 5.2.6.1 | Some characters have two singular names in addition to their printed name. These characters have an ampersand  | ok |
| lorcana-engine/src/rules/derived-state.ts:1071 | 4.3.6 | 4.3.6 | Payment modifiers that apply to “the next [Card Type] you play” always apply to the next card of that type you | ok |
| lorcana-engine/src/rules/effect-registry.test.ts:9 | 3.2.1.3 | 3.2.1.3 | Effects that end at “the start of your turn” or at “the start of your next turn” end. | ok |
| lorcana-engine/src/rules/effect-registry.ts:32 | 3.2.1.3 | 3.2.1.3 | Effects that end at “the start of your turn” or at “the start of your next turn” end. | ok |
| lorcana-engine/src/runtime-game/definition.ts:51 | 10.2.5 | 10.2.5 | When a player runs out of cards in their deck, they don’t lose the game. Instead, they shuffle the cards in th | ok |
| lorcana-engine/src/runtime-game/definition.ts:169 | 10.2 | 10.2 | Pack Rush | ok |
| lorcana-engine/src/runtime-moves/effects/continuous-effects.ts:134 | 3.2.1.3 | 3.2.1.3 | Effects that end at “the start of your turn” or at “the start of your next turn” end. | ok |
| lorcana-engine/src/runtime-moves/effects/delayed-triggers.test.ts:405 | 6.2.7.2 | 6.2.7.2 | Delayed Triggered Abilities – Triggered abilities generated to resolve at a specific moment later in the game. | ok |
| lorcana-engine/src/runtime-moves/effects/delayed-triggers.test.ts:405 | 3.2.1.3 | 3.2.1.3 | Effects that end at “the start of your turn” or at “the start of your next turn” end. | ok |
| lorcana-engine/src/runtime-moves/effects/non-stacking-keyword-duration.test.ts:1 | 8.1.2 | 8.1.2 | Some abilities stack, or combine; these abilities are followed by “+[N].” A keyword ability that doesn’t have  | ok |
| lorcana-engine/src/runtime-moves/effects/non-stacking-keyword-duration.test.ts:41 | 8.1.2 | 8.1.2 | Some abilities stack, or combine; these abilities are followed by “+[N].” A keyword ability that doesn’t have  | ok |
| lorcana-engine/src/runtime-moves/effects/non-stacking-keyword-duration.test.ts:68 | 8.1.2 | 8.1.2 | Some abilities stack, or combine; these abilities are followed by “+[N].” A keyword ability that doesn’t have  | ok |
| lorcana-engine/src/runtime-moves/effects/temporary-effects.test.ts:49 | 8.1.2 | 8.1.2 | Some abilities stack, or combine; these abilities are followed by “+[N].” A keyword ability that doesn’t have  | ok |
| lorcana-engine/src/runtime-moves/effects/temporary-effects.ts:341 | 8.1.2 | 8.1.2 | Some abilities stack, or combine; these abilities are followed by “+[N].” A keyword ability that doesn’t have  | ok |
| lorcana-engine/src/runtime-moves/effects/temporary-effects.ts:342 | 6.1.13 | 6.1.13 | Some abilities or effects specify when an effect can happen, known as durations. They use certain words or phr | ok |
| lorcana-engine/src/runtime-moves/effects/win-condition-effects.ts:51 | 10.2.4 | 10.2.4 | When a player reaches 15 or more lore, they win the game. | ok |
| lorcana-engine/src/runtime-moves/moves/abilities/reveal-card-cost-candidates.ts:8 | 5.2.6.1 | 5.2.6.1 | Some characters have two singular names in addition to their printed name. These characters have an ampersand  | ok |
| lorcana-engine/src/runtime-moves/moves/core/challenge-after-challenge-bag-order.test.ts:9 | 7.7.4.2 | 7.7.4.2 | If any of those triggered abilities are from the active player, they choose any one of their triggered effects | ok |
| lorcana-engine/src/runtime-moves/moves/core/challenge-after-challenge-bag-order.test.ts:9 | 7.7.4.5 | 7.7.4.5 | This continues through all players in turn order and until there are no more triggered effects in the bag to r | ok |
| lorcana-engine/src/runtime-moves/moves/core/challenge-after-challenge-bag-order.test.ts:165 | 7.7.4.2 | 7.7.4.2 | If any of those triggered abilities are from the active player, they choose any one of their triggered effects | ok |
| lorcana-engine/src/runtime-moves/moves/core/challenge-after-challenge-bag-order.test.ts:204 | 7.7.4.4 | 7.7.4.4 | When the bag check returns with no more effects to resolve from that player, the bag checks to see if the next | ok |
| lorcana-engine/src/runtime-moves/moves/core/challenge.ts:492 | 7.7.4.2 | 7.7.4.2 | If any of those triggered abilities are from the active player, they choose any one of their triggered effects | ok |
| lorcana-engine/src/runtime-moves/moves/core/challenge.ts:492 | 7.7.4.5 | 7.7.4.5 | This continues through all players in turn order and until there are no more triggered effects in the bag to r | ok |
| lorcana-engine/src/runtime-moves/moves/core/enters-play-state.test.ts:5 | 4.3.3 | 4.3.3 | Once the total card cost is paid, the card is now considered “played.” Any effects that modify how the card en | ok |
| lorcana-engine/src/runtime-moves/moves/core/enters-play-state.test.ts:5 | 6.7.9 | 6.7.9 | Some effects modify how a card enters play. These effects are applied as the card is played but before the car | ok |
| lorcana-engine/src/runtime-moves/moves/core/enters-play-state.test.ts:9 | 1.8.1 | 1.8.1 | There is a set of conditions the game constantly checks for, and a result that occurs if the condition is met. | ok |
| lorcana-engine/src/runtime-moves/moves/core/enters-play-state.test.ts:10 | 4.3.4.2 | 4.3.4.2 | If a card in play has a triggered ability whose condition checks if another card is played and a card is put o | ok |
| lorcana-engine/src/runtime-moves/moves/core/enters-play-state.test.ts:113 | 4.3.3 | 4.3.3 | Once the total card cost is paid, the card is now considered “played.” Any effects that modify how the card en | ok |
| lorcana-engine/src/runtime-moves/moves/core/enters-play-state.test.ts:113 | 6.7.9 | 6.7.9 | Some effects modify how a card enters play. These effects are applied as the card is played but before the car | ok |
| lorcana-engine/src/runtime-moves/moves/core/move-character-to-location.ts:65 | 6.1.13.2 | 6.1.13.2 | Once – An ability with this duration can happen only a single time within the specified period listed after th | ok |
| lorcana-engine/src/runtime-moves/moves/core/move-character-to-location.ts:158 | 1.5.4 | 1.5.4 | A cost can’t be changed; however, the total amount paid can be affected. Adjustments to the total amount paid  | ok |
| lorcana-engine/src/runtime-moves/moves/core/move-character-to-location.ts:158 | 4.3.2.3 | 4.3.2.3 | Third, the player determines the total cost needed to play the card. The total cost is the ink cost or alterna | ok |
| lorcana-engine/src/runtime-moves/moves/core/move-character-to-location.ts:158 | 4.7.3.2 | 4.7.3.2 | Second, the player announces whether they intend to move the character for the location’s move cost or for an  | ok |
| lorcana-engine/src/runtime-moves/moves/core/play-card.ts:2608 | 4.3.6 | 4.3.6 | Payment modifiers that apply to “the next [Card Type] you play” always apply to the next card of that type you | ok |
| lorcana-engine/src/runtime-moves/moves/core/play-card.ts:2944 | 1.8.1 | 1.8.1 | There is a set of conditions the game constantly checks for, and a result that occurs if the condition is met. | ok |
| lorcana-engine/src/runtime-moves/moves/core/play-card.ts:2944 | 4.3.3 | 4.3.3 | Once the total card cost is paid, the card is now considered “played.” Any effects that modify how the card en | ok |
| lorcana-engine/src/runtime-moves/moves/core/play-card.ts:2944 | 4.3.4.2 | 4.3.4.2 | If a card in play has a triggered ability whose condition checks if another card is played and a card is put o | ok |
| lorcana-engine/src/runtime-moves/moves/setup/alter-hand.test.ts:231 | 2.2.2.3 | 2.2.2.3 | Third, each player who altered their hand by 1 or more cards shuffles their deck. Each player who shuffled the | ok |
| lorcana-engine/src/runtime-moves/moves/setup/alter-hand.ts:41 | 2.2.2.1 | 2.2.2.1 | First, the starting player selects any number of cards from their hand and places them on the bottom of their  | ok |
| lorcana-engine/src/runtime-moves/moves/setup/alter-hand.ts:95 | 2.2.2.3 | 2.2.2.3 | Third, each player who altered their hand by 1 or more cards shuffles their deck. Each player who shuffled the | ok |
| lorcana-engine/src/runtime-moves/moves/turn/pass-turn.ts:652 | 10.2.5 | 10.2.5 | When a player runs out of cards in their deck, they don’t lose the game. Instead, they shuffle the cards in th | ok |
| lorcana-engine/src/runtime-moves/moves/turn/pass-turn.ts:805 | 8.7.3 | 8.7.3 | The second ability means “You can’t declare the end of your turn if this character is ready and can challenge  | ok |
| lorcana-engine/src/runtime-moves/resolution/action-effects/__tests__/gain-keyword.test.ts:85 | 3.2.1.3 | 3.2.1.3 | Effects that end at “the start of your turn” or at “the start of your next turn” end. | ok |
| lorcana-engine/src/runtime-moves/resolution/action-effects/__tests__/grant-ability.test.ts:73 | 3.2.1.3 | 3.2.1.3 | Effects that end at “the start of your turn” or at “the start of your next turn” end. | ok |
| lorcana-engine/src/runtime-moves/resolution/action-effects/__tests__/lose-keyword.test.ts:73 | 3.2.1.3 | 3.2.1.3 | Effects that end at “the start of your turn” or at “the start of your next turn” end. | ok |
| lorcana-engine/src/runtime-moves/resolution/action-effects/__tests__/property-modification.test.ts:75 | 3.2.1.3 | 3.2.1.3 | Effects that end at “the start of your turn” or at “the start of your next turn” end. | ok |
| lorcana-engine/src/runtime-moves/resolution/action-effects/__tests__/put-into-inkwell.test.ts:87 | 4.2.3.2 | 4.2.3.2 | Some effects allow a player to put a card directly into their inkwell. These effects aren’t counted toward the | ok |
| lorcana-engine/src/runtime-moves/resolution/action-effects/__tests__/restriction.test.ts:99 | 3.2.1.3 | 3.2.1.3 | Effects that end at “the start of your turn” or at “the start of your next turn” end. | ok |
| lorcana-engine/src/runtime-moves/resolution/action-effects/__tests__/restriction.test.ts:128 | 3.2.1.3 | 3.2.1.3 | Effects that end at “the start of your turn” or at “the start of your next turn” end. | ok |
| lorcana-engine/src/runtime-moves/resolution/action-effects/composed-effect-resolver.ts:911 | 6.1.5.1 | 6.1.5.1 | If the effect is “[A} to [B}” or “[A]. If you do, [B],” [A] is required as a part of the resolving effect. [A] | ok |
| lorcana-engine/src/runtime-moves/resolution/action-effects/composed-effect-resolver.ts:2932 | 4.3.6 | 4.3.6 | Payment modifiers that apply to “the next [Card Type] you play” always apply to the next card of that type you | ok |
| lorcana-engine/src/runtime-moves/resolution/action-effects/draw-effect.ts:44 | 6.7.5 | 6.7.6 | If multiple players would act at the same time because of a resolving effect, the active player performs their | stale -> fixed |
| lorcana-engine/src/runtime-moves/resolution/action-effects/gain-ink-drop-effect.ts:49 | 6.7.5 | 6.7.6 | If multiple players would act at the same time because of a resolving effect, the active player performs their | stale -> fixed |
| lorcana-engine/src/runtime-moves/resolution/action-effects/gain-keyword-effect.test.ts:40 | 8.1.2 | 8.1.2 | Some abilities stack, or combine; these abilities are followed by “+[N].” A keyword ability that doesn’t have  | ok |
| lorcana-engine/src/runtime-moves/resolution/action-effects/gain-lore-effect.ts:45 | 6.7.5 | 6.7.6 | If multiple players would act at the same time because of a resolving effect, the active player performs their | stale -> fixed |
| lorcana-engine/src/runtime-moves/resolution/action-effects/lose-lore-effect.ts:43 | 6.7.5 | 6.7.6 | If multiple players would act at the same time because of a resolving effect, the active player performs their | stale -> fixed |
| lorcana-engine/src/runtime-moves/resolution/action-effects/mill-effect.ts:40 | 6.7.5 | 6.7.6 | If multiple players would act at the same time because of a resolving effect, the active player performs their | stale -> fixed |
| lorcana-engine/src/runtime-moves/resolution/action-effects/play-card-effect.ts:226 | 10.2.2 | 10.2.2 | Before shuffling the cards together, players take any marketing cards in the pack and set them aside. Before d | ok |
| lorcana-engine/src/runtime-moves/resolution/action-effects/play-card-effect.ts:471 | 4.3.2 | 4.3.2 | The process for playing a card listed in sections 4.3.2.1 through 4.3.2.4 applies to all cards that can be pla | ok |
| lorcana-engine/src/runtime-moves/resolution/action-effects/play-card-effect.ts:822 | 4.3.6 | 4.3.6 | Payment modifiers that apply to “the next [Card Type] you play” always apply to the next card of that type you | ok |
| lorcana-engine/src/runtime-moves/resolution/action-effects/play-card-effect.ts:981 | 4.3.6 | 4.3.6 | Payment modifiers that apply to “the next [Card Type] you play” always apply to the next card of that type you | ok |
| lorcana-engine/src/runtime-moves/resolution/action-effects/play-card-effect.ts:1049 | 4.3.6 | 4.3.6 | Payment modifiers that apply to “the next [Card Type] you play” always apply to the next card of that type you | ok |
| lorcana-engine/src/runtime-moves/resolution/action-effects/play-card-effect.ts:1226 | 1.8.1 | 1.8.1 | There is a set of conditions the game constantly checks for, and a result that occurs if the condition is met. | ok |
| lorcana-engine/src/runtime-moves/resolution/action-effects/play-card-effect.ts:1226 | 4.3.3 | 4.3.3 | Once the total card cost is paid, the card is now considered “played.” Any effects that modify how the card en | ok |
| lorcana-engine/src/runtime-moves/resolution/action-effects/play-card-effect.ts:1226 | 4.3.4.2 | 4.3.4.2 | If a card in play has a triggered ability whose condition checks if another card is played and a card is put o | ok |
| lorcana-engine/src/runtime-moves/resolution/action-effects/return-random-from-inkwell-effect.ts:64 | 10.2.2.1 | 10.2.2.1 | Marketing cards can’t be moved from the inkwell to any other zone. disneylorcana.com ©Disney ©Disney/Pixar ©Di | ok |
| lorcana-engine/src/runtime-moves/resolution/action-effects/reveal-tops-highest-cost-to-hand-effect.ts:26 | 6.7.6.1 | 6.7.6.1 | If multiple players would act at the same time because of a resolving effect and that effect has multiple effe | ok |
| lorcana-engine/src/runtime-moves/resolution/action-effects/selection-context.ts:946 | 1.2.3 | 1.2.3 | If an effect tells a player to do something, the player does as much as possible even if some part of that eff | ok |
| lorcana-engine/src/runtime-moves/resolution/action-effects/selection-context.ts:946 | 6.1.2 | 6.1.2 | A card’s abilities and effects are made up of one or more sentences, separated by periods. Each sentence is a  | ok |
| lorcana-engine/src/runtime-moves/resolution/action-effects/selection-context.ts:1515 | 10.2.2 | 10.2.2 | Before shuffling the cards together, players take any marketing cards in the pack and set them aside. Before d | ok |
| lorcana-engine/src/runtime-moves/rules/challenge-rules.ts:385 | 6.4.2.1 | 6.4.2.1 | Continuous static abilities generated from resolved effects affect all cards in play, game rules, and game sta | ok |
| lorcana-engine/src/runtime-moves/rules/challenge-rules.ts:610 | 8.3.3 | 8.3.3 | The second is a static ability that creates a challenging limiter. This ability means “If an opponent would ch | ok |
| lorcana-engine/src/runtime-moves/rules/play-card-rules.ts:561 | 8.11.2 | 8.11.2 | This character counts as cost N only to sing songs and only during the process of playing a card. The characte | ok |
| lorcana-engine/src/runtime-moves/rules/play-card-rules.ts:561 | 8.11.3 | 8.11.3 | If an effect says a character “counts as having +N cost to sing songs” and is applied to a character with Sing | ok |
| lorcana-engine/src/runtime-moves/rules/play-card-rules.ts:669 | 8.11.3 | 8.11.3 | If an effect says a character “counts as having +N cost to sing songs” and is applied to a character with Sing | ok |
| lorcana-engine/src/runtime-moves/rules/static-ability-utils.ts:795 | 4.3.2 | 4.3.2 | The process for playing a card listed in sections 4.3.2.1 through 4.3.2.4 applies to all cards that can be pla | ok |
| lorcana-engine/src/runtime-moves/rules/static-ability-utils.ts:1089 | 6.6.1.1 | 6.6.1.1 | A modifier applies to a card continuously, either for a fixed length of time or for as long as the card genera | ok |
| lorcana-engine/src/runtime-moves/shared/execute-shift-play.ts:23 | 1.8.1 | 1.8.1 | There is a set of conditions the game constantly checks for, and a result that occurs if the condition is met. | ok |
| lorcana-engine/src/runtime-moves/shared/execute-shift-play.ts:23 | 4.3.3 | 4.3.3 | Once the total card cost is paid, the card is now considered “played.” Any effects that modify how the card en | ok |
| lorcana-engine/src/runtime-moves/shared/execute-shift-play.ts:23 | 4.3.4.2 | 4.3.4.2 | If a card in play has a triggered ability whose condition checks if another card is played and a card is put o | ok |
| lorcana-engine/src/runtime-moves/shared/execute-shift-play.ts:23 | 6.7.9 | 6.7.9 | Some effects modify how a card enters play. These effects are applied as the card is played but before the car | ok |
| lorcana-engine/src/runtime-moves/state/game-state-check.ts:110 | 10.2.4 | 10.2.4 | When a player reaches 15 or more lore, they win the game. | ok |
| lorcana-engine/src/runtime-moves/state/game-state-check.ts:163 | 10.2.5 | 10.2.5 | When a player runs out of cards in their deck, they don’t lose the game. Instead, they shuffle the cards in th | ok |
| lorcana-engine/src/runtime-moves/state/locked-inkwell.ts:2 | 10.2.2 | 10.2.2 | Before shuffling the cards together, players take any marketing cards in the pack and set them aside. Before d | ok |
| lorcana-engine/src/runtime-moves/state/match-rules.test.ts:1 | 10.2 | 10.2 | Pack Rush | ok |
| lorcana-engine/src/runtime-moves/state/match-rules.test.ts:1 | 10.2.3 | 10.2.3 | The starting hand size for Pack Rush is 5. | ok |
| lorcana-engine/src/runtime-moves/state/match-rules.test.ts:108 | 10.2.2 | 10.2.2 | Before shuffling the cards together, players take any marketing cards in the pack and set them aside. Before d | ok |
| lorcana-engine/src/runtime-moves/state/match-rules.test.ts:108 | 10.2.4 | 10.2.4 | When a player reaches 15 or more lore, they win the game. | ok |
| lorcana-engine/src/runtime-moves/state/match-rules.test.ts:190 | 10.2.4 | 10.2.4 | When a player reaches 15 or more lore, they win the game. | ok |
| lorcana-engine/src/runtime-moves/state/match-rules.test.ts:239 | 10.2.5 | 10.2.5 | When a player runs out of cards in their deck, they don’t lose the game. Instead, they shuffle the cards in th | ok |
| lorcana-engine/src/runtime-moves/state/match-rules.test.ts:320 | 10.2.2.1 | 10.2.2.1 | Marketing cards can’t be moved from the inkwell to any other zone. disneylorcana.com ©Disney ©Disney/Pixar ©Di | ok |
| lorcana-engine/src/runtime-moves/state/match-rules.test.ts:320 | 10.2.2.2 | 10.2.2.2 | Marketing cards can’t be chosen for effects. | ok |
| lorcana-engine/src/runtime-moves/state/match-rules.ts:5 | 10.2 | 10.2 | Pack Rush | ok |
| lorcana-engine/src/runtime-moves/state/match-rules.ts:12 | 10.2.5 | 10.2.5 | When a player runs out of cards in their deck, they don’t lose the game. Instead, they shuffle the cards in th | ok |
| lorcana-engine/src/runtime-moves/state/match-rules.ts:15 | 10.2.2 | 10.2.2 | Before shuffling the cards together, players take any marketing cards in the pack and set them aside. Before d | ok |
| lorcana-engine/src/runtime-moves/state/match-rules.ts:143 | 10.2.3 | 10.2.3 | The starting hand size for Pack Rush is 5. | ok |
| lorcana-engine/src/runtime-moves/state/match-rules.ts:148 | 1.8.1.1 | 1.8.1.1 | If a player has 20 or more lore, that player wins the game. | ok |
| lorcana-engine/src/runtime-moves/state/match-rules.ts:148 | 10.2.4 | 10.2.4 | When a player reaches 15 or more lore, they win the game. | ok |
| lorcana-engine/src/runtime-moves/state/match-rules.ts:153 | 10.2.5 | 10.2.5 | When a player runs out of cards in their deck, they don’t lose the game. Instead, they shuffle the cards in th | ok |
| lorcana-engine/src/runtime-moves/state/match-rules.ts:197 | 10.2.2 | 10.2.2 | Before shuffling the cards together, players take any marketing cards in the pack and set them aside. Before d | ok |
| lorcana-engine/src/runtime-moves/state/match-rules.ts:259 | 10.2.5 | 10.2.5 | When a player runs out of cards in their deck, they don’t lose the game. Instead, they shuffle the cards in th | ok |
| lorcana-engine/src/runtime-moves/state/match-rules.ts:269 | 1.8.1 | 1.8.1 | There is a set of conditions the game constantly checks for, and a result that occurs if the condition is met. | ok |
| lorcana-engine/src/targeting/runtime/target-availability.ts:44 | 1.2.3 | 1.2.3 | If an effect tells a player to do something, the player does as much as possible even if some part of that eff | ok |
| lorcana-engine/src/targeting/runtime/target-availability.ts:44 | 6.1.2 | 6.1.2 | A card’s abilities and effects are made up of one or more sentences, separated by periods. Each sentence is a  | ok |
| lorcana-engine/src/targeting/runtime/target-resolver.ts:1346 | 10.2.2.2 | 10.2.2.2 | Marketing cards can’t be chosen for effects. | ok |
| lorcana-engine/src/targeting/runtime/target-resolver.ts:1492 | 6.7.5 | 6.7.6 | If multiple players would act at the same time because of a resolving effect, the active player performs their | stale -> fixed |
| lorcana-engine/src/testing/each-player-active-first.test.ts:1 | 6.7.5 | 6.7.6 | If multiple players would act at the same time because of a resolving effect, the active player performs their | stale -> fixed |
| lorcana-engine/src/testing/each-player-active-first.test.ts:28 | 7.3.4 | 7.3.4 | If an effect instructs someone to discard, that player chooses the indicated number of cards from their hand a | ok |
| lorcana-engine/src/testing/each-player-active-first.test.ts:81 | 6.7.5 | 6.7.6 | If multiple players would act at the same time because of a resolving effect, the active player performs their | stale -> fixed |
| lorcana-engine/src/testing/each-player-active-first.test.ts:106 | 6.7.5 | 6.7.6 | If multiple players would act at the same time because of a resolving effect, the active player performs their | stale -> fixed |
| lorcana-engine/src/testing/each-player-replay-compat.test.ts:5 | 6.7.5 | 6.7.6 | If multiple players would act at the same time because of a resolving effect, the active player performs their | stale -> fixed |
| lorcana-engine/src/testing/gain-lore-per-player-replacement.test.ts:2 | 6.7.5 | 6.7.6 | If multiple players would act at the same time because of a resolving effect, the active player performs their | stale -> fixed |
| lorcana-engine/src/testing/index.ts:71 | 10.2.2 | 10.2.2 | Before shuffling the cards together, players take any marketing cards in the pack and set them aside. Before d | ok |
| lorcana-engine/src/testing/scoped-challenge-restriction.test.ts:111 | 3.2.1.3 | 3.2.1.3 | Effects that end at “the start of your turn” or at “the start of your next turn” end. | ok |
| lorcana-engine/src/triggered-abilities/index.ts:1563 | 6.2.4 | 6.2.4 | Some triggered abilities are written as “[Trigger Condition], if [Secondary Condition], [Effect].” Such an abi | ok |
| lorcana-engine/src/triggered-abilities/index.ts:1733 | 6.2.4 | 6.2.4 | Some triggered abilities are written as “[Trigger Condition], if [Secondary Condition], [Effect].” Such an abi | ok |
| lorcana-engine/src/triggered-abilities/index.ts:1769 | 6.2.4 | 6.2.4 | Some triggered abilities are written as “[Trigger Condition], if [Secondary Condition], [Effect].” Such an abi | ok |
| lorcana-engine/src/types/match-rules.ts:4 | 1.8.1.2 | 1.8.1.2 | If a player’s turn ends with no cards in their deck, that player loses the game. | ok |
| lorcana-engine/src/types/match-rules.ts:6 | 10.2.5 | 10.2.5 | When a player runs out of cards in their deck, they don’t lose the game. Instead, they shuffle the cards in th | ok |
| lorcana-engine/src/types/match-rules.ts:13 | 10.2.2 | 10.2.2 | Before shuffling the cards together, players take any marketing cards in the pack and set them aside. Before d | ok |
| lorcana-engine/src/types/match-rules.ts:20 | 10.2.2.1 | 10.2.2.1 | Marketing cards can’t be moved from the inkwell to any other zone. disneylorcana.com ©Disney ©Disney/Pixar ©Di | ok |
| lorcana-engine/src/types/match-rules.ts:20 | 10.2.2.2 | 10.2.2.2 | Marketing cards can’t be chosen for effects. | ok |
| lorcana-engine/src/types/match-rules.ts:27 | 10.2.2.1 | 10.2.2.1 | Marketing cards can’t be moved from the inkwell to any other zone. disneylorcana.com ©Disney ©Disney/Pixar ©Di | ok |
| lorcana-engine/src/types/match-rules.ts:27 | 10.2.2.2 | 10.2.2.2 | Marketing cards can’t be chosen for effects. | ok |
| lorcana-engine/src/types/match-rules.ts:36 | 10.2 | 10.2 | Pack Rush | ok |
| lorcana-engine/src/types/match-rules.ts:43 | 1.8.1.1 | 1.8.1.1 | If a player has 20 or more lore, that player wins the game. | ok |
| lorcana-engine/src/types/runtime-state.ts:245 | 8.1.2 | 8.1.2 | Some abilities stack, or combine; these abilities are followed by “+[N].” A keyword ability that doesn’t have  | ok |
| lorcana-engine/src/types/runtime-state.ts:245 | 6.1.13 | 6.1.13 | Some abilities or effects specify when an effect can happen, known as durations. They use certain words or phr | ok |
| lorcana-engine/src/types/runtime-state.ts:621 | 10.2.2 | 10.2.2 | Before shuffling the cards together, players take any marketing cards in the pack and set them aside. Before d | ok |
| lorcana-cards/src/cards/001/items/201-beasts-mirror.test.ts:42 | 4.4.3 | 4.4.3 | To use an activated ability, the active player follows the steps of the process listed here in order. These st | ok |
| lorcana-cards/src/cards/001/items/201-beasts-mirror.test.ts:42 | 4.4.4 | 4.4.4 | Once the total cost is paid, the ability is activated. The active player resolves the effect immediately. This | ok |
| lorcana-cards/src/cards/001/items/201-beasts-mirror.test.ts:42 | 6.7.2.1 | 6.7.2.1 | First, if an effect uses “for each” to define a single number, that number is counted as described in section  | ok |
| lorcana-cards/src/cards/003/items/097-airfoil.test.ts:8 | 4.4.3 | 4.4.3 | To use an activated ability, the active player follows the steps of the process listed here in order. These st | ok |
| lorcana-cards/src/cards/003/items/097-airfoil.test.ts:8 | 4.4.4 | 4.4.4 | Once the total cost is paid, the ability is activated. The active player resolves the effect immediately. This | ok |
| lorcana-cards/src/cards/003/items/097-airfoil.test.ts:8 | 6.7.2.1 | 6.7.2.1 | First, if an effect uses “for each” to define a single number, that number is counted as described in section  | ok |
| lorcana-cards/src/cards/006/characters/056-yzma-conniving-chemist.test.ts:44 | 4.4.3 | 4.4.3 | To use an activated ability, the active player follows the steps of the process listed here in order. These st | ok |
| lorcana-cards/src/cards/006/characters/056-yzma-conniving-chemist.test.ts:44 | 4.4.4 | 4.4.4 | Once the total cost is paid, the ability is activated. The active player resolves the effect immediately. This | ok |
| lorcana-cards/src/cards/006/characters/056-yzma-conniving-chemist.test.ts:44 | 6.7.2.1 | 6.7.2.1 | First, if an effect uses “for each” to define a single number, that number is counted as described in section  | ok |
| lorcana-cards/src/cards/007/characters/007-peg-natural-performer.test.ts:43 | 4.4.3 | 4.4.3 | To use an activated ability, the active player follows the steps of the process listed here in order. These st | ok |
| lorcana-cards/src/cards/007/characters/007-peg-natural-performer.test.ts:43 | 4.4.4 | 4.4.4 | Once the total cost is paid, the ability is activated. The active player resolves the effect immediately. This | ok |
| lorcana-cards/src/cards/007/characters/007-peg-natural-performer.test.ts:43 | 6.7.2.1 | 6.7.2.1 | First, if an effect uses “for each” to define a single number, that number is counted as described in section  | ok |
| lorcana-cards/src/cards/009/items/203-beasts-mirror.test.ts:35 | 4.4.3 | 4.4.3 | To use an activated ability, the active player follows the steps of the process listed here in order. These st | ok |
| lorcana-cards/src/cards/009/items/203-beasts-mirror.test.ts:35 | 4.4.4 | 4.4.4 | Once the total cost is paid, the ability is activated. The active player resolves the effect immediately. This | ok |
| lorcana-cards/src/cards/009/items/203-beasts-mirror.test.ts:35 | 6.7.2.1 | 6.7.2.1 | First, if an effect uses “for each” to define a single number, that number is counted as described in section  | ok |
| lorcana-cards/src/cards/010/items/100-enigmatic-inkcaster.test.ts:63 | 4.4.3 | 4.4.3 | To use an activated ability, the active player follows the steps of the process listed here in order. These st | ok |
| lorcana-cards/src/cards/010/items/100-enigmatic-inkcaster.test.ts:63 | 4.4.4 | 4.4.4 | Once the total cost is paid, the ability is activated. The active player resolves the effect immediately. This | ok |
| lorcana-cards/src/cards/010/items/100-enigmatic-inkcaster.test.ts:63 | 6.7.2.1 | 6.7.2.1 | First, if an effect uses “for each” to define a single number, that number is counted as described in section  | ok |
| lorcana-cards/src/cards/011/characters/179-chief-seasoned-tracker.test.ts:22 | 4.4.3 | 4.4.3 | To use an activated ability, the active player follows the steps of the process listed here in order. These st | ok |
| lorcana-cards/src/cards/011/characters/179-chief-seasoned-tracker.test.ts:22 | 4.4.4 | 4.4.4 | Once the total cost is paid, the ability is activated. The active player resolves the effect immediately. This | ok |
| lorcana-cards/src/cards/011/characters/179-chief-seasoned-tracker.test.ts:22 | 6.7.2.1 | 6.7.2.1 | First, if an effect uses “for each” to define a single number, that number is counted as described in section  | ok |
| lorcana-cards/src/cards/011/items/202-the-thunderquack.test.ts:153 | 4.4.3 | 4.4.3 | To use an activated ability, the active player follows the steps of the process listed here in order. These st | ok |
| lorcana-cards/src/cards/011/items/202-the-thunderquack.test.ts:153 | 4.4.4 | 4.4.4 | Once the total cost is paid, the ability is activated. The active player resolves the effect immediately. This | ok |
| lorcana-cards/src/cards/011/items/202-the-thunderquack.test.ts:153 | 6.7.2.1 | 6.7.2.1 | First, if an effect uses “for each” to define a single number, that number is counted as described in section  | ok |
| lorcana-cards/src/cards/012/items/066-super-suit.test.ts:136 | 4.4.3 | 4.4.3 | To use an activated ability, the active player follows the steps of the process listed here in order. These st | ok |
| lorcana-cards/src/cards/012/items/066-super-suit.test.ts:136 | 4.4.4 | 4.4.4 | Once the total cost is paid, the ability is activated. The active player resolves the effect immediately. This | ok |
| lorcana-cards/src/cards/012/items/066-super-suit.test.ts:136 | 6.7.2.1 | 6.7.2.1 | First, if an effect uses “for each” to define a single number, that number is counted as described in section  | ok |
| lorcana-cards/src/cards/012/items/166-julietas-arepas.test.ts:164 | 4.4.3 | 4.4.3 | To use an activated ability, the active player follows the steps of the process listed here in order. These st | ok |
| lorcana-cards/src/cards/012/items/166-julietas-arepas.test.ts:164 | 4.4.4 | 4.4.4 | Once the total cost is paid, the ability is activated. The active player resolves the effect immediately. This | ok |
| lorcana-cards/src/cards/012/items/166-julietas-arepas.test.ts:164 | 6.7.2.1 | 6.7.2.1 | First, if an effect uses “for each” to define a single number, that number is counted as described in section  | ok |
| lorcana-cards/src/cards/013/items/204-discarded-armor.test.ts:63 | 4.4.3 | 4.4.3 | To use an activated ability, the active player follows the steps of the process listed here in order. These st | ok |
| lorcana-cards/src/cards/013/items/204-discarded-armor.test.ts:63 | 4.4.4 | 4.4.4 | Once the total cost is paid, the ability is activated. The active player resolves the effect immediately. This | ok |
| lorcana-cards/src/cards/013/items/204-discarded-armor.test.ts:63 | 6.7.2.1 | 6.7.2.1 | First, if an effect uses “for each” to define a single number, that number is counted as described in section  | ok |
| lorcana-cards/src/cards/013/items/206-absorbing-bloom.test.ts:60 | 4.4.3 | 4.4.3 | To use an activated ability, the active player follows the steps of the process listed here in order. These st | ok |
| lorcana-cards/src/cards/013/items/206-absorbing-bloom.test.ts:60 | 4.4.4 | 4.4.4 | Once the total cost is paid, the ability is activated. The active player resolves the effect immediately. This | ok |
| lorcana-cards/src/cards/013/items/206-absorbing-bloom.test.ts:60 | 6.7.2.1 | 6.7.2.1 | First, if an effect uses “for each” to define a single number, that number is counted as described in section  | ok |
| lorcana-engine/src/automation/must-quest-planner.test.ts:22 | 8.16.3 | 8.16.3 | The second ability means, “You can’t declare the end of your turn if this character is ready and can quest.” | ok |
| lorcana-engine/src/automation/must-quest-planner.test.ts:22 | 8.16.4 | 8.16.4 | A player can still exert a character with Adventurous to use abilities or sing songs if able. 9. MULTIPLAYER | ok |
| lorcana-engine/src/flow/runtime-flow-config.ts:278 | 1.8.4 | 1.8.4 | If multiple conditions are met by a player during a game state check, a single game state check occurs and all | ok |
| lorcana-engine/src/runtime-moves/resolution/action-effects/modify-stat-effect.ts:114 | 1.8.1.4 | 1.8.1.4 | If a character or location has damage equal to or greater than its Willpower #, that character or location is  | ok |
| lorcana-engine/src/runtime-moves/state/game-state-check.test.ts:94 | 1.8.4 | 1.8.4 | If multiple conditions are met by a player during a game state check, a single game state check occurs and all | ok |
| lorcana-engine/src/runtime-moves/state/game-state-check.test.ts:98 | 1.8.4 | 1.8.4 | If multiple conditions are met by a player during a game state check, a single game state check occurs and all | ok |
| lorcana-engine/src/runtime-moves/state/game-state-check.test.ts:110 | 1.8.4 | 1.8.4 | If multiple conditions are met by a player during a game state check, a single game state check occurs and all | ok |
| lorcana-engine/src/runtime-moves/state/game-state-check.test.ts:438 | 1.8.4 | 1.8.4 | If multiple conditions are met by a player during a game state check, a single game state check occurs and all | ok |
| lorcana-engine/src/runtime-moves/state/game-state-check.test.ts:579 | 1.8.1.4 | 1.8.1.4 | If a character or location has damage equal to or greater than its Willpower #, that character or location is  | ok |
| lorcana-engine/src/runtime-moves/state/game-state-check.test.ts:582 | 1.8.1.4 | 1.8.1.4 | If a character or location has damage equal to or greater than its Willpower #, that character or location is  | ok |
| lorcana-engine/src/runtime-moves/state/game-state-check.ts:97 | 1.8.4 | 1.8.4 | If multiple conditions are met by a player during a game state check, a single game state check occurs and all | ok |
| lorcana-engine/src/runtime-moves/state/game-state-check.ts:115 | 1.8.4 | 1.8.4 | If multiple conditions are met by a player during a game state check, a single game state check occurs and all | ok |
| lorcana-engine/src/runtime-moves/state/lethal-damage-sweep.ts:23 | 1.8.1.4 | 1.8.1.4 | If a character or location has damage equal to or greater than its Willpower #, that character or location is  | ok |
| lorcana-engine/src/runtime-moves/state/lethal-damage-sweep.ts:58 | 1.8.1.4 | 1.8.1.4 | If a character or location has damage equal to or greater than its Willpower #, that character or location is  | ok |
| lorcana-engine/src/runtime-moves/state/locked-inkwell.ts:4 | 10.2.2.1 | 10.2.2.1 | Marketing cards can’t be moved from the inkwell to any other zone. disneylorcana.com ©Disney ©Disney/Pixar ©Di | ok |
| lorcana-engine/src/runtime-moves/state/locked-inkwell.ts:5 | 10.2.2.2 | 10.2.2.2 | Marketing cards can’t be chosen for effects. | ok |
| lorcana-engine/src/runtime-moves/state/match-rules.test.ts:2 | 10.2.4 | 10.2.4 | When a player reaches 15 or more lore, they win the game. | ok |
| lorcana-engine/src/runtime-moves/state/match-rules.test.ts:2 | 10.2.5 | 10.2.5 | When a player runs out of cards in their deck, they don’t lose the game. Instead, they shuffle the cards in th | ok |
| lorcana-engine/src/runtime-moves/state/match-rules.test.ts:3 | 10.2.2 | 10.2.2 | Before shuffling the cards together, players take any marketing cards in the pack and set them aside. Before d | ok |
| lorcana-engine/src/runtime-moves/state/match-rules.ts:17 | 10.2.2.1 | 10.2.2.1 | Marketing cards can’t be moved from the inkwell to any other zone. disneylorcana.com ©Disney ©Disney/Pixar ©Di | ok |
| lorcana-engine/src/runtime-moves/state/match-rules.ts:17 | 10.2.2.2 | 10.2.2.2 | Marketing cards can’t be chosen for effects. | ok |
| lorcana-engine/src/triggered-abilities/index.ts:230 | 6.2.7.2 | 6.2.7.2 | Delayed Triggered Abilities – Triggered abilities generated to resolve at a specific moment later in the game. | ok |
| lorcana-engine/src/triggered-abilities/index.ts:230 | 3.2.1.3 | 3.2.1.3 | Effects that end at “the start of your turn” or at “the start of your next turn” end. | ok |
| lorcana-engine/src/types/runtime-state.ts:622 | 10.2.2.1 | 10.2.2.1 | Marketing cards can’t be moved from the inkwell to any other zone. disneylorcana.com ©Disney ©Disney/Pixar ©Di | ok |
| lorcana-engine/src/types/runtime-state.ts:623 | 10.2.2.2 | 10.2.2.2 | Marketing cards can’t be chosen for effects. | ok |
| lorcana-engine/src/runtime-moves/resolution/resolve-bag.ts:1508 (upstream line, named in plan) | Rule 6.7.7 | CR 6.7.8.1 |  An effect generated from an action played this way resolves after the card that instructed the player to play  | stale -> fixed (6.7.7 is now last-known info) |

Notes:
- 7.1.6.1: no citation anywhere in lorcana-engine/src, lorcana-cards/src, lorcana-types/src at 327f52626.
- 7.1.6 (still exists in 2.3.0: leaving play -> new card): cited in upstream/non-fork lines (shift-stack.ts:277, triggered-abilities/index.ts:1238, several set-014 tests); ok, untouched.
- "CR 2.2.0:" header comments in set-014 card tests and testing/*.test.ts are upstream lines (not in fork diff): out of scope, untouched.
- 016-isabela...test.ts:97 "CR 8.11.3 (2.2.0)": 8.11.3 text identical in 2.3.0; version tag kept (historical), verdict ok.
- 4.3.4.2 (enters-play-state.test.ts:10, play-card.ts:2944, execute-shift-play.ts:23, play-card-effect.ts:1226): covers the Shift-onto case of play triggers met in 4.3.3; ok (4.3.4.1 covers own "when you play this"). Not changed.
- 7.3.4 (each-player-active-first.test.ts:28): "discard" = from hand, so a mill is not a discard; ok.
- Skipped files (fix in flight): scry-effect.ts, play-card-effect.ts, static-ability-utils.ts — no stale cites found there anyway (play-card-effect: 10.2.2, 4.3.2, 4.3.6, 1.8.1/4.3.3/4.3.4.2 all ok; static-ability-utils: 4.3.2, 6.6.1.1 ok).
