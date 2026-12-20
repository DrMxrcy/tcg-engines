# CHORE-121: LorcanaJSON clarifications mapped to engine tests

Source: LorcanaJSON allCards.json (format 2.4.1, generated 2026-11-08). Clarifications exist on 125 cards, all in sets 1, 2, 3 and 9 (131 rulings); set 14 rulings are covered by CHORE-113. Mapped on ink/app 4f48ac980 by four read-only scouts (one per set), judged strictly: a test counts only if it asserts the outcome the answer states.

Counts at mapping time: {"tested":26,"untested":100,"untestable":5}. Steps 2 and 3 fill in the "untested" rows.

## Errata (8)

- HeiHei - Boat Snack, Chief Tui - Respected Leader, Merlin - Self-Appointed Mentor, Philoctetes - Trainer of Heroes (set 1): Support reads "another chosen character". Engine: Support resolves with target ANOTHER_CHOSEN_CHARACTER. Matches.
- Befuddle (1-62): updated to "Return chosen character or item". Engine effect uses selector chosen (matches); the definition's text field still has the printed wording (text only).
- Work Together (1-165): flavor text only.
- Yzma - Scary Beyond All Reason (2-60): the misprint added "you may"; current text has none. Engine is mandatory, matching.
- Bucky - Squirrel Squeak Tutor (2-73): cost 3, no Ward, "if you used Shift". Engine matches.

## Rulings

| Card | # | Status | Test | Note |
|---|---|---|---|---|
| 1-14 Moana - Of Motunui | 0 | tested | `lorcana-cards/src/cards/001/characters/014-moana-of-motunui.test.ts:82` | readied princesses cannot quest; line 34 readies all |
| 1-23 Stitch - Rock Star | 0 | tested | `lorcana-cards/src/cards/001/items/033-lantern.test.ts:99` | Lantern test: printed cost unchanged for Stitch |
| 1-33 Lantern | 0 | tested | `lorcana-cards/src/cards/001/items/033-lantern.test.ts:99` | printed cost unchanged for Stitch - Rock Star |
| 1-34 Ursula's Shell Necklace | 0 | untested | — | no test that ability ink cost is separate from song cost |
| 1-35 Anna - Heir to Arendelle | 0 | untested | — | test checks cant-ready only, not stay-exerted after later exert |
| 1-37 Dr. Facilier - Agent Provocateur | 0 | untested | — | no shifted-stack top-card-only test |
| 1-39 Dr. Facilier - Remarkable Gentleman | 0 | untested | — | no ordering test vs Friends on the Other Side |
| 1-42 Elsa - Spirit of Winter | 0 | untested | — | no Deep Freeze + ready-effect test |
| 1-44 Jafar - Keeper of Secrets | 0 | untested | — | no Jafar vs Flynn challenge damage ordering test |
| 1-47 Magic Broom - Bucket Brigade | 0 | untested | — | no 2x Mickey cost reduction test |
| 1-50 Marshmallow - Persistent Guardian | 0 | untested | — | no during-challenge timing test with Cheshire Cat |
| 1-51 Mickey Mouse - Wayward Sorcerer | 0 | untested | — | no 2x Mickey cost reduction test |
| 1-56 The Queen - Wicked and Vain | 0 | untested | — | no test of forced exert not triggering draw |
| 1-58 Tinker Bell - Peter Pan's Ally | 0 | untested | — | no two-Tinker Bell additive Challenger test |
| 1-63 Freeze | 0 | untested | — | Freeze test only exerts target |
| 1-71 Cheshire Cat - Not All There | 0 | untested | — | no Marshmallow-challenges-Cheshire test |
| 1-74 Flynn Rider - Charming Rogue | 0 | untested | — | no discard-before-damage ordering test |
| 1-131 Fan the Flames | 0 | untested | — | Fan the Flames test has no Deep Freeze interaction |
| 1-142 Belle - Strange but Special | 0 | untested | — | no test that non-inkwell card cannot be inked via Belle |
| 1-146 Gramma Tala - Storyteller | 0 | untested | — | no simultaneous-effect ordering choice test |
| 1-154 Mickey Mouse - Detective | 0 | untestable | — | hidden-information visibility (looking at card), not engine behavior |
| 1-161 Develop Your Brain | 0 | untested | — | no one-card-left deck test |
| 1-168 Fishbone Quill | 0 | untestable | — | showing card to opponents; hidden-info/UI disclosure |
| 1-190 Simba - Rightful Heir | 0 | untested | — | no shifted-stack banish lore test |
| 1-195 A Whole New World | 0 | untested | — | no both-players-low-deck active-player-loses test |
| 2-2 Christopher Robin - Adventurer | 0 | untested | — | no test asserts the ruling outcome |
| 2-12 King Louie - Jungle VIP | 0 | untested | — | no test asserts the ruling outcome |
| 2-14 Mufasa - Betrayed Leader | 0 | untestable | — | face-down deck state not modeled/observable |
| 2-16 Mulan - Reflecting | 0 | untested | — | no test asserts the ruling outcome |
| 2-19 Rapunzel - Gifted Artist | 0 | untested | — | no test asserts the ruling outcome |
| 2-26 The Queen - Commanding Presence | 0 | untested | — | no test asserts the ruling outcome |
| 2-30 Painting the Roses Red | 0 | untested | — | no test asserts the ruling outcome |
| 2-32 Zero to Hero | 0 | untested | — | no test asserts the ruling outcome |
| 2-33 Dragon Gem | 0 | tested | `002/items/033-dragon-gem.test.ts:38` | test asserts outcome |
| 2-34 Sleepy's Flute | 0 | tested | `002/items/034-sleepys-flute.test.ts:27` | test asserts outcome |
| 2-41 Fairy Godmother - Mystic Armorer | 0 | untested | — | no test asserts the ruling outcome |
| 2-48 Madam Mim - Rival of Merlin | 0 | untested | — | no test asserts the ruling outcome |
| 2-50 Merlin - Crab | 0 | tested | `002/characters/050-merlin-crab.test.ts:74` | test asserts outcome |
| 2-51 Merlin - Goat | 0 | tested | `002/characters/051-merlin-goat.test.ts:29` | test asserts outcome |
| 2-52 Merlin - Rabbit | 0 | tested | `002/characters/052-merlin-rabbit.test.ts:69` | test asserts outcome |
| 2-54 Merlin - Squirrel | 0 | untested | — | no test asserts the ruling outcome |
| 2-65 Binding Contract | 0 | tested | `002/items/065-binding-contract.test.ts:36` | test asserts outcome |
| 2-70 Beast - Relentless | 0 | untested | — | no test asserts the ruling outcome |
| 2-77 Donald Duck - Perfect Gentleman | 0 | tested | `002/characters/077-donald-duck-perfect-gentleman.test.ts:67` | test asserts outcome |
| 2-82 Flynn Rider - His Own Biggest Fan | 0 | untested | — | no test asserts the ruling outcome |
| 2-85 Lucifer - Cunning Cat | 0 | untested | — | no test asserts the ruling outcome |
| 2-89 Prince John - Greediest of All | 0 | tested | `002/characters/089-prince-john-greediest-of-all.test.ts:119` | test asserts outcome |
| 2-93 The Queen - Disguised Peddler | 0 | untested | — | no test asserts the ruling outcome |
| 2-96 Bibbidi Bobbidi Boo | 0 | untested | — | no test asserts the ruling outcome |
| 2-99 Improvise | 0 | untested | — | no test asserts the ruling outcome |
| 2-110 Lady Tremaine - Imperious Queen | 0 | untested | — | no test asserts the ruling outcome |
| 2-114 Minnie Mouse - Wide-Eyed Diver | 0 | untested | — | no test asserts the ruling outcome |
| 2-116 Mother Gothel - Withered and Wicked | 0 | untested | — | no test asserts the ruling outcome |
| 2-120 Queen of Hearts - Sensing Weakness | 0 | untested | — | no test asserts the ruling outcome |
| 2-121 Ratigan - Very Large Mouse | 0 | tested | `002/characters/121-ratigan-very-large-mouse.test.ts:119` | test asserts outcome |
| 2-129 Go the Distance | 0 | untested | — | no test asserts the ruling outcome |
| 2-130 Teeth and Ambitions | 0 | untested | — | no test asserts the ruling outcome |
| 2-131 The Most Diabolical Scheme | 0 | untested | — | no test asserts the ruling outcome |
| 2-134 Dinner Bell | 0 | tested | `002/items/134-dinner-bell.test.ts:31` | test asserts outcome |
| 2-136 Sword in the Stone | 0 | untested | — | no test asserts the ruling outcome |
| 2-137 Alice - Growing Girl | 0 | untestable | — | wording-only reminder, no Q/A |
| 2-142 Cogsworth - Grandfather Clock | 0 | untested | — | no test asserts the ruling outcome |
| 2-143 Cogsworth - Talking Clock | 0 | untested | — | no test asserts the ruling outcome |
| 2-148 Grand Pabbie - Oldest and Wisest | 0 | untested | — | no test asserts the ruling outcome |
| 2-159 Sisu - Divine Water Dragon | 0 | untested | — | no test asserts the ruling outcome |
| 2-172 Beast - Selfless Protector | 0 | untested | — | no test asserts the ruling outcome |
| 2-177 Cinderella - Stouthearted | 0 | untested | — | no test asserts the ruling outcome |
| 2-192 Queen of Hearts - Capricious Monarch | 0 | tested | `002/characters/192-queen-of-hearts-capricious-monarch.test.ts:10` | test asserts outcome |
| 2-199 Let the Storm Rage On | 0 | untested | — | no test asserts the ruling outcome |
| 3-2 Bernard - Brand-New Agent | 0 | tested | `lorcana-cards/src/cards/003/characters/002-bernard-brand-new-agent.test.ts:42` | condition checked at resolution |
| 3-3 Chernabog - Evildoer | 0 | untested | — | cost vs payment not asserted via Perdita |
| 3-7 Kida - Protector of Atlantis | 0 | untested | — | later-played chars not asserted |
| 3-8 Lucky - The 15th Puppy | 0 | untested | — | all-or-none selection not asserted |
| 3-15 Perdita - Devoted Mother | 0 | untested | — | Madam Mim play trigger not asserted |
| 3-17 Pluto - Determined Defender | 0 | untested | — | choosing 0 removal not asserted |
| 3-17 Pluto - Determined Defender | 1 | untested | — | bodyguard on shift enter exerted not asserted |
| 3-18 Pluto - Friendly Pooch | 0 | untested | — | shift cost reduction/exerted target not asserted |
| 3-19 Pongo - Determined Father | 0 | untested | — | multiple copies not asserted |
| 3-34 Tiana's Palace - Jazz Restaurant | 0 | untested | — | bodyguard + unchallengeable not asserted |
| 3-42 Jafar - Striking Illusionist | 0 | untested | — | song sing exert + draw 2 not asserted |
| 3-42 Jafar - Striking Illusionist | 1 | untested | — | ready at turn start before draw not asserted |
| 3-44 Magic Broom - Dancing Duster | 0 | untested | — | exerted target not asserted |
| 3-45 Magic Broom - Swift Cleaner | 0 | tested | `lorcana-cards/src/cards/003/characters/045-magic-broom-swift-cleaner.test.ts:32` | shuffles Broom cards |
| 3-47 Magic Carpet - Flying Rug | 0 | untested | — | opposing location not asserted |
| 3-49 Magica De Spell - The Midas Touch | 0 | tested | `lorcana-cards/src/cards/003/characters/049-magica-de-spell-the-midas-touch.test.ts:40` | lore from chosen item among multiple |
| 3-51 Maleficent - Mistress of All Evil | 0 | untested | — | multi-draw repeated trigger not asserted |
| 3-59 Ursula - Sea Witch | 0 | tested | `lorcana-cards/src/cards/003/characters/059-ursula-sea-witch.test.ts:50` | ready target allowed |
| 3-61 It Calls Me | 0 | untested | — | choosing 0 not asserted |
| 3-62 Last-Ditch Effort | 0 | untested | — | no eligible target still gives Challenger not asserted |
| 3-64 The Lamp | 0 | tested | `lorcana-cards/src/cards/003/items/064-the-lamp.test.ts:42` | both effects mandatory; multi-Jafar single draw not asserted |
| 3-65 The Sorcerer's Hat | 0 | untestable | — | naming wording/UI; version name not an engine concern |
| 3-73 Friar Tuck - Priest of Nottingham | 0 | tested | `lorcana-cards/src/cards/003/characters/073-friar-tuck-priest-of-nottingham.test.ts:7` | tied hand sizes both discard |
| 3-82 Peter Pan - Lost Boy Leader | 0 | tested | `lorcana-cards/src/cards/003/characters/082-peter-pan-lost-boy-leader.test.ts:29` | once per turn |
| 3-83 Prince John - Phony King | 0 | untested | — | lore gained before comparison not asserted |
| 3-91 Ursula - Deceiver of All | 0 | untested | — | immediate replay timing not asserted |
| 3-91 Ursula - Deceiver of All | 1 | untested | — | banished singer replay not asserted |
| 3-91 Ursula - Deceiver of All | 2 | untested | — | bottom-most ordering not asserted |
| 3-108 Hydra - Deadly Serpent | 0 | untested | — | Resist prevents Watch the Teeth not asserted |
| 3-109 Jim Hawkins - Space Traveler | 0 | tested | `lorcana-cards/src/cards/003/characters/109-jim-hawkins-space-traveler.test.ts:150` | move to location played by This Is It |
| 3-116 Moana - Born Leader | 0 | untested | — | ready quester case not asserted |
| 3-128 Divebomb | 0 | untested | — | modified strength not asserted |
| 3-130 On Your Feet! Now! | 0 | untested | — | Resist+1 still cant-quest not asserted |
| 3-143 Gramma Tala - Spirit of the Ocean | 0 | tested | `lorcana-cards/src/cards/003/characters/143-gramma-tala-spirit-of-the-ocean.test.ts:64` | no lore when herself inked |
| 3-168 Belle's House - Maurice's Workshop | 0 | untested | — | multiple characters/copies not asserted |
| 3-182 Mickey Mouse - Trumpeter | 0 | untested | — | shift via Sound the Call not asserted |
| 3-191 Sheriff of Nottingham - Corrupt Official | 0 | untested | — | multi-card discard not asserted |
| 9-2 Pongo - Determined Father | 0 | untested | — | no multi-copy or leave-and-replay test |
| 9-3 Stitch - Rock Star | 0 | untested | — | no Lantern + Stitch cost 3 test |
| 9-14 Pluto - Determined Defender | 0 | untested | `lorcana-cards/src/cards/003/characters/017-pluto-determined-defender.test.ts:27` | tests removing 3 of 3/5 damage only; choosing 0-2 not tested |
| 9-14 Pluto - Determined Defender | 1 | untested | — | no Shift + Bodyguard enter-exerted test |
| 9-20 Moana - Of Motunui | 0 | untested | `lorcana-cards/src/cards/009/characters/020-moana-of-motunui.test.ts:46` | test has one exerted Princess; all-Princess-ready rule not asserted |
| 9-21 Pluto - Friendly Pooch | 0 | untested | — | 009 test is commented out; 003 Pooch test has no Shift case |
| 9-32 Lantern | 0 | untested | `lorcana-cards/src/cards/009/items/032-lantern.test.ts:7` | only asserts cost reduction, not Stitch non-trigger |
| 9-33 Ursula's Shell Necklace | 0 | untested | `lorcana-cards/src/cards/009/items/033-ursulas-shell-necklace.test.ts:43` | tests cannot-pay case, not singing with higher-cost character |
| 9-35 The Queen - Wicked and Vain | 0 | untested | `lorcana-engine/src/runtime-moves/moves/abilities/activate-ability.test.ts:402` | only self-activation exerts; no external exert case |
| 9-37 Ursula - Sea Witch | 0 | tested | `lorcana-cards/src/cards/009/characters/037-ursula-sea-witch.test.ts:49` | ready target stays ready |
| 9-38 Jafar - Keeper of Secrets | 0 | untested | `lorcana-cards/src/cards/009/characters/038-jafar-keeper-of-secrets.test.ts:10` | test commented out; no Queen of Hearts combo |
| 9-38 Jafar - Keeper of Secrets | 1 | untested | `lorcana-cards/src/cards/001/characters/074-flynn-rider-charming-rogue.test.ts:37` | discard asserted; no Jafar Strength after discard |
| 9-43 Elsa - Spirit of Winter | 0 | untested | — | no Deep Freeze then Fan the Flames test |
| 9-44 Ursula - Voice Stealer | 0 | untested | `lorcana-cards/src/cards/009/characters/044-ursula-voice-stealer.test.ts:32` | no no-ready-opposing-character case |
| 9-62 Last-Ditch Effort | 0 | untested | `lorcana-cards/src/cards/009/actions/062-last-ditch-effort.test.ts:7` | no Ward-only-target case |
| 9-85 Donald Duck - Perfect Gentleman | 0 | tested | `lorcana-cards/src/cards/009/characters/085-donald-duck-perfect-gentleman.test.ts:67` | controller declines, opponent still draws |
| 9-103 LeFou - Instigator | 0 | untested | — | 009 LeFou test commented out; same Elsa/Fan the Flames question |
| 9-117 Powerline - Musical Superstar | 0 | untested | `lorcana-cards/src/cards/009/characters/117-powerline-musical-superstar.test.ts:19` | Powerline already in play before song; reverse order not tested |
| 9-120 Queen of Hearts - Sensing Weakness | 0 | untested | — | no Queen of Hearts + Jafar challenge damage test |
| 9-130 I2I | 0 | untested | — | only 2-singer cases tested; no single singer re-ready quest |
| 9-135 Dinner Bell | 0 | untested | `lorcana-cards/src/cards/009/items/135-dinner-bell.test.ts:7` | only damaged target; no zero-damage target |
| 9-143 Cruella De Vil - Style Icon | 0 | tested | `lorcana-cards/src/cards/009/characters/143-cruella-de-vil-style-icon.test.ts:113` | opposing low-cost characters banished trigger inkwell |
| 9-150 Grand Pabbie - Oldest and Wisest | 0 | untested | `lorcana-cards/src/cards/009/characters/150-grand-pabbie-oldest-and-wisest.test.ts:19` | single heal only; no simultaneous multi-character heal |
| 9-160 Alice - Growing Girl | 0 | untested | `lorcana-cards/src/cards/002/items/033-dragon-gem.test.ts:39` | it.todo only; Alice no-Support asserted at 009/160:34 but not Dragon Gem |
| 9-172 Mickey Mouse - Trumpeter | 0 | untested | `lorcana-cards/src/cards/009/characters/172-mickey-mouse-trumpeter.test.ts:39` | free cost 8 played; no Shift case |

## Steps 2-3 results (ink/app c41c61cc9)

Every "untested" row above now has a test in the card's own .test.ts (titled "ruling: ..."), written by four executor agents (one per set) and run on fivem. 91 pass. Failing rulings are it.skip with a `// RULING FAILS (CHORE-121, BUG-n)` comment and filed as bugs:

- BUG-163 Gramma Tala - Storyteller (1-146): returned inkwell->hand by Dr. Facilier's later trigger
- BUG-164 Mickey Mouse - Trumpeter (3-182, 9-172): Sound the Call cannot Shift
- BUG-165 King Louie - Jungle VIP (2-12): triggers for itself banished in the same challenge
- BUG-166 Madam Mim - Rival of Merlin (2-48): banishes a character that left play and returned to hand
- BUG-167 Lucifer - Cunning Cat (2-85): discard 2 with 1 card discards nothing
- BUG-168 Beast - Selfless Protector (2-172): Resist not applied before the redirect
- BUG-169 Lucky - The 15th Puppy (3-8): keeps fewer revealed characters than required
- BUG-170 Sheriff of Nottingham - Corrupt Official (3-191): one trigger for 7 simultaneous discards
- BUG-171 Teeth and Ambitions (2-130): existing test asserts the opposite of the ruling (no new test)

Untestable (5, from the map): Mickey Mouse - Detective and Fishbone Quill (hidden-card visibility), The Sorcerer's Hat (naming wording/UI), Mufasa (face-down deck state not observable), Alice - Growing Girl 2-137 (a reminder with no Q/A).

Partial coverage noted by the writers: Pongo (replay part), Queen/Freeze ("can't use until readied"), Pluto 9-14 (0 only), Ursula - Deceiver of All idx 0 (only the decline path), Mulan - Reflecting (face down not asserted).
