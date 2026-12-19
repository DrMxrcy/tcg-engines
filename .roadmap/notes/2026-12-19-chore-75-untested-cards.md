# CHORE-75 step 1: card files with no active test, ranked by ability complexity (2026-12-19)

Counted on `ink/app` 773a9fbf8 (lorcana-cards `src/cards/`; the run used ~/wt-75stk on fivem = 773a9fbf8 + the two step-2 commits, which touch no card file). Method: a throwaway bun script (not committed) walks `src/cards/{001..014,promo}/<type>/*.ts`, imports each card module and reads its `abilities`.

## Counts

| | 2026-12-09 audit | now (773a9fbf8) |
|---|---|---|
| card test files with no active test | 145 | **70** |
| card files with no test file beside them | 533 | **527** |
| total untested card files | 678 | **597** |

- "No active test": no uncommented `it(`/`test(` and no call to a shared test helper. Of the 70: 62 are legacy Lorcanito tests kept fully commented out (`// LEGACY IMPLEMENTATION: FOR REFERENCE ONLY`), 8 are empty `describe` stubs ("TODO: Add tests for abilities", e.g. `001/characters/185-maui-demigod.test.ts`). Test files that only call a helper such as `runEnchantedParityCharacterTest(peteBadGuyEnchanted, peteBadGuy)` count as active (59 files; a naive `it(` grep would wrongly list them, giving 129).
- The 2026-12-09 audit did not record its counting method, so part of the drop (678 to 597) may be method, not new tests.
- Card files scanned: 3376. 66 more `.ts` files match the path pattern but export no card and are excluded from every count: 26 set aggregators and helpers (`001/characters/characters.ts`, `002/characters/test-helpers.ts`, ...) and 40 legacy files that are only a commented-out Lorcanito definition (`004/characters/10-gaston-despicable-dealer.ts`, `007/characters/akelaWolfPackElder.ts`, ...). `*.i18n.ts` files are not card files.
- Of the 597: **433 have at least one non-keyword ability** (triggered, activated, static, action effect), 25 have keywords only, 139 are vanilla.
- **369 are reprints** (enchanted, promo, challenge, iconic, ...) whose card (same name and version) has an active test in another printing's file (column "other printing tested"). Only **228** have no active test in any printing, and **97** of those have non-keyword abilities: the highest-risk batch for step 3 (listed at the end).
- No file is flagged `missingImplementation`.

## Ranking method

Non-keyword cards first, then by score, then by path. Score = 10 per non-keyword ability + 1 per effect node in the ability trees + 3 per condition (ability, trigger or effect condition) + 2 per choice point (`optional`, `or`, `scry`, `name-a-card`, `search`, `reveal`, `play-card`, `put-on-bottom`, chosen targets) + 1 per keyword. A proxy for how much engine path a card exercises; it does not know which paths engine tests already cover.

## Top 150

| # | file | card | type | status | non-kw | kw | ability kinds | effect types (first 6) | cond | choice | score | other printing tested |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `009/characters/239-scar-finally-king-enchanted.ts` | Scar - Finally King | character | no-test | 2 | 0 | static+triggered | modify-stat,has-classification,optional,sequence,select-target,draw | 2 | 2 | 43 | yes |
| 2 | `006/characters/c1-009-baymax-armored-companion-challenge.ts` | Baymax - Armored Companion | character | no-test | 2 | 0 | triggered | optional,sequence,remove-damage,up-to,gain-lore,for-each | 0 | 4 | 42 | yes |
| 3 | `013/characters/231-merida-wisp-conjurer-enchanted.ts` | Merida - Wisp Conjurer | character | no-test | 3 | 0 | static+triggered | restriction,draw,optional | 2 | 1 | 42 | yes |
| 4 | `013/characters/p3-060-woody-helping-a-friend-promo.ts` | Woody - Helping a Friend | character | no-test | 1 | 0 | triggered | conditional,has-character-count,sequence,optional,return-from-discard,play-card | 1 | 7 | 39 | yes |
| 5 | `012/characters/236-kida-crystal-scion-enchanted.ts` | Kida - Crystal Scion | character | no-test | 3 | 1 | keyword+triggered+activated | put-into-inkwell,scry | 0 | 1 | 37 | yes |
| 6 | `012/characters/209-edna-mode-fashion-designer-epic.ts` | Edna Mode - Fashion Designer | character | no-test | 2 | 0 | triggered | optional,sequence,return-to-hand,cost-comparison,conditional,if-you-do | 1 | 2 | 36 | yes |
| 7 | `012/characters/024-julieta-madrigal-caring-baker.ts` | Julieta Madrigal - Caring Baker | character | no-test | 2 | 0 | triggered | optional,remove-damage,up-to | 0 | 4 | 34 | no |
| 8 | `013/characters/228-woody-buzz-lightyear-best-buddies-enchanted.ts` | Woody & Buzz Lightyear - Best Buddies | character | no-test | 2 | 1 | keyword+triggered | draw,difference,cards-in-hand,optional,play-card | 1 | 2 | 34 | yes |
| 9 | `012/characters/230-milo-thatch-getting-his-hands-dirty-enchanted.ts` | Milo Thatch - Getting His Hands Dirty | character | no-test | 2 | 1 | keyword+triggered | optional,sequence,discard,return-to-hand,draw | 1 | 2 | 33 | yes |
| 10 | `013/characters/239-rapunzel-flynn-rider-unlikely-pair-enchanted.ts` | Rapunzel & Flynn Rider - Unlikely Pair | character | no-test | 2 | 1 | keyword+triggered | optional,sequence,draw,discard,play-card | 0 | 3 | 33 | yes |
| 11 | `006/characters/p2-013-wasabi-methodical-engineer-challenge.ts` | Wasabi - Methodical Engineer | character | no-test | 2 | 0 | triggered+static | optional,sequence,banish,gain-lore,gain-keyword | 1 | 2 | 32 | yes |
| 12 | `008/characters/p2-034-archimedes-resourceful-owl-promo.ts` | Archimedes - Resourceful Owl | character | no-test | 2 | 0 | triggered | optional,banish,sequence,draw,discard | 0 | 3 | 32 | yes |
| 13 | `012/characters/218-bruno-madrigal-oasis-oracle-epic.ts` | Bruno Madrigal - Oasis Oracle | character | no-test | 2 | 0 | triggered | optional,scry,remove-damage | 0 | 4 | 32 | yes |
| 14 | `013/items/107-vine-pod.ts` | Vine Pod | item | no-test | 2 | 0 | static+activated | restriction,sequence,banish,optional,play-card | 0 | 3 | 32 | no |
| 15 | `010/characters/213-megara-secret-keeper-epic.ts` | Megara - Secret Keeper | character | no-test | 2 | 1 | keyword+static | modify-stat,grant-ability,triggered,discard | 2 | 0 | 31 | yes |
| 16 | `010/characters/235-judy-hopps-lead-detective-enchanted.ts` | Judy Hopps - Lead Detective | character | no-test | 2 | 1 | keyword+static | gain-keyword,has-classification | 2 | 0 | 31 | yes |
| 17 | `012/characters/239-mrs-incredible-determined-rescuer-enchanted.ts` | Mrs. Incredible - Determined Rescuer | character | no-test | 2 | 1 | keyword+static+triggered | gain-keyword,optional,sequence,ready,has-classification,restriction | 0 | 2 | 31 | yes |
| 18 | `012/characters/p3-053-woody-jungle-guide-challenge.ts` | Woody - Jungle Guide | character | no-test | 2 | 1 | keyword+triggered+static | sequence,draw,optional,play-card,modify-stat,has-classification | 0 | 2 | 31 | yes |
| 19 | `012/characters/p3-054-woody-jungle-guide-challenge.ts` | Woody - Jungle Guide | character | no-test | 2 | 1 | keyword+triggered+static | sequence,draw,optional,play-card,modify-stat,has-classification | 0 | 2 | 31 | yes |
| 20 | `013/characters/227-pocahontas-meeko-adventurous-friends-enchanted.ts` | Pocahontas & Meeko - Adventurous Friends | character | no-test | 1 | 2 | keyword+triggered | optional,sequence,return-to-hand,cost-comparison,conditional,if-you-do | 1 | 4 | 31 | yes |
| 21 | `013/characters/237-carl-fredricksen-russell-intrepid-explorers-enchanted.ts` | Carl Fredricksen & Russell - Intrepid Explorers | character | no-test | 2 | 1 | keyword+static | modify-stat,same-location-as-source,gain-keyword | 2 | 0 | 31 | yes |
| 22 | `003/characters/218-scrooge-mcduck-richest-duck-in-the-world-enchanted.ts` | Scrooge McDuck - Richest Duck in the World | character | no-test | 2 | 0 | static+triggered | gain-keyword,optional,play-card | 1 | 2 | 30 | yes |
| 23 | `008/characters/220-stitch-experiment-626-enchanted.ts` | Stitch - Experiment 626 | character | no-test | 2 | 0 | triggered | put-into-inkwell,optional,sequence,discard,attribute,play-card | 0 | 2 | 30 | yes |
| 24 | `010/actions/234-next-stop-olympus-enchanted.ts` | Next Stop, Olympus | action | no-test | 2 | 0 | static+action | cost-reduction,sequence,ready,restriction,grant-ability | 1 | 1 | 30 | yes |
| 25 | `010/characters/180-hudson-determined-reader.ts` | Hudson - Determined Reader | character | test-no-active | 2 | 0 | triggered+static | optional,sequence,draw,discard,restriction | 1 | 1 | 30 | no |
| 26 | `010/characters/d23-014-judy-hopps-uncovering-clues.ts` | Judy Hopps - Uncovering Clues | character | no-test | 2 | 0 | triggered | scry,card-type,classification | 0 | 2 | 30 | yes |
| 27 | `012/characters/223-jessie-lively-cowgirl-enchanted.ts` | Jessie - Lively Cowgirl | character | no-test | 2 | 0 | triggered | optional,draw,modify-stat | 1 | 2 | 30 | yes |
| 28 | `013/characters/235-maleficent-diablo-evil-incarnate-enchanted.ts` | Maleficent & Diablo - Evil Incarnate | character | no-test | 2 | 1 | keyword+action+triggered | optional,put-on-bottom,draw | 0 | 3 | 30 | yes |
| 29 | `003/characters/209-maleficent-mistress-of-all-evil-enchanted.ts` | Maleficent - Mistress of All Evil | character | no-test | 2 | 0 | triggered | optional,draw,sequence,move-damage | 0 | 2 | 29 | yes |
| 30 | `004/characters/224-mulan-elite-archer-epic.ts` | Mulan - Elite Archer | character | no-test | 2 | 1 | keyword+triggered | modify-stat,deal-damage,trigger-amount | 1 | 1 | 29 | yes |
| 31 | `004/locations/p1-035-ursulas-lair-eye-of-the-storm-promo.ts` | Ursula’s Lair - Eye of the Storm | location | no-test | 2 | 0 | triggered+static | optional,return-to-hand,modify-stat,same-location-as-source,has-name | 0 | 2 | 29 | yes |
| 32 | `007/characters/004-bolt-superdog.ts` | Bolt - Superdog | character | test-no-active | 2 | 1 | keyword+triggered+activated | gain-lore,filtered-count,status,banish,has-classification | 0 | 1 | 29 | yes |
| 33 | `007/characters/219-tamatoa-happy-as-a-clam-enchanted.ts` | Tamatoa - Happy as a Clam | character | no-test | 2 | 0 | triggered | return-to-hand,optional,play-card | 0 | 3 | 29 | yes |
| 34 | `008/characters/217-lilo-causing-an-uproar-enchanted.ts` | Lilo - Causing an Uproar | character | no-test | 2 | 0 | static+triggered | cost-reduction,sequence,ready,restriction | 1 | 1 | 29 | yes |
| 35 | `009/characters/cc1-004-mulan-elite-archer-promo.ts` | Mulan - Elite Archer | character | no-test | 2 | 1 | keyword+triggered | modify-stat,deal-damage,trigger-amount | 1 | 1 | 29 | yes |
| 36 | `009/characters/p3-002-alice-accidentally-adrift-promo.ts` | Alice - Accidentally Adrift | character | no-test | 2 | 0 | triggered | optional,put-into-inkwell,modify-stat | 0 | 3 | 29 | yes |
| 37 | `010/characters/p3-018-zeus-missing-his-spark-challenge.ts` | Zeus - Missing His Spark | character | no-test | 2 | 1 | keyword+static | modify-stat | 2 | 0 | 29 | yes |
| 38 | `013/items/205-the-weedwhacker.ts` | The Weedwhacker | item | no-test | 2 | 0 | activated | gain-keyword,banish,has-classification | 0 | 2 | 29 | no |
| 39 | `007/characters/069-elsa-ice-maker.ts` | Elsa - Ice Maker | character | test-no-active | 1 | 1 | keyword+triggered | optional,sequence,exert,conditional,and,if-you-do | 1 | 3 | 28 | yes |
| 40 | `007/characters/c2-002-elsa-ice-maker-challenge.ts` | Elsa - Ice Maker | character | no-test | 1 | 1 | keyword+triggered | optional,sequence,exert,conditional,and,if-you-do | 1 | 3 | 28 | yes |
| 41 | `007/characters/c2-006-elsa-ice-maker-challenge.ts` | Elsa - Ice Maker | character | no-test | 1 | 1 | keyword+triggered | optional,sequence,exert,conditional,and,if-you-do | 1 | 3 | 28 | yes |
| 42 | `008/characters/p2-027-pluto-tried-and-true-promo.ts` | Pluto - Tried and True | character | no-test | 2 | 0 | static | modify-stat,gain-keyword | 2 | 0 | 28 | yes |
| 43 | `009/characters/162-robin-hood-unrivaled-archer.ts` | Robin Hood - Unrivaled Archer | character | test-no-active | 2 | 0 | triggered+static | draw,gain-keyword | 2 | 0 | 28 | yes |
| 44 | `009/characters/cc1-006-tinker-bell-giant-fairy-promo.ts` | Tinker Bell - Giant Fairy | character | no-test | 2 | 1 | keyword+triggered | deal-damage,optional | 0 | 2 | 28 | yes |
| 45 | `009/characters/p3-011-tinker-bell-giant-fairy-promo.ts` | Tinker Bell - Giant Fairy | character | no-test | 2 | 1 | keyword+triggered | deal-damage,optional | 0 | 2 | 28 | yes |
| 46 | `011/characters/187-angela-night-warrior.ts` | Angela - Night Warrior | character | no-test | 2 | 0 | triggered+static | optional,gain-keywords,suppress-ability,has-classification | 0 | 2 | 28 | no |
| 47 | `011/characters/219-mickey-mouse-bob-cratchit-epic.ts` | Mickey Mouse - Bob Cratchit | character | no-test | 2 | 0 | triggered | put-under,optional,move-cards-from-under | 1 | 1 | 28 | yes |
| 48 | `011/characters/238-angel-experiment-624-enchanted.ts` | Angel - Experiment 624 | character | no-test | 2 | 0 | static+activated | gain-keyword,deal-damage | 1 | 1 | 28 | yes |
| 49 | `011/characters/p3-033-tinker-bell-snowflake-collector-challenge.ts` | Tinker Bell - Snowflake Collector | character | no-test | 2 | 0 | static | gain-keyword,modify-stat | 2 | 0 | 28 | yes |
| 50 | `011/characters/p3-034-tinker-bell-snowflake-collector-challenge.ts` | Tinker Bell - Snowflake Collector | character | no-test | 2 | 0 | static | gain-keyword,modify-stat | 2 | 0 | 28 | yes |
| 51 | `013/characters/163-henry-j-waternoose-iii-chief-executive-officer.ts` | Henry J. Waternoose III - Chief Executive Officer | character | no-test | 2 | 0 | static | modify-stat,gain-keyword | 2 | 0 | 28 | no |
| 52 | `013/characters/194-scar-created-by-the-vine.ts` | Scar - Created by the Vine | character | no-test | 2 | 0 | triggered | gain-lore,draw | 2 | 0 | 28 | no |
| 53 | `013/characters/220-henry-j-waternoose-iii-chief-executive-officer-epic.ts` | Henry J. Waternoose III - Chief Executive Officer | character | no-test | 2 | 0 | static | modify-stat,gain-keyword | 2 | 0 | 28 | no |
| 54 | `013/characters/232-aladdin-genie-mischievous-pals-enchanted.ts` | Aladdin & Genie - Mischievous Pals | character | no-test | 1 | 1 | keyword+triggered | optional,sequence,put-on-bottom,conditional,if-you-do,draw | 1 | 3 | 28 | yes |
| 55 | `013/characters/243-scar-created-by-the-vine-enchanted.ts` | Scar - Created by the Vine | character | no-test | 2 | 0 | triggered | gain-lore,draw | 2 | 0 | 28 | no |
| 56 | `007/characters/214-hiro-hamada-armor-designer-enchanted.ts` | Hiro Hamada - Armor Designer | character | no-test | 2 | 1 | keyword+static | gain-keyword,has-classification,cards-under | 0 | 0 | 27 | yes |
| 57 | `008/characters/p2-032-jafar-high-sultan-of-lorcana-challenge.ts` | Jafar - High Sultan of Lorcana | character | no-test | 1 | 0 | triggered | optional,sequence,draw,discard,conditional,discarded-card-has-classification | 1 | 3 | 27 | yes |
| 58 | `008/characters/p2-033-jafar-high-sultan-of-lorcana-challenge.ts` | Jafar - High Sultan of Lorcana | character | no-test | 1 | 0 | triggered | optional,sequence,draw,discard,conditional,discarded-card-has-classification | 1 | 3 | 27 | yes |
| 59 | `009/characters/238-lilo-best-explorer-ever-enchanted.ts` | Lilo - Best Explorer Ever | character | no-test | 2 | 0 | triggered | gain-keyword,sequence,has-classification,grant-ability | 0 | 1 | 27 | yes |
| 60 | `013/characters/241-dash-parr-violet-parr-super-siblings-enchanted.ts` | Dash Parr & Violet Parr - Super Siblings | character | no-test | 2 | 3 | keyword+triggered | draw,cards-under-self | 0 | 0 | 27 | yes |
| 61 | `003/characters/221-robin-hood-champion-of-sherwood-enchanted.ts` | Robin Hood - Champion of Sherwood | character | no-test | 2 | 1 | keyword+triggered | gain-lore,optional,draw | 0 | 1 | 26 | yes |
| 62 | `008/characters/c2-003-mulan-charging-ahead-challenge.ts` | Mulan - Charging Ahead | character | no-test | 2 | 1 | keyword+static | gain-keyword,grant-ability | 1 | 0 | 26 | yes |
| 63 | `008/characters/c2-007-mulan-charging-ahead-challenge.ts` | Mulan - Charging Ahead | character | no-test | 2 | 1 | keyword+static | gain-keyword,grant-ability | 1 | 0 | 26 | yes |
| 64 | `009/characters/177-robin-hood-champion-of-sherwood.ts` | Robin Hood - Champion of Sherwood | character | test-no-active | 2 | 1 | keyword+triggered | gain-lore,optional,draw | 0 | 1 | 26 | yes |
| 65 | `009/characters/240-jasmine-fearless-princess-enchanted.ts` | Jasmine - Fearless Princess | character | no-test | 2 | 0 | static+activated | gain-keyword | 1 | 0 | 26 | yes |
| 66 | `012/characters/p3-056-buzz-lightyear-on-the-way-promo.ts` | Buzz Lightyear - On the Way | character | no-test | 2 | 0 | triggered | sequence,draw,discard,deal-damage | 0 | 1 | 26 | yes |
| 67 | `001/characters/208-mickey-mouse-wayward-sorcerer-enchanted.ts` | Mickey Mouse - Wayward Sorcerer | character | no-test | 2 | 0 | static+triggered | cost-reduction,optional,return-to-hand | 0 | 1 | 25 | yes |
| 68 | `003/locations/207-pride-lands-pride-rock-enchanted.ts` | Pride Lands - Pride Rock | location | no-test | 2 | 0 | static | modify-stat,cost-reduction | 1 | 0 | 25 | yes |
| 69 | `003/locations/216-rls-legacy-solar-galleon-enchanted.ts` | RLS Legacy - Solar Galleon | location | no-test | 2 | 0 | static | gain-keyword,move-cost-reduction | 1 | 0 | 25 | yes |
| 70 | `004/characters/p1-038-ursula-sea-witch-queen-challenge.ts` | Ursula - Sea Witch Queen | character | no-test | 2 | 1 | keyword+triggered+static | exert,restriction | 0 | 1 | 25 | yes |
| 71 | `007/characters/p2-022-li-shang-newly-promoted-challenge.ts` | Li Shang - Newly Promoted | character | no-test | 2 | 0 | static | grant-ability,modify-stat | 1 | 0 | 25 | yes |
| 72 | `008/characters/205-lady-decisive-dog-enchanted.ts` | Lady - Decisive Dog | character | no-test | 2 | 0 | triggered+static | modify-stat | 1 | 0 | 25 | yes |
| 73 | `008/characters/p2-028-lady-decisive-dog-challenge.ts` | Lady - Decisive Dog | character | no-test | 2 | 0 | triggered+static | modify-stat | 1 | 0 | 25 | yes |
| 74 | `010/characters/119-goliath-guardian-of-castle-wyvern.ts` | Goliath - Guardian of Castle Wyvern | character | no-test | 2 | 0 | triggered+static | gain-lore,restriction | 1 | 0 | 25 | no |
| 75 | `010/characters/185-chief-bogo-calling-the-shots.ts` | Chief Bogo - Calling the Shots | character | test-no-active | 2 | 0 | static | restriction,property-modification | 1 | 0 | 25 | no |
| 76 | `010/characters/232-the-headless-horseman-terror-of-sleepy-hollow-enchanted.ts` | The Headless Horseman - Terror of Sleepy Hollow | character | no-test | 2 | 0 | triggered | banish,strength-comparison,modify-stat | 0 | 1 | 25 | yes |
| 77 | `011/characters/p3-030-elisa-maza-transformed-gargoyle-challenge.ts` | Elisa Maza - Transformed Gargoyle | character | no-test | 2 | 0 | static | stat-floor,restriction | 1 | 0 | 25 | yes |
| 78 | `012/characters/221-incrediboy-buddy-pine-epic.ts` | Incrediboy - Buddy Pine | character | no-test | 2 | 0 | triggered+static | gain-lore,property-modification | 1 | 0 | 25 | yes |
| 79 | `003/characters/p1-029-john-silver-greedy-treasure-seeker-promo.ts` | John Silver - Greedy Treasure Seeker | character | no-test | 2 | 0 | static | modify-stat,filtered-count,gain-keyword | 0 | 0 | 24 | yes |
| 80 | `005/characters/217-mufasa-ruler-of-pride-rock-enchanted.ts` | Mufasa - Ruler of Pride Rock | character | no-test | 2 | 0 | triggered | sequence,exert,return-random-from-inkwell,ready | 0 | 0 | 24 | yes |
| 81 | `006/characters/192-captain-amelia-commander-of-the-legacy.ts` | Captain Amelia - Commander of the Legacy | character | test-no-active | 2 | 0 | static | restriction,has-classification,gain-keyword,challenge-role | 0 | 0 | 24 | yes |
| 82 | `009/characters/192-john-silver-greedy-treasure-seeker.ts` | John Silver - Greedy Treasure Seeker | character | test-no-active | 2 | 0 | static | modify-stat,filtered-count,gain-keyword | 0 | 0 | 24 | yes |
| 83 | `009/characters/p3-040-beast-gracious-prince-promo.ts` | Beast - Gracious Prince | character | no-test | 2 | 0 | static | modify-stat,has-classification | 0 | 0 | 24 | yes |
| 84 | `010/characters/p3-036-scrooge-mcduck-shush-agent-promo.ts` | Scrooge McDuck - S.H.U.S.H. Agent | character | no-test | 2 | 0 | triggered | sequence,draw,discard,return-to-hand | 0 | 0 | 24 | yes |
| 85 | `012/characters/234-mr-incredible-super-strong-enchanted.ts` | Mr. Incredible - Super Strong | character | no-test | 2 | 1 | keyword+static+triggered | modify-stat,filtered-count,draw | 0 | 0 | 24 | yes |
| 86 | `013/characters/229-sulley-boo-scare-buddies-enchanted.ts` | Sulley & Boo - Scare Buddies | character | no-test | 1 | 1 | keyword+triggered | optional,sequence,play-card | 1 | 3 | 24 | yes |
| 87 | `013/locations/175-hundred-acre-wood-hunny-campsite.ts` | Hundred Acre Wood - Hunny Campsite | location | no-test | 2 | 0 | static | modify-stat,has-classification,same-location-as-source | 0 | 0 | 24 | no |
| 88 | `013/locations/222-hundred-acre-wood-hunny-campsite-epic.ts` | Hundred Acre Wood - Hunny Campsite | location | no-test | 2 | 0 | static | modify-stat,has-classification,same-location-as-source | 0 | 0 | 24 | no |
| 89 | `007/actions/215-the-return-of-hercules-enchanted.ts` | The Return of Hercules | action | no-test | 1 | 0 | action | sequence,optional,play-card | 0 | 4 | 23 | yes |
| 90 | `010/characters/233-lady-tremaine-sinister-socialite-enchanted.ts` | Lady Tremaine - Sinister Socialite | character | no-test | 1 | 1 | keyword+triggered | optional,sequence,create-replacement-effect,zone-destination,play-card | 1 | 2 | 23 | yes |
| 91 | `010/characters/p3-025-goofy-emerald-champion-promo.ts` | Goofy - Emerald Champion | character | no-test | 2 | 0 | triggered+static | banish,gain-keyword,ink-type | 0 | 0 | 23 | yes |
| 92 | `011/characters/213-minnie-mouse-mrs-cratchit-epic.ts` | Minnie Mouse - Mrs. Cratchit | character | no-test | 1 | 1 | keyword+triggered | sequence,optional,put-under,has-keyword,conditional,if-you-do | 1 | 1 | 23 | yes |
| 93 | `012/items/228-dunbroch-family-tapestry-enchanted.ts` | DunBroch Family Tapestry | item | no-test | 2 | 0 | static+activated | restriction,shuffle-into-deck | 0 | 0 | 23 | yes |
| 94 | `003/characters/145-huey-savvy-nephew.ts` | Huey - Savvy Nephew | character | no-test | 1 | 1 | keyword+triggered | conditional,and,has-named-character,optional,draw | 1 | 1 | 22 | no |
| 95 | `003/characters/p1-030-stitch-rock-star-challenge.ts` | Stitch - Rock Star | character | no-test | 1 | 1 | keyword+triggered | optional,sequence,exert,conditional,if-you-do,draw | 1 | 1 | 22 | yes |
| 96 | `003/locations/p1-027-jolly-roger-hooks-ship-promo.ts` | Jolly Roger - Hook's Ship | location | no-test | 2 | 0 | static | gain-keyword,move-cost-reduction | 0 | 0 | 22 | yes |
| 97 | `004/characters/212-jasmine-desert-warrior-enchanted.ts` | Jasmine - Desert Warrior | character | no-test | 2 | 0 | triggered | discard | 0 | 0 | 22 | yes |
| 98 | `004/items/p1-036-hidden-inkcaster-promo.ts` | Hidden Inkcaster | item | no-test | 2 | 0 | triggered+static | draw,grant-hand-inkability | 0 | 0 | 22 | yes |
| 99 | `006/characters/p2-014-scar-heartless-hunter-challenge.ts` | Scar - Heartless Hunter | character | no-test | 1 | 0 | triggered | sequence,deal-damage,conditional,if-you-do | 1 | 2 | 22 | yes |
| 100 | `007/characters/p2-021-perdita-playful-mother-challenge.ts` | Perdita - Playful Mother | character | no-test | 2 | 0 | triggered+static | cost-reduction,gain-keyword | 0 | 0 | 22 | yes |
| 101 | `009/characters/138-huey-savvy-nephew.ts` | Huey - Savvy Nephew | character | no-test | 1 | 1 | keyword+triggered | conditional,and,has-named-character,optional,draw | 1 | 1 | 22 | no |
| 102 | `009/characters/171-philoctetes-no-nonsense-instructor.ts` | Philoctetes - No-Nonsense Instructor | character | test-no-active | 2 | 0 | static+triggered | gain-keyword,gain-lore | 0 | 0 | 22 | yes |
| 103 | `009/characters/205-the-queen-conceited-ruler-epic.ts` | The Queen - Conceited Ruler | character | no-test | 1 | 1 | keyword+triggered | optional,sequence,discard,or,has-classification,return-from-discard | 0 | 2 | 22 | yes |
| 104 | `009/characters/p3-003-the-queen-conceited-ruler-challenge.ts` | The Queen - Conceited Ruler | character | no-test | 1 | 1 | keyword+triggered | optional,sequence,discard,or,has-classification,return-from-discard | 0 | 2 | 22 | yes |
| 105 | `012/actions/063-super-relocation-program.ts` | Super Relocation Program | action | no-test | 1 | 0 | action | sequence,return-to-hand,conditional,and,if-you-do,returned-card-has-classification | 1 | 1 | 22 | no |
| 106 | `012/actions/231-the-family-scattered-enchanted.ts` | The Family Scattered | action | no-test | 1 | 0 | action | sequence,return-to-hand,put-on-bottom,put-on-top | 0 | 4 | 22 | yes |
| 107 | `012/characters/d23-009-woody-leader-of-the-toys.ts` | Woody - Leader of the Toys | character | no-test | 1 | 0 | triggered | scry,or,and,card-type,has-classification,has-name | 0 | 2 | 22 | yes |
| 108 | `005/characters/211-clarabelle-light-on-her-hooves-enchanted.ts` | Clarabelle - Light on Her Hooves | character | no-test | 1 | 1 | keyword+triggered | optional,draw,difference,cards-in-hand | 1 | 1 | 21 | yes |
| 109 | `005/characters/218-king-candy-sweet-abomination-enchanted.ts` | King Candy - Sweet Abomination | character | no-test | 1 | 1 | keyword+triggered | optional,sequence,draw,put-on-bottom | 0 | 3 | 21 | yes |
| 110 | `008/characters/210-kuzco-impulsive-llama-enchanted.ts` | Kuzco - Impulsive Llama | character | no-test | 1 | 1 | keyword+triggered | sequence,put-on-bottom,optional,draw | 0 | 3 | 21 | yes |
| 111 | `012/characters/227-luisa-madrigal-confident-climber-enchanted.ts` | Luisa Madrigal - Confident Climber | character | no-test | 1 | 1 | keyword+activated | sequence,move-damage,up-to,conditional,damage-comparison | 1 | 0 | 21 | yes |
| 112 | `012/characters/238-syndrome-out-for-revenge-enchanted.ts` | Syndrome - Out for Revenge | character | no-test | 1 | 1 | keyword+triggered | sequence,return-from-discard,has-classification,optional,play-card | 0 | 2 | 21 | yes |
| 113 | `012/characters/d23-015-mr-incredible-taking-out-the-trash.ts` | Mr. Incredible - Taking Out the Trash | character | no-test | 1 | 0 | triggered | optional,deal-damage,or,has-classification | 0 | 3 | 21 | yes |
| 114 | `013/actions/135-red-alert.ts` | Red Alert | action | no-test | 1 | 0 | action | sequence,banish,strength-comparison,conditional,has-character-with-classification,lose-lore | 1 | 1 | 21 | no |
| 115 | `013/characters/147-quackerjack-loony-toymaker.ts` | Quackerjack - Loony Toymaker | character | no-test | 1 | 0 | triggered | sequence,mill,optional,count,deal-damage,trigger-amount | 0 | 2 | 21 | no |
| 116 | `013/items/171-hanas-inkcaster.ts` | Hana's Inkcaster | item | no-test | 1 | 0 | activated | sequence,remove-damage,conditional,previous-target-has-card-under,gain-keyword | 1 | 1 | 21 | no |
| 117 | `005/characters/p2-005-chicha-dedicated-mother-challenge.ts` | Chicha - Dedicated Mother | character | no-test | 1 | 1 | keyword+triggered | conditional,turn-metric,optional,draw | 1 | 1 | 20 | yes |
| 118 | `007/characters/169-honey-lemon-chemistry-whiz.ts` | Honey Lemon - Chemistry Whiz | character | test-no-active | 1 | 0 | triggered | optional,remove-damage,up-to | 1 | 2 | 20 | no |
| 119 | `011/actions/240-lets-get-dangerous-enchanted.ts` | Let's Get Dangerous | action | no-test | 1 | 0 | action | sequence,shuffle-into-deck,scry,card-type | 0 | 2 | 20 | yes |
| 120 | `012/characters/226-frozone-super-cool-enchanted.ts` | Frozone - Super Cool | character | no-test | 1 | 1 | keyword+triggered | optional,exert | 1 | 2 | 20 | yes |
| 121 | `013/characters/210-meilin-lee-losing-control-epic.ts` | Meilin Lee - Losing Control | character | no-test | 1 | 0 | triggered | scry,or,and,card-type,has-classification,song | 0 | 2 | 20 | yes |
| 122 | `013/characters/p4-012-tigger-hunny-barbarian-promo.ts` | Tigger - Hunny Barbarian | character | no-test | 1 | 1 | keyword+triggered | optional,sequence,ready,has-classification,restriction | 0 | 2 | 20 | yes |
| 123 | `004/characters/211-diablo-devoted-herald-enchanted.ts` | Diablo - Devoted Herald | character | no-test | 1 | 2 | keyword+triggered | optional,draw | 1 | 1 | 19 | yes |
| 124 | `005/characters/characters.ts` | Dopey - Knight Apprentice | character | no-test | 1 | 0 | triggered | optional,deal-damage | 1 | 2 | 19 | yes |
| 125 | `006/actions/195-hot-potato.ts` | Hot Potato | action | test-no-active | 1 | 0 | action | choice,deal-damage,banish | 0 | 3 | 19 | no |
| 126 | `006/characters/206-tiana-restaurant-owner-enchanted.ts` | Tiana - Restaurant Owner | character | no-test | 1 | 0 | triggered | or,pay-cost,sequence,modify-stat | 1 | 1 | 19 | yes |
| 127 | `006/characters/cc1-003-jasmine-royal-seafarer-promo.ts` | Jasmine - Royal Seafarer | character | no-test | 1 | 0 | triggered | choice,exert,gain-keyword | 0 | 3 | 19 | yes |
| 128 | `008/characters/211-mother-gothel-knows-whats-best-enchanted.ts` | Mother Gothel - Knows What's Best | character | no-test | 1 | 0 | triggered | optional,sequence,deal-damage,gain-keyword,grant-ability | 0 | 2 | 19 | yes |
| 129 | `010/actions/207-the-horseman-strikes-epic.ts` | The Horseman Strikes! | action | no-test | 1 | 0 | action | sequence,draw,optional,banish,has-keyword | 0 | 2 | 19 | yes |
| 130 | `010/actions/p3-020-the-horseman-strikes-challenge.ts` | The Horseman Strikes! | action | no-test | 1 | 0 | action | sequence,draw,optional,banish,has-keyword | 0 | 2 | 19 | yes |
| 131 | `010/characters/229-webby-vanderquack-junior-prospector-enchanted.ts` | Webby Vanderquack - Junior Prospector | character | no-test | 1 | 2 | keyword+triggered | optional,put-into-inkwell | 1 | 1 | 19 | yes |
| 132 | `012/characters/233-the-leviathan-guardian-of-atlantis-enchanted.ts` | The Leviathan - Guardian of Atlantis | character | no-test | 1 | 0 | triggered | optional,banish | 1 | 2 | 19 | yes |
| 133 | `013/characters/177-aladdin-created-by-the-vine.ts` | Aladdin - Created by the Vine | character | no-test | 1 | 0 | triggered | optional,sequence,draw,discard | 1 | 1 | 19 | no |
| 134 | `013/locations/207-vine-entrance-ominous-passageway.ts` | Vine Entrance - Ominous Passageway | location | no-test | 1 | 0 | triggered | optional,deal-damage | 1 | 2 | 19 | no |
| 135 | `001/characters/p1-020-genie-powers-unleashed.ts` | Genie - Powers Unleashed | character | no-test | 1 | 2 | keyword+triggered | optional,play-card | 0 | 2 | 18 | yes |
| 136 | `006/characters/107-raya-kumandran-rider.ts` | Raya - Kumandran Rider | character | test-no-active | 1 | 0 | triggered | optional,sequence,ready,restriction | 0 | 2 | 18 | no |
| 137 | `006/characters/214-raya-kumandran-rider-enchanted.ts` | Raya - Kumandran Rider | character | no-test | 1 | 0 | triggered | optional,sequence,ready,restriction | 0 | 2 | 18 | no |
| 138 | `006/characters/c2-004-simba-pride-protector-challenge.ts` | Simba - Pride Protector | character | no-test | 1 | 1 | keyword+triggered | optional,ready | 1 | 1 | 18 | yes |
| 139 | `006/characters/c2-008-simba-pride-protector-challenge.ts` | Simba - Pride Protector | character | no-test | 1 | 1 | keyword+triggered | optional,ready | 1 | 1 | 18 | yes |
| 140 | `006/characters/p2-008-stitch-alien-buccaneer-promo.ts` | Stitch - Alien Buccaneer | character | no-test | 1 | 1 | keyword+triggered | optional,return-from-discard | 1 | 1 | 18 | yes |
| 141 | `009/characters/052-camilo-madrigal-prankster.ts` | Camilo Madrigal - Prankster | character | test-no-active | 1 | 0 | triggered | optional,choice,modify-stat,gain-keyword | 0 | 2 | 18 | yes |
| 142 | `010/characters/224-simba-king-in-the-making-enchanted.ts` | Simba - King in the Making | character | no-test | 1 | 1 | keyword+triggered | optional,scry,card-type | 0 | 2 | 18 | yes |
| 143 | `010/characters/p3-026-jasmine-soothing-princess-promo.ts` | Jasmine - Soothing Princess | character | no-test | 1 | 1 | keyword+triggered | conditional,has-card-under,remove-damage,up-to | 1 | 0 | 18 | yes |
| 144 | `012/characters/156-bruno-madrigal-seeing-the-future.ts` | Bruno Madrigal - Seeing the Future | character | no-test | 1 | 0 | triggered | optional,scry | 0 | 3 | 18 | no |
| 145 | `012/characters/213-merida-gifted-archer-epic.ts` | Merida - Gifted Archer | character | no-test | 1 | 1 | keyword+triggered | optional,deal-damage | 1 | 1 | 18 | yes |
| 146 | `012/characters/235-zipper-big-helper-enchanted.ts` | Zipper - Big Helper | character | no-test | 1 | 1 | keyword+triggered | optional,modify-stat,willpower-of | 0 | 2 | 18 | yes |
| 147 | `013/characters/097-mushu-stealthy-dragon.ts` | Mushu - Stealthy Dragon | character | no-test | 1 | 1 | keyword+triggered | optional,draw | 1 | 1 | 18 | no |
| 148 | `013/characters/d23-012-mushu-stealthy-dragon.ts` | Mushu - Stealthy Dragon | character | no-test | 1 | 1 | keyword+triggered | optional,draw | 1 | 1 | 18 | no |
| 149 | `001/characters/206-stitch-carefree-surfer-enchanted.ts` | Stitch - Carefree Surfer | character | no-test | 1 | 0 | triggered | optional,draw | 1 | 1 | 17 | yes |
| 150 | `001/characters/p1-012-goofy-musketeer-promo.ts` | Goofy - Musketeer | character | no-test | 1 | 1 | keyword+triggered | optional,remove-damage,up-to,has-classification | 0 | 1 | 17 | yes |

## Ranks 151-597 (summary)

447 files: 283 with non-keyword abilities (score 11-17), 25 keyword-only, 139 vanilla. 247 have an actively tested other printing. Status: 390 with no test file, 57 with a test file but no active test.

By set (all 597):

| set | untested files | with non-keyword abilities | no printing tested |
|---|---|---|---|
| 001 | 36 | 20 | 12 |
| 002 | 12 | 10 | 1 |
| 003 | 22 | 22 | 3 |
| 004 | 33 | 27 | 11 |
| 005 | 36 | 25 | 14 |
| 006 | 42 | 32 | 19 |
| 007 | 35 | 28 | 12 |
| 008 | 32 | 24 | 8 |
| 009 | 68 | 51 | 2 |
| 010 | 50 | 39 | 17 |
| 011 | 38 | 34 | 4 |
| 012 | 71 | 45 | 34 |
| 013 | 104 | 76 | 73 |
| 014 | 18 | 0 | 18 |

## Highest-risk batch: non-keyword abilities, no active test in any printing (97)

In ranking order (rank in the full list in brackets):

- [7] `012/characters/024-julieta-madrigal-caring-baker.ts` Julieta Madrigal - Caring Baker (no-test, score 34)
- [14] `013/items/107-vine-pod.ts` Vine Pod (no-test, score 32)
- [25] `010/characters/180-hudson-determined-reader.ts` Hudson - Determined Reader (test-no-active, score 30)
- [38] `013/items/205-the-weedwhacker.ts` The Weedwhacker (no-test, score 29)
- [46] `011/characters/187-angela-night-warrior.ts` Angela - Night Warrior (no-test, score 28)
- [51] `013/characters/163-henry-j-waternoose-iii-chief-executive-officer.ts` Henry J. Waternoose III - Chief Executive Officer (no-test, score 28)
- [52] `013/characters/194-scar-created-by-the-vine.ts` Scar - Created by the Vine (no-test, score 28)
- [53] `013/characters/220-henry-j-waternoose-iii-chief-executive-officer-epic.ts` Henry J. Waternoose III - Chief Executive Officer (no-test, score 28)
- [55] `013/characters/243-scar-created-by-the-vine-enchanted.ts` Scar - Created by the Vine (no-test, score 28)
- [74] `010/characters/119-goliath-guardian-of-castle-wyvern.ts` Goliath - Guardian of Castle Wyvern (no-test, score 25)
- [75] `010/characters/185-chief-bogo-calling-the-shots.ts` Chief Bogo - Calling the Shots (test-no-active, score 25)
- [87] `013/locations/175-hundred-acre-wood-hunny-campsite.ts` Hundred Acre Wood - Hunny Campsite (no-test, score 24)
- [88] `013/locations/222-hundred-acre-wood-hunny-campsite-epic.ts` Hundred Acre Wood - Hunny Campsite (no-test, score 24)
- [94] `003/characters/145-huey-savvy-nephew.ts` Huey - Savvy Nephew (no-test, score 22)
- [101] `009/characters/138-huey-savvy-nephew.ts` Huey - Savvy Nephew (no-test, score 22)
- [105] `012/actions/063-super-relocation-program.ts` Super Relocation Program (no-test, score 22)
- [114] `013/actions/135-red-alert.ts` Red Alert (no-test, score 21)
- [115] `013/characters/147-quackerjack-loony-toymaker.ts` Quackerjack - Loony Toymaker (no-test, score 21)
- [116] `013/items/171-hanas-inkcaster.ts` Hana's Inkcaster (no-test, score 21)
- [118] `007/characters/169-honey-lemon-chemistry-whiz.ts` Honey Lemon - Chemistry Whiz (test-no-active, score 20)
- [125] `006/actions/195-hot-potato.ts` Hot Potato (test-no-active, score 19)
- [133] `013/characters/177-aladdin-created-by-the-vine.ts` Aladdin - Created by the Vine (no-test, score 19)
- [134] `013/locations/207-vine-entrance-ominous-passageway.ts` Vine Entrance - Ominous Passageway (no-test, score 19)
- [136] `006/characters/107-raya-kumandran-rider.ts` Raya - Kumandran Rider (test-no-active, score 18)
- [137] `006/characters/214-raya-kumandran-rider-enchanted.ts` Raya - Kumandran Rider (no-test, score 18)
- [144] `012/characters/156-bruno-madrigal-seeing-the-future.ts` Bruno Madrigal - Seeing the Future (no-test, score 18)
- [147] `013/characters/097-mushu-stealthy-dragon.ts` Mushu - Stealthy Dragon (no-test, score 18)
- [148] `013/characters/d23-012-mushu-stealthy-dragon.ts` Mushu - Stealthy Dragon (no-test, score 18)
- [176] `012/characters/052-mickey-mouse-experienced-traveler.ts` Mickey Mouse - Experienced Traveler (no-test, score 17)
- [177] `012/characters/142-mirabel-madrigal-resourceful-daughter.ts` Mirabel Madrigal - Resourceful Daughter (no-test, score 17)
- [180] `013/characters/085-aladdin-doing-his-part.ts` Aladdin - Doing His Part (no-test, score 17)
- [183] `013/items/172-laugh-canister.ts` Laugh Canister (no-test, score 17)
- [184] `001/characters/109-elsa-ice-surfer.ts` Elsa - Ice Surfer (no-test, score 16)
- [192] `004/characters/193-raya-unstoppable-force.ts` Raya - Unstoppable Force (test-no-active, score 16)
- [195] `006/characters/193-jafar-power-hungry-vizier.ts` Jafar - Power-Hungry Vizier (test-no-active, score 16)
- [214] `013/characters/164-eeyore-hunny-scholar.ts` Eeyore - Hunny Scholar (no-test, score 16)
- [217] `013/items/070-broken-pod.ts` Broken Pod (no-test, score 16)
- [225] `005/characters/040-bruni-fire-salamander.ts` Bruni - Fire Salamander (test-no-active, score 15)
- [226] `005/characters/048-elsa-the-fifth-spirit.ts` Elsa - The Fifth Spirit (test-no-active, score 15)
- [229] `005/characters/p3-006-elsa-the-fifth-spirit-promo.ts` Elsa - The Fifth Spirit (no-test, score 15)
- [230] `006/actions/131-energy-blast.ts` Energy Blast (test-no-active, score 15)
- [231] `006/actions/164-helping-hand.ts` Helping Hand (test-no-active, score 15)
- [235] `007/characters/183-helga-sinclair-tough-as-nails.ts` Helga Sinclair - Tough as Nails (test-no-active, score 15)
- [248] `010/characters/114-bronx-ferocious-beast.ts` Bronx - Ferocious Beast (test-no-active, score 15)
- [249] `010/characters/120-brooklyn-second-in-command.ts` Brooklyn - Second in Command (test-no-active, score 15)
- [250] `010/characters/183-lexington-small-in-stature.ts` Lexington - Small in Stature (test-no-active, score 15)
- [261] `012/actions/129-inner-strength.ts` Inner Strength (no-test, score 15)
- [263] `013/actions/064-youve-got-some-punch.ts` You've Got Some Punch (no-test, score 15)
- [264] `013/actions/138-its-gonna-be-great.ts` It's Gonna Be Great! (no-test, score 15)
- [265] `013/actions/202-attack-of-the-vine.ts` Attack of the Vine! (no-test, score 15)
- [266] `013/characters/042-lumpy-hunny-druid.ts` Lumpy - Hunny Druid (no-test, score 15)
- [267] `013/characters/151-alpha-pack-leader.ts` Alpha - Pack Leader (no-test, score 15)
- [268] `013/characters/191-kronk-meat-hut-cook.ts` Kronk - Meat Hut Cook (no-test, score 15)
- [270] `013/characters/223-kronk-meat-hut-cook-epic.ts` Kronk - Meat Hut Cook (no-test, score 15)
- [279] `004/characters/147-iduna-caring-mother.ts` Iduna - Caring Mother (test-no-active, score 14)
- [280] `004/characters/181-lefou-opportunistic-flunky.ts` LeFou - Opportunistic Flunky (test-no-active, score 14)
- [284] `005/characters/191-happy-lively-knight.ts` Happy - Lively Knight (test-no-active, score 14)
- [291] `006/characters/049-diablo-obedient-raven.ts` Diablo - Obedient Raven (test-no-active, score 14)
- [297] `007/characters/015-cinderella-the-right-one.ts` Cinderella - The Right One (test-no-active, score 14)
- [298] `007/characters/051-jafar-newly-crowned.ts` Jafar - Newly Crowned (test-no-active, score 14)
- [299] `007/characters/060-bucky-nutty-rascal.ts` Bucky - Nutty Rascal (test-no-active, score 14)
- [300] `007/characters/210-jafar-newly-crowned-enchanted.ts` Jafar - Newly Crowned (no-test, score 14)
- [318] `010/characters/152-ichabod-crane-scared-out-of-his-mind.ts` Ichabod Crane - Scared Out of His Mind (test-no-active, score 14)
- [326] `012/characters/075-the-queen-evil-ruler.ts` The Queen - Evil Ruler (no-test, score 14)
- [327] `012/characters/108-milo-thatch-courageous-explorer.ts` Milo Thatch - Courageous Explorer (no-test, score 14)
- [333] `012/items/099-the-claw.ts` The Claw (no-test, score 14)
- [334] `013/actions/069-narrow-escape.ts` Narrow Escape (no-test, score 14)
- [335] `013/actions/134-red-moon-ritual.ts` Red Moon Ritual (no-test, score 14)
- [336] `013/characters/112-the-bear-territorial-animal.ts` The Bear - Territorial Animal (no-test, score 14)
- [337] `013/characters/120-grandma-wu-fierce-red-panda.ts` Grandma Wu - Fierce Red Panda (no-test, score 14)
- [338] `013/characters/144-dug-good-boy.ts` Dug - Good Boy (no-test, score 14)
- [339] `013/characters/149-ellie-fredricksen-adventure-partner.ts` Ellie Fredricksen - Adventure Partner (no-test, score 14)
- [340] `013/characters/152-sulley-strategic-scarer.ts` Sulley - Strategic Scarer (no-test, score 14)
- [341] `013/characters/185-owl-hunny-ranger.ts` Owl - Hunny Ranger (no-test, score 14)
- [357] `004/characters/112-li-shang-valorous-general.ts` Li Shang - Valorous General (test-no-active, score 13)
- [361] `006/actions/128-thievery.ts` Thievery (test-no-active, score 13)
- [373] `012/characters/179-mrs-incredible-helen-parr.ts` Mrs. Incredible - Helen Parr (no-test, score 13)
- [375] `013/actions/066-petrify.ts` Petrify (no-test, score 13)
- [376] `013/actions/168-weve-got-a-lot-to-do.ts` We've Got a Lot to Do! (no-test, score 13)
- [377] `013/actions/198-cower-before-me.ts` Cower Before Me! (no-test, score 13)
- [379] `013/characters/081-tod-clever-fox.ts` Tod - Clever Fox (no-test, score 13)
- [385] `006/characters/003-winnie-the-pooh-hunny-pirate.ts` Winnie the Pooh - Hunny Pirate (no-test, score 12)
- [398] `013/actions/101-to-wither-a-flower.ts` To Wither a Flower (no-test, score 12)
- [399] `013/characters/053-grandma-wu-wise-grandmother.ts` Grandma Wu - Wise Grandmother (no-test, score 12)
- [400] `013/characters/086-madam-mim-hummingbird.ts` Madam Mim - Hummingbird (no-test, score 12)
- [401] `013/characters/159-robin-hood-created-by-the-vine.ts` Robin Hood - Created by the Vine (no-test, score 12)
- [404] `013/locations/141-beasts-castle-overrun-by-the-vine.ts` Beast's Castle - Overrun by the Vine (no-test, score 12)
- [405] `001/characters/190-simba-rightful-heir.ts` Simba - Rightful Heir (test-no-active, score 11)
- [408] `003/characters/075-helga-sinclair-vengeful-partner.ts` Helga Sinclair - Vengeful Partner (test-no-active, score 11)
- [409] `003/characters/107-heihei-accidental-explorer.ts` HeiHei - Accidental Explorer (test-no-active, score 11)
- [412] `004/characters/121-raya-fierce-protector.ts` Raya - Fierce Protector (test-no-active, score 11)
- [413] `004/characters/177-chi-fu-imperial-advisor.ts` Chi-Fu - Imperial Advisor (test-no-active, score 11)
- [424] `010/characters/127-brom-bones-burly-bully.ts` Brom Bones - Burly Bully (test-no-active, score 11)
- [426] `013/actions/199-well-save-our-village.ts` We'll Save Our Village (no-test, score 11)
- [427] `013/characters/043-abu-wise-sultan.ts` Abu - Wise Sultan (no-test, score 11)
- [428] `013/characters/110-yzma-choosy-customer.ts` Yzma - Choosy Customer (no-test, score 11)
- [433] `013/items/105-potato.ts` Potato (no-test, score 11)

## Notes for step 3

- Reprint files: the set folders already use parity helpers (`runEnchantedParityCharacterTest`) for many enchanted printings; one parity call per remaining reprint is cheaper than a behaviour test, since the base card is tested. Start behaviour tests with the 97 above.
- The 62 legacy commented-out test files carry the old Lorcanito scenarios; porting them with the lorcana-test-generation skill reuses their cases.
