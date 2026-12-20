# Multiplayer corrected cards and their 3+ player tests (CHORE-148 step 2)

Base: ink/app b4f940860 (FEAT-147 round 3 merged). Corrected card = a card file modified by a merged multiplayer commit. Test match = the test file imports the card's export or names its file. Reprints (enchanted/epic/iconic/d23) with no direct test have abilities identical to the tested base print (text compare of `abilities`, ids stripped).

Missing before this step: Jasper - Common Crook, HeiHei - Not-So-Tricky Chicken (both from BUG-196). Added on `fix/lorcana-multiplayer-coverage` 265e10195 (from b4f940860).

## FEAT-145 (each opponent) — d8d2be712

| Card | File (lorcana-cards/src/cards) | 3+ player test |
|---|---|---|
| Falling Down the Rabbit Hole | `002/actions/162-falling-down-the-rabbit-hole.ts` | each-opponent-three-player.test.ts |
| Donald Duck - Perfect Gentleman | `002/characters/077-donald-duck-perfect-gentleman.ts` | each-opponent-three-player.test.ts |
| Lucifer - Cunning Cat | `002/characters/085-lucifer-cunning-cat.ts` | each-opponent-three-player.test.ts |
| Sign the Scroll | `004/actions/030-sign-the-scroll.ts` | each-opponent-three-player.test.ts |
| Ursula’s Plan | `004/actions/063-ursulas-plan.ts` | each-opponent-three-player.test.ts |
| Ursula’s Trickery | `004/actions/096-ursulas-trickery.ts` | each-opponent-three-player.test.ts |
| Be King Undisputed | `004/actions/129-be-king-undisputed.ts` | each-opponent-three-player.test.ts |
| Triton's Decree | `004/actions/199-tritons-decree.ts` | each-opponent-three-player.test.ts |
| Gunther - Interior Designer | `004/characters/072-gunther-interior-designer.ts` | each-opponent-three-player.test.ts |
| The Fates - Only One Eye | `004/characters/089-the-fates-only-one-eye.ts` | each-opponent-three-player.test.ts |
| Daisy Duck - Donald's Date | `005/characters/016-daisy-duck-donalds-date.ts` | each-opponent-three-player.test.ts |
| Anna - Eager Acolyte | `005/characters/056-anna-eager-acolyte.ts` | each-opponent-three-player.test.ts |
| Anna - Diplomatic Queen | `005/characters/085-anna-diplomatic-queen.ts` | each-opponent-three-player.test.ts |
| Amethyst Chromicon | `005/items/066-amethyst-chromicon.ts` | each-opponent-three-player.test.ts |
| Unfortunate Situation | `006/actions/199-unfortunate-situation.ts` | each-opponent-three-player.test.ts |
| The Return of Hercules | `007/actions/118-the-return-of-hercules.ts` | each-opponent-three-player.test.ts |
| The Return of Hercules | `007/actions/215-the-return-of-hercules-enchanted.ts` | each-opponent-three-player.test.ts |
| Chernabog - Creature of the Night | `007/characters/050-chernabog-creature-of-the-night.ts` | each-opponent-three-player.test.ts |
| Kuzco - Panicked Llama | `007/characters/071-kuzco-panicked-llama.ts` | each-opponent-three-player.test.ts |
| Kuzco - Impulsive Llama | `008/characters/067-kuzco-impulsive-llama.ts` | each-opponent-three-player.test.ts |
| Stitch - Experiment 626 | `008/characters/166-stitch-experiment-626.ts` | each-opponent-three-player.test.ts |
| Kuzco - Impulsive Llama | `008/characters/210-kuzco-impulsive-llama-enchanted.ts` | each-opponent-three-player.test.ts |
| Stitch - Experiment 626 | `008/characters/220-stitch-experiment-626-enchanted.ts` | each-opponent-three-player.test.ts |
| Be King Undisputed | `009/actions/133-be-king-undisputed.ts` | each-opponent-three-player.test.ts |
| Be King Undisputed | `009/actions/216-be-king-undisputed-epic.ts` | each-opponent-three-player.test.ts |
| Donald Duck - Perfect Gentleman | `009/characters/085-donald-duck-perfect-gentleman.ts` | each-opponent-three-player.test.ts |
| Swooping Strike | `010/actions/063-swooping-strike.ts` | each-opponent-three-player.test.ts |
| Gwythaint - Savage Hunter | `010/characters/037-gwythaint-savage-hunter.ts` | each-opponent-three-player.test.ts |
| Demona - Scourge of the Wyvern Clan | `010/characters/055-demona-scourge-of-the-wyvern-clan.ts` | each-opponent-three-player.test.ts |
| Demona - Scourge of the Wyvern Clan | `010/characters/227-demona-scourge-of-the-wyvern-clan-enchanted.ts` | each-opponent-three-player.test.ts |
| Let's Get Dangerous | `011/actions/198-lets-get-dangerous.ts` | each-opponent-three-player.test.ts |
| Let's Get Dangerous | `011/actions/240-lets-get-dangerous-enchanted.ts` | each-opponent-three-player.test.ts |
| Dinky - Has the Brains | `011/characters/078-dinky-has-the-brains.ts` | each-opponent-three-player.test.ts |
| Kida - Crystal Scion | `012/characters/160-kida-crystal-scion.ts` | each-opponent-three-player.test.ts |
| Kida - Crystal Scion | `012/characters/236-kida-crystal-scion-enchanted.ts` | each-opponent-three-player.test.ts |
| Mike Wazowski - Heroic Climber | `013/characters/018-mike-wazowski-heroic-climber.ts` | each-opponent-three-player.test.ts |
| Mike Wazowski - Heroic Climber | `013/characters/226-mike-wazowski-heroic-climber-enchanted.ts` | each-opponent-three-player.test.ts |

## FEAT-147 r1 (opponent conditions) — 5081c4e2d

| Card | File (lorcana-cards/src/cards) | 3+ player test |
|---|---|---|
| Robin Hood - Unrivaled Archer | `001/characters/157-robin-hood-unrivaled-archer.ts` | 157-robin-hood-unrivaled-archer-three-player.test.ts |
| Belle - Bookworm | `002/characters/071-belle-bookworm.ts` | 071-belle-bookworm-three-player.test.ts |
| Gaston - Scheming Suitor | `002/characters/083-gaston-scheming-suitor.ts` | 083-gaston-scheming-suitor-three-player.test.ts |
| HeiHei - Bumbling Rooster | `004/characters/075-heihei-bumbling-rooster.ts` | 075-heihei-bumbling-rooster-three-player.test.ts |
| Ariel - Treasure Collector | `004/characters/139-ariel-treasure-collector.ts` | 139-ariel-treasure-collector-three-player.test.ts |
| Clarabelle - Contented Wallflower | `005/characters/090-clarabelle-contented-wallflower.ts` | 090-clarabelle-contented-wallflower-three-player.test.ts |
| Donald Duck - Pie Slinger | `005/characters/107-donald-duck-pie-slinger.ts` | 107-donald-duck-pie-slinger-three-player.test.ts |
| Donald Duck - Pie Slinger | `005/characters/214-donald-duck-pie-slinger-enchanted.ts` | covered via base print (abilities identical, checked) |
| Yzma - Transformed Kitten | `007/characters/059-yzma-transformed-kitten.ts` | 059-yzma-transformed-kitten-three-player.test.ts |
| Pacha - Trekmate | `007/characters/102-pacha-trekmate.ts` | 102-pacha-trekmate-three-player.test.ts |
| Gadget Hackwrench - Quirky Scientist | `008/characters/099-gadget-hackwrench-quirky-scientist.ts` | 099-gadget-hackwrench-quirky-scientist-three-player.test.ts |
| Heihei - Bumbling Rooster | `009/characters/086-heihei-bumbling-rooster.ts` | 075-heihei-bumbling-rooster-three-player.test.ts |
| Robin Hood - Unrivaled Archer | `009/characters/162-robin-hood-unrivaled-archer.ts` | 157-robin-hood-unrivaled-archer-three-player.test.ts |
| Webby Vanderquack - Junior Prospector | `010/characters/093-webby-vanderquack-junior-prospector.ts` | 093-webby-vanderquack-junior-prospector-three-player.test.ts |
| Hans - Brazen Manipulator | `010/characters/117-hans-brazen-manipulator.ts` | 117-hans-brazen-manipulator-three-player.test.ts |
| Webby Vanderquack - Junior Prospector | `010/characters/229-webby-vanderquack-junior-prospector-enchanted.ts` | covered via base print (abilities identical, checked) |
| Scrooge McDuck - Ebenezer Scrooge | `011/characters/124-scrooge-mcduck-ebenezer-scrooge.ts` | 124-scrooge-mcduck-ebenezer-scrooge-three-player.test.ts |
| When You Need Help, Just Call | `012/actions/032-when-you-need-help-just-call.ts` | 032-when-you-need-help-just-call-three-player.test.ts |
| The Queen - Devious Disguise | `012/characters/090-the-queen-devious-disguise.ts` | 090-the-queen-devious-disguise-three-player.test.ts |
| Scout Ahead | `013/actions/104-scout-ahead.ts` | 104-scout-ahead-three-player.test.ts |
| Mushu - Stealthy Dragon | `013/characters/097-mushu-stealthy-dragon.ts` | 097-mushu-stealthy-dragon-three-player.test.ts |
| Henry J. Waternoose III - Chief Executive Officer | `013/characters/163-henry-j-waternoose-iii-chief-executive-officer.ts` | 163-henry-j-waternoose-iii-chief-executive-officer-three-player.test.ts |
| Henry J. Waternoose III - Chief Executive Officer | `013/characters/220-henry-j-waternoose-iii-chief-executive-officer-epic.ts` | covered via base print (abilities identical, checked) |
| Mushu - Stealthy Dragon | `013/characters/d23-012-mushu-stealthy-dragon.ts` | covered via base print (abilities identical, checked) |

## FEAT-146 (chosen opponent) — 6ca21b87f

| Card | File (lorcana-cards/src/cards) | 3+ player test |
|---|---|---|
| The Bare Necessities | `003/actions/028-the-bare-necessities.ts` | chosen-opponent-three-player.test.ts |
| It Calls Me | `003/actions/061-it-calls-me.ts` | chosen-opponent-three-player.test.ts |
| Ursula - Deceiver | `003/characters/090-ursula-deceiver.ts` | chosen-opponent-three-player.test.ts |
| Ursula - Deceiver | `003/characters/d23-003-ursula-deceiver.ts` | chosen-opponent-three-player.test.ts |
| Ursula - Eric's Bride | `004/characters/024-ursula-erics-bride.ts` | chosen-opponent-three-player.test.ts |
| Remember Who You Are | `005/actions/097-remember-who-you-are.ts` | chosen-opponent-three-player.test.ts |
| Clarabelle - Light on Her Hooves | `005/characters/084-clarabelle-light-on-her-hooves.ts` | chosen-opponent-three-player.test.ts |
| Clarabelle - Light on Her Hooves | `005/characters/211-clarabelle-light-on-her-hooves-enchanted.ts` | chosen-opponent-three-player.test.ts |
| Thievery | `006/actions/128-thievery.ts` | chosen-opponent-three-player.test.ts |
| Basil - Disguised Detective | `006/characters/091-basil-disguised-detective.ts` | chosen-opponent-three-player.test.ts |
| Basil - Disguised Detective | `006/characters/212-basil-disguised-detective-enchanted.ts` | chosen-opponent-three-player.test.ts |
| The Queen - Jealous Beauty | `007/characters/074-the-queen-jealous-beauty.ts` | chosen-opponent-three-player.test.ts |
| Dolores Madrigal - Within Earshot | `007/characters/078-dolores-madrigal-within-earshot.ts` | chosen-opponent-three-player.test.ts |
| Daisy Duck - Multitalented Pirate | `007/characters/108-daisy-duck-multitalented-pirate.ts` | chosen-opponent-three-player.test.ts |
| Stabbington Brother - With a Patch | `007/characters/128-stabbington-brother-with-a-patch.ts` | chosen-opponent-three-player.test.ts |
| Undermine | `008/actions/117-undermine.ts` | chosen-opponent-three-player.test.ts |
| Beyond the Horizon | `008/actions/202-beyond-the-horizon.ts` | chosen-opponent-three-player.test.ts |
| Ludwig Von Drake - All-Around Expert | `008/characters/007-ludwig-von-drake-all-around-expert.ts` | chosen-opponent-three-player.test.ts |
| Basil - Undercover Detective | `008/characters/086-basil-undercover-detective.ts` | chosen-opponent-three-player.test.ts |
| Chip - Quick Thinker | `008/characters/097-chip-quick-thinker.ts` | chosen-opponent-three-player.test.ts |
| LeFou - Cake Thief | `008/characters/138-lefou-cake-thief.ts` | chosen-opponent-three-player.test.ts |
| Ursula - Deceiver | `009/characters/090-ursula-deceiver.ts` | chosen-opponent-three-player.test.ts |
| Mowgli - Man Cub | `010/characters/019-mowgli-man-cub.ts` | chosen-opponent-three-player.test.ts |
| Goldie O'Gilt - Cunning Prospector | `010/characters/087-goldie-ogilt-cunning-prospector.ts` | chosen-opponent-three-player.test.ts |
| Do You Want to Build A Snowman? | `011/actions/061-do-you-want-to-build-a-snowman.ts` | chosen-opponent-three-player.test.ts |
| Timon - Snowball Swiper | `011/characters/016-timon-snowball-swiper.ts` | chosen-opponent-three-player.test.ts |
| Timon - Snowball Swiper | `011/characters/p3-032-timon-snowball-swiper-challenge.ts` | chosen-opponent-three-player.test.ts |
| The Family Scattered | `012/actions/097-the-family-scattered.ts` | chosen-opponent-three-player.test.ts |
| The Family Scattered | `012/actions/231-the-family-scattered-enchanted.ts` | chosen-opponent-three-player.test.ts |
| Dolores Madrigal - Hears Everything | `012/characters/009-dolores-madrigal-hears-everything.ts` | chosen-opponent-three-player.test.ts |
| Lenny - Toy Binoculars | `012/characters/079-lenny-toy-binoculars.ts` | chosen-opponent-three-player.test.ts |
| Joshua Sweet - Field Surgeon | `012/characters/088-joshua-sweet-field-surgeon.ts` | chosen-opponent-three-player.test.ts |
| Lenny - Toy Binoculars | `012/characters/p3-049-lenny-toy-binoculars-challenge.ts` | chosen-opponent-three-player.test.ts |
| If I Didn't Have You | `013/actions/032-if-i-didnt-have-you.ts` | chosen-opponent-three-player.test.ts |
| Red Alert | `013/actions/135-red-alert.ts` | chosen-opponent-three-player.test.ts |
| If I Didn't Have You | `013/actions/p4-014-if-i-didnt-have-you-challenge.ts` | chosen-opponent-three-player.test.ts |
| Woody & Buzz Lightyear - Best Buddies | `013/characters/028-woody-buzz-lightyear-best-buddies.ts` | chosen-opponent-three-player.test.ts |
| Dr. Bushroot - Evil Botanist | `013/characters/092-dr-bushroot-evil-botanist.ts` | chosen-opponent-three-player.test.ts |
| Woody & Buzz Lightyear - Best Buddies | `013/characters/228-woody-buzz-lightyear-best-buddies-enchanted.ts` | chosen-opponent-three-player.test.ts |
| Laugh Canister | `013/items/172-laugh-canister.ts` | chosen-opponent-three-player.test.ts |
| Shed Your Weary Load | `014/actions/027-shed-your-weary-load.ts` | chosen-opponent-three-player.test.ts |
| Elisa Maza - Hardworking Detective | `014/characters/016-elisa-maza-hardworking-detective.ts` | chosen-opponent-three-player.test.ts |
| Madam Mim - Nosy Neighbor | `014/characters/146-madam-mim-nosy-neighbor.ts` | chosen-opponent-three-player.test.ts |

## FEAT-147 r2 — 7c3134106

| Card | File (lorcana-cards/src/cards) | 3+ player test |
|---|---|---|
| Prince John's Mirror | `005/items/098-prince-johns-mirror.ts` | 098-prince-johns-mirror-three-player.test.ts |
| Goliath - Clan Leader | `010/characters/173-goliath-clan-leader.ts` | 173-goliath-clan-leader-three-player.test.ts |
| Goliath - Clan Leader | `010/characters/238-goliath-clan-leader-enchanted.ts` | covered via base print (abilities identical, checked) |

## BUG-196 (their next turn) — 1c1e805df

| Card | File (lorcana-cards/src/cards) | 3+ player test |
|---|---|---|
| Jasper - Common Crook | `001/characters/081-jasper-common-crook.ts` | 081-jasper-common-crook-three-player.test.ts (new, 265e10195) |
| Heffalumps and Woozles | `006/actions/095-heffalumps-and-woozles.ts` | 095-heffalumps-and-woozles-four-player.test.ts |
| Heihei - Not-So-Tricky Chicken | `006/characters/146-heihei-not-so-tricky-chicken.ts` | 146-heihei-not-so-tricky-chicken-three-player.test.ts (new, 265e10195) |

## FEAT-147 r3 ("that player") — 9d05bb4d9

| Card | File (lorcana-cards/src/cards) | 3+ player test |
|---|---|---|
| Tiana - Restaurant Owner | `006/characters/016-tiana-restaurant-owner.ts` | 016-tiana-restaurant-owner-three-player.test.ts |
| Tiana - Restaurant Owner | `006/characters/206-tiana-restaurant-owner-enchanted.ts` | covered via base print (abilities identical, checked) |
| Flynn Rider - Breaking and Entering | `008/characters/102-flynn-rider-breaking-and-entering.ts` | 102-flynn-rider-breaking-and-entering-three-player.test.ts |
| Sudden Scare | `010/actions/164-sudden-scare.ts` | 164-sudden-scare-three-player.test.ts |
| Sudden Scare | `010/actions/219-sudden-scare-epic.ts` | covered via base print (abilities identical, checked) |
| Hades - Looking for a Deal | `010/characters/056-hades-looking-for-a-deal.ts` | 056-hades-looking-for-a-deal-three-player.test.ts |
| Fairy Godmother - Magical Benefactor | `010/characters/192-fairy-godmother-magical-benefactor.ts` | 192-fairy-godmother-magical-benefactor-three-player.test.ts |
| Hades - Looking for a Deal | `010/characters/242-hades-looking-for-a-deal-iconic.ts` | covered via base print (abilities identical, checked) |
| Chernabog - Unnatural Force | `011/characters/077-chernabog-unnatural-force.ts` | 077-chernabog-unnatural-force-three-player.test.ts |
| Source of the Vine | `013/items/072-source-of-the-vine.ts` | 072-source-of-the-vine-three-player.test.ts |

## Engine-level multiplayer tests (no card file corrected)

| Item | Commit | Test |
|---|---|---|
| BUG-131 each-opponent discard | 01bd4fb8e | `lorcana-engine/src/testing/discard-each-opponent-three-player.test.ts` |
| BUG-162 opponents player restrictions (Toulouse - Rough and Tumble) | 625bfd6e2 | `lorcana-cards/src/cards/014/characters/182-toulouse-rough-and-tumble-three-player.test.ts` |
| FEAT-144 player removal (CR 9.2.3, 1.8.1.3, 2.3.3.4) | 252125bd3 | `lorcana-engine/src/testing/player-removal.test.ts` |
| FEAT-147 their next turn | 99588c7ab | `lorcana-engine/src/testing/their-next-turn-four-player.test.ts` |
| FEAT-147 r2 Peter Pan - Never Land Prankster, Mickey Mouse - Snowboard Ace (test only) | 7c3134106 | `085-peter-pan-never-land-prankster-three-player.test.ts`, `091-mickey-mouse-snowboard-ace-three-player.test.ts` |
| BUG-196 for-each-opponent windows; Heffalumps and Woozles; Eeyore - In the Way (test only) | 1c1e805df, b4f940860 | `lorcana-engine/src/testing/for-each-opponent-windows-four-player.test.ts`, `095-heffalumps-and-woozles-four-player.test.ts`, `045-eeyore-in-the-way-four-player.test.ts` |
