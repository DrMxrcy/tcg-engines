# CHORE-125: engine card names and text vs Lorcast and LorcanaJSON (2026-12-19)

Audit only. No engine card file changed. Third-party data was used as a reference and was not copied into the engine.

## Conclusion

- **Engine checked:** `lorcana-cards` on `ink/app` tip `711c54225` (box worktree `~/wt-125stk`): **3,375 definitions** (sets 001-014, 1 set-015 card, and promo groups P1-P4, D23, C1-C3, CC1, PD1).
- **Matching:** 3,372 rows matched Lorcast and 3,374 matched LorcanaJSON (LJ). Rows match by set and collector number, or by promo group and number for promos, with a fallback on normalized full name.
- **Every mismatch is triaged.** The corrections list holds 250 entries, and the script reports **0 untriaged and 0 stale**.
- **Rules-relevant engine mismatches:** 6 definite rows in 2 groups (Maximus Rush; Alert on 5 cards), plus 3 rows on 2 cards that need a rules check (Scar, Kanga). Candidate BUG items are listed at the end.
- **Engine text-only errors:** 8 rows (user-visible card text). In every case the effect definition already matches the official text.
- **Missing cards:** none for sets 1-14 and promos. Every source printing that has no engine row belongs to a card the engine already defines under another printing. Illumineer's Quest (Q1-Q3, PvE) is out of scope.
- Stats (cost, inkable, ink, strength, willpower, lore, move cost, card type, song flag) have **0 engine-wrong mismatches**. Every stat difference is a Lorcast data error or gap, and in each case LJ agrees with the engine.

## Method and repeatability

- **Script location:** a scratch script, not committed. It lives on fivem at `~/c125/`, with a copy in the Mac scratchpad. Re-running it is offline: it reads only cached JSON, so tests never need the network.
  - `c125-dump.ts` is run with bun from `packages/lorcana/lorcana-cards`. It imports `src/cards/catalog-data` and writes `engine.json` with the fields below. It deletes itself afterwards, so the worktree stays clean.
  - `c125-fetch.ts` caches `api.lorcast.com/v0/sets`, then `/v0/sets/<id>/cards` for each of the 27 sets, and `lorcanajson.org/files/current/en/allCards.json`. Files go to `~/c125cache/`. It sends a generic User-Agent `card-audit-script/1.0` and waits 150 ms between requests. Each file is fetched once and served from the cache afterwards.
  - `diff.py ENGINE_JSON CACHE_DIR OUT_JSON` writes per-row results, the source printings missing from the engine, and a corrections status. It reads `corrections.json` from its own directory.
- **Fields compared:** name, version, cost, inkable, ink(s), card type, song flag, strength, willpower, lore, move cost, classifications, keywords, and card text.
  - Keywords are compared with values against LJ. Shift is compared by ink value only; Shift paid with discards or ink drops is compared by name. Against Lorcast, only keyword names are compared.
  - Card text is the engine's `text`, flattened from `title` + `description`.
- **Text normalization:**
  - LJ glyphs map to `{S} {L} {W} {I} {E}`; quotes, dashes and whitespace are unified.
  - *eq* means equal after light normalization. *cosmetic* means equal once reminder text in parentheses, case and punctuation are dropped.
  - Anything else is a text diff, tagged `numbers`, `symbols`, `engine-empty` or `wording`, or `superseded-official-wording` when the engine matches an entry in LJ `historicData`, which records official pre-update wording.
- **Corrections list (`corrections.json`, 250 entries):** each entry holds printing, field, source, triage, note, sourceValue and engineValue.
  - A diff that matches an entry is reported as `triaged:<kind>`.
  - An entry is **stale** when the source value changed (the source was fixed) or the engine value changed (the engine was fixed). Stale entries go back to re-triage.
  - Stale check verified: with one sourceValue corrupted, the run printed `stale 1` and `[('set1-142', 'source changed')]`.
- **Current run:** `rows 3375 missing 336 corrections 250 stale 0`.
- **Not filed here:** the plan wants the script and the corrections list under `.roadmap/notes/`. This dispatch allowed one `.roadmap` file, so they stay on the box (`fivem:~/c125/{diff.py,corrections.json,c125-dump.ts,c125-fetch.ts}`) for the parent to commit if wanted.

## Counts per mismatch kind

These count printings (rows) with at least one mismatch of the kind, against either source.

| Kind | Rows | Meaning |
|---|---|---|
| name: casing/punctuation only | 47 | curly vs straight apostrophe, HeiHei/Heihei, Von/von, "Strike A Good Match", RAHR!/Rahr!, "Has Set My Heaaaaaaart . . ." |
| name: other | 0 | (Lorcast spells set14-020 "Russel"; source typo, see source-wrong) |
| version: punctuation only | 13 | curly apostrophes |
| ink cost / inkable / ink / type / song | 0 engine-wrong | 1 Lorcast junk row (P1-035 Ursula's Lair) |
| stats (strength/willpower/lore/move) | 0 engine-wrong | 14 Lorcast null-vs-0, 5 Lorcast nulls on epics/promo, 1 Lorcast junk |
| classifications | 0 engine-wrong | 6 Lorcast errors (LJ agrees with engine). LJ lists "Song" as a subtype; the engine uses `actionSubtype` and the song flag matches on every row |
| keywords | **6 engine-wrong**, 22 representation | see below; 97 more Lorcast keyword-list errors |
| text: cosmetic only (reminder text, case, punctuation) | 1,215 | engine mostly omits reminder text |
| text: cosmetic wording (triaged) | 39 | ability-name variants, phrasing with the same effect |
| text: superseded official wording | 22 | engine keeps pre-update wording, same effect |
| text: engine text wrong, effect right | 8 | missing symbols or values, wrong keyword list in card text |
| text: needs a rules check | 3 | Scar x2, Kanga |
| missing printings | 0 gameplay-missing | listed at the end |

## Counts per set

Kinds are counted per row; one row can carry several kinds. `source-wrong` includes Lorcast null-vs-0 values.

| Set | Engine rows | Lorcast match | LJ match | Name casing/punct | Version punct | Text cosmetic only | engine-wrong | engine-wrong? | engine-text | superseded | representation | cosmetic | source-wrong |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 001 | 216 | 216 | 216 | 6 | 9 | 78 | 1 | 0 | 0 | 3 | 0 | 0 | 0 |
| 002 | 216 | 216 | 216 | 0 | 0 | 79 | 0 | 0 | 0 | 3 | 0 | 0 | 0 |
| 003 | 222 | 222 | 222 | 1 | 0 | 72 | 0 | 0 | 0 | 3 | 0 | 0 | 1 |
| 004 | 225 | 225 | 225 | 10 | 3 | 77 | 0 | 0 | 0 | 0 | 7 | 0 | 15 |
| 005 | 223 | 223 | 223 | 1 | 0 | 82 | 0 | 0 | 0 | 3 | 0 | 0 | 1 |
| 006 | 222 | 222 | 222 | 3 | 0 | 77 | 0 | 2 | 2 | 1 | 0 | 22 | 2 |
| 007 | 224 | 224 | 224 | 4 | 0 | 72 | 0 | 0 | 0 | 3 | 0 | 4 | 27 |
| 008 | 224 | 224 | 224 | 1 | 0 | 75 | 0 | 0 | 2 | 4 | 8 | 3 | 7 |
| 009 | 243 | 243 | 243 | 6 | 0 | 89 | 0 | 0 | 0 | 0 | 7 | 0 | 4 |
| 010 | 242 | 242 | 242 | 1 | 1 | 90 | 1 | 0 | 1 | 0 | 0 | 3 | 33 |
| 011 | 242 | 242 | 242 | 3 | 0 | 90 | 2 | 0 | 2 | 2 | 0 | 1 | 3 |
| 012 | 242 | 242 | 242 | 1 | 0 | 61 | 2 | 0 | 0 | 0 | 0 | 0 | 1 |
| 013 | 245 | 245 | 245 | 3 | 0 | 77 | 0 | 0 | 1 | 0 | 0 | 0 | 18 |
| 014 | 206 | 205 | 206 | 3 | 0 | 113 | 0 | 0 | 0 | 0 | 0 | 0 | 7 |
| promo:c1 | 9 | 9 | 9 | 0 | 0 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| promo:c2 | 10 | 10 | 10 | 1 | 0 | 9 | 0 | 0 | 0 | 0 | 0 | 0 | 3 |
| promo:c3 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| promo:cc1 | 6 | 6 | 6 | 0 | 0 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| promo:d23 | 16 | 16 | 16 | 1 | 0 | 6 | 0 | 0 | 0 | 0 | 0 | 4 | 0 |
| promo:p1 | 32 | 32 | 32 | 2 | 0 | 15 | 0 | 0 | 0 | 0 | 0 | 0 | 1 |
| promo:p2 | 33 | 32 | 33 | 0 | 0 | 12 | 0 | 1 | 0 | 0 | 0 | 1 | 2 |
| promo:p3 | 59 | 59 | 59 | 0 | 0 | 24 | 0 | 0 | 0 | 0 | 0 | 1 | 3 |
| promo:p4 | 8 | 8 | 8 | 0 | 0 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| promo:pd1 | 9 | 9 | 9 | 0 | 0 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| **total** | 3375 | 3372 | 3374 | 47 | 13 | 1215 | 6 | 3 | 8 | 22 | 22 | 39 | 128 |

promo:c3 is Hades - Dark Usurper (set15, C3): it is in neither source yet, so it is unverified. One promo:p2 row (`set7-p2-026-promo-2`, Vaiana - Adventurer of Land and Sea) is absent from Lorcast and matched LJ by name. One 014 row (`set14-020` Russell) has no Lorcast match because Lorcast spells it "Russel".

## Rules-relevant: engine wrong

1. **Maximus - Relentless Pursuer** (`set1-011`, id `bqd`, `001/characters/011-maximus-relentless-pursuer.ts`): the abilities list carries `rush`. The official card has no keyword, only HORSE KICK: LJ keywords `[]`, Lorcast keywords have no Rush, and the engine's own card text has no Rush.
2. **Alert printed, no keyword ability** on 5 cards. Each is flagged `missingImplementation: true`, so this is a known gap and may already sit under CHORE-121:
   - Cri-Kee - Good Luck Charm `set10-142` (GwP)
   - Sina - Vigilant Parent `set11-142` (KYV)
   - Amos Slade - Tenacious Tracker `set11-180` (1j8)
   - Syndrome - Evil Inventor `set12-143` (ib4)
   - Violet Parr - At Wits' End `set12-178` (NsD)

## Rules-relevant: needs a rules check (current official text differs from the engine)

3. **Scar - Heartless Hunter** (`set6-127` id `tUE`, and `set6-p2-014-challenge` id `2uW`):
   - The engine follows Lorcast's base printing: "BARED TEETH ... to deal 2 damage to chosen character". The second target is `selector: chosen, owner: any`, so it can be the same character.
   - LJ (base card) and Lorcast's own challenge-promo printing say "TEETH AND AMBITIONS ... to deal 2 damage to **another** chosen character". LJ `historicData` has no entry, so this does not look like an errata. The engine's base text is likely an early, pre-release text.
4. **Kanga - Nurturing Mother** (`set6-021`, id `jsu`):
   - Engine: "choose a character of yours", with target `CHOSEN_CHARACTER_OF_YOURS`, so Kanga can protect herself.
   - LJ: "**another** chosen character of yours can't be challenged until the start of your next turn". Lorcast matches the engine. This is the same set-6 pattern as Scar: many set-6 ability names and texts differ between Lorcast and LJ.
   - Settle from the official card image or rulings before filing.

## Engine text wrong, effect right (user-visible text only)

These need a fix in the card text field, not in the effect. Most of them came from Lorcast's text, which has the same glitch.

- Lumiere - Fired Up `set8-139` (Q3Y): card text "Evasive, Ward". Official text and the engine abilities have Evasive only.
- Yokai - Scientific Supervillain `set6-160` (dzp): card text "...opposing character with {S}" is missing the "0". The ability text and the strength = 0 filter are right.
- Thumper - Young Bunny `set8-134` (tI0): card and ability text "+3 this turn" lack {S}. The effect is strength +3.
- Trust In Me `set10-095` (c7R): "-1 until" lacks {L}. The effect is lore -1.
- Mulan - Ready for Battle `set11-108` (rjK): card text "5 or more" lacks {S}. The ability text and condition are right.
- Pixie Dust `set6-067` (lTK): the card-text reminder prints "+2 {1}" instead of {S}. The ability text is right.
- Ming Lee - Proud Parent `set13-002` (QI3): card text says "Mei Lee". The ability text and the name filter use "Meilin Lee", which is official.
- Colors of the Wind (enchanted) `set11-228-enchanted` (wWW): text says "ink type of cards"; base and official text say "ink symbol on cards". Both printings use the same effect (`distinct-revealed-ink-types`). Whether dual-ink cards count both inks is a behavior question for CHORE-121.

## Superseded official wording (cosmetic, 22 printings, 15 cards)

The engine keeps the pre-update wording, and LJ `historicData` records that wording as official. The effects already match the current text:

- Befuddle now reads "chosen"; the engine already uses `selector: chosen`.
- Bibbidi Bobbidi Boo now reads "a character"; the engine allows any character.

Affected printings: Belle - Strange but Special (set1-142); Belle - Strange but Special (set1-214-enchanted); Befuddle (set1-062); Beast - Relentless (set2-070); Beast - Relentless (set2-210-enchanted); Bibbidi Bobbidi Boo (set2-096); Hydra - Deadly Serpent (set3-108); Ursula - Deceiver of All (set3-091); Ursula - Deceiver of All (set3-212-enchanted); Yzma - Unjustly Treated (set5-184); Revive (set5-027); Revive (set5-207-enchanted); Sail the Azurite Sea (set6-163); Maid Marian - Badminton Ace (set7-176); Devil's Eye Diamond (set7-152); Devil's Eye Diamond (set7-218-enchanted); Brutus - Fearsome Crocodile (set8-125); Captain Hook - The Pirate King (set8-109); Captain Hook - The Pirate King (set8-215-enchanted); Nathaniel Flint - Notorious Pirate (set8-196); Mickey Mouse - Bob Cratchit (set11-219-epic); Mickey Mouse - Bob Cratchit (set11-159).

## Representation, not a bug

- **Sing Together** is carried only in the card-text title on 22 printings (12 cards), with no `SingTogether` keyword ability. The engine falls back to `parseTextSingTogetherThreshold` (`lorcana-engine/src/runtime-moves/rules/play-card-rules.ts:687`), so play works. Moving it to the keyword ability is optional cleanup. Printings: set4-128,set4-162,set4-028,set4-207-enchanted,set4-061,set4-210-enchanted,set4-198,set8-202,set8-079,set8-212-enchanted,set8-175,set8-042,set8-208-enchanted,set8-147,set8-115,set9-132,set9-166,set9-130,set9-234-enchanted,set9-025,set9-060,set9-202.
- **Shift without an ink cost** has no number in either source: Flotsam & Jetsam, Olaf, Aladdin - Brave Rescuer, Diablo, Li Shang, Ursula - Eric's Bride, Baymax - Amped Up.
- **Conditionally granted Shift** (Anna - Soothing Sister) and **Adventurous**, modeled as a named static ability (Mickey Mouse - Best in Town `set14-023`/`241`), are excluded from the keyword comparison.
- **Name casing** differs between printings of the same character:
  - Heihei (sets 6-14) vs HeiHei (sets 1-5; LJ uses HeiHei for all)
  - Vanellope / Ludwig "Von" (sets 6, 8) vs "von" (set 5)
  - Wreck-it Ralph (set11-103) vs Wreck-It Ralph (elsewhere)

  Engine name matching is case-insensitive (`normalizeCardName` in `lorcana-engine/src/card-utils.ts:426`), so this does not change rules. Unifying the casing is optional cleanup.

## Source wrong (recorded, not engine)

- **Lorcast keyword lists:** 97 printings. The lists are incomplete, or they include granted or ability-name keywords; examples are Coachman "Reckless", Daisy Duck - Secret Agent "Evasive", Donald Duck - Taxi Driver "Rush", Metamorphosis "Shift" and Mickey Mouse - Night Watch "Support". The engine matches LJ on every one.
- **Lorcast `P1-035` Ursula's Lair:** card type Character, cost 5, strength 0, classifications `[Location]`. LJ: location, cost 3.
- **Lorcast classifications:**
  - Huey - Savvy Nephew `set3-145`, Anna - Braving the Storm `set4-137`, Hercules - Daring Demigod `set4-109`, Megara - Captivating Cynic `set4-079` and Iago - Reappearing Parrot `set6-045` have Storyborn and Dreamborn swapped.
  - Pegasus `C2-005` has an empty list.
- **Lorcast lore missing:**
  - null on 4 epics (`set7-223`, `set7-224`, `set8-223`, `set8-224`) and on Archimedes `P2-034`;
  - null vs 0 on 11 locations, Mulan - Charging Ahead `C2-003`/`007` and Nala `P2-003` (strength).
- **Lorcast text:**
  - Tinker Bell - Giant Fairy P3: "PUN PIRATE!"
  - Duckburg: missing {I}
  - The Great Illuminary (P3): missing {E}
  - Jukebox: "a card"; LJ and the engine say "another card"
- **Lorcast names:** "Russel" (set14-020), "Scrooge Mcduck", "Vanellope Von Schweetz" (D23), "Mama Imelda"/"Tia Victoria" without accents.
- **LJ:** Mickey Mouse - True Friend (P3-010) has its flavor text in `fullText` on a vanilla card.

## Cosmetic wording (triaged, 39 LJ + 8 Lorcast rows)

These are ability-name variants and phrasing with the same effect: 23 cards from set 6 (Gazelle, Genie, Jafar, Jim Hawkins x2, Madam Mim, Mama Odie, Maui, Nick Wilde, Pluto, The White Rose, Gold Coin, Owl Island, Sugar Rush Speedway, Hundred Acre Island, Kakamora, Hades - Lord of the Dead, Mr. Big, John Silver - Ferocious Friend, Mickey Mouse - Night Watch, plus Scar and Kanga above), set 7-8 (Bagheera, John Silver - Vengeful Pirate, Kida, Li Shang - Newly Promoted, Magica De Spell - Shadow Form, Wrong Lever!), D23 promos (Cinderella, Ursula, Bruno, Oswald), and others (Donald Duck - Buccaneer P3, Revive enchanted, Flynn Rider, Next Stop Olympus, Anna - Soothing Sister, Mr. Manchas, Hiro Hamada cost formatting). The full note per entry is in `corrections.json`.

## Source printings with no engine row (no card is gameplay-missing)

Each card below already exists in the engine under another printing; only the printing variant is absent. Q1-Q3 (Illumineer's Quest, 106 rows) are excluded as PvE.

- **3** (6): #4a Dalmatian Puppy - Tail Wagger [lorcast only]; #4b Dalmatian Puppy - Tail Wagger [lorcast only]; #4c Dalmatian Puppy - Tail Wagger [lorcast only]; #4d Dalmatian Puppy - Tail Wagger [lorcast only]; #4e Dalmatian Puppy - Tail Wagger [lorcast only]; #4 Dalmatian Puppy - Tail Wagger
- **8** (5): #1f Louie - One Cool Duck [lorcast only]; #2f Dewey - Lovable Showoff [lorcast only]; #3f Huey - Reliable Leader [lorcast only]; #65f Nero - Fearsome Crocodile [lorcast only]; #125f Brutus - Fearsome Crocodile [lorcast only]
- **11** (1): #243 Sven - Leaping Reindeer
- **12** (1): #243 Mr. Incredible - Super Strong
- **13** (2): #246 Christopher Robin - Hunny Sage; #247 Violet Parr - Super Resilient
- **14** (36): #205 Nick Wilde - Providing Backup; #206 Judy Hopps - Always Vigilant; #207 Ancestral Guitar; #208 Dante - Enthusiastic Stray; #209 Tinker Bell - Curious Fairy; #210 Archimedes - Messenger Owl; #211 Go Go Tomago - Extreme Tester; #212 Belle - Reflective Writer; #213 Baymax - Lab Assistant; #214 Meilin Lee - Ecstatic Fan; #215 Héctor Rivera - Street Musician; #216 Though I Have to Say Goodbye; #217 Daisy Duck - Savvy Investor; #218 Wasabi - Future Thinker; #219 Priscilla - Efficient Clerk; #220 Tiana - Restauranteur; #221 Toulouse - Rough and Tumble; #222 Flash - Efficient Clerk; #223 Aurora - Delightful Musician; #224 Miguel Rivera - Street Musician; #225 Remember Me; #226 Rapunzel - Outgoing Artist; #227 Merlin - Profoundly Curious; #228 Un Poco Loco; #229 Max Goof - Karaoke Star; #230 Belle - Exceptional Writer; #231 Shere Khan - Ruthless Entrepreneur; #232 Héctor Rivera - Worldwide Sensation; #233 Pepita - Imelda's Right Hand; #234 Mulan - Martial Arts Master; #235 Thomas O'Malley - Savvy Vagabond; #236 Ariel - Collector of Oddities; #237 Baymax - Amped Up; #238 Marie - Caught in the Act; #239 Tiana - Party Hostess; #240 Raya - Determined Explorer
- **P1** (9): #1 Mickey Mouse - Brave Little Tailor; #2 Stitch - Rock Star; #3 Elsa - Snow Queen; #4 Cruella De Vil - Miserable As Usual; #5 Maleficent - Monstrous Dragon; #6 Robin Hood - Unrivaled Archer; #7 Captain Hook - Forceful Duelist; #25ja Mickey Mouse - True Friend [lorcast only]; #25zh Mickey Mouse - True Friend [lorcast only]
- **cp** (4): #25 Dragon Fire [lorcast only]; #41 Let It Go [lorcast only]; #42 Cinderella - Stouthearted [lorcast only]; #43 Rapunzel - Gifted with Healing [lorcast only]
- **P2** (7): #15 Mickey Mouse - True Friend [lorcast only]; #17 Anna - Braving the Storm [lorcast only]; #24 Hiro Hamada - Armor Designer; #24B Hiro Hamada - Armor Designer [lorcast only]; #38 Elsa - Snow Queen [lorcast only]; #42 Snow White - Unexpected Houseguest [lorcast only]; #43 Stitch - Little Rocket [lorcast only]
- **DIS** (7): #1 Rapunzel - Appreciative Artist; #2 Donald Duck - Pie Slinger; #3 Stitch - Rock Star; #6 Mickey Mouse - Amber Champion [lorcanajson only]; #7 Elsa - The Fifth Spirit [lorcanajson only]; #8 Buzz Lightyear - Providing Cover [lorcanajson only]; #4 Maleficent - Exultant Spellcaster [lorcanajson only]
- **C2** (4): #15 Stand Out [lorcast only]; #16 Down In New Orleans [lorcast only]; #17 The Headless Horseman - Cursed Rider [lorcast only]; #18 Tinker Bell - Insistent Fairy [lorcast only]
- **P4** (2): #7 Daisy Duck - Paranormal Investigator [lorcast only]; #8 Daisy Duck - Paranormal Investigator [lorcast only]
- **Coconut** (24): #1 Ariel - "Spectacular Singer" [lorcast only]; #2 Pocahontas - "Peacekeeper" [lorcast only]; #3 Stitch - "Rock Star" [lorcast only]; #4 Donald Duck - "Fred Honeywell" [lorcast only]; #5 Robin Hood - "Sneaky Sleuth" [lorcast only]; #6 Ursula - "Deceiver of All" [lorcast only]; #7 Moana - "Curious Explorer" [lorcast only]; #8 Mufasa - "Ruler of Pride Rock" [lorcast only]; #9 Nick Wilde - "Wily Fox" [lorcast only]; #10 Dumbo - "Ninth Wonder of the Universe" [lorcast only]; #11 Snow White - "Merry as the Morning" [lorcast only]; #12 Winnie the Pooh - "Hunny Wizard" [lorcast only]; #13 Mickey Mouse - "Brave Little Tailor" [lorcast only]; #14 Mr. Incredible - "Super Strong" [lorcast only]; #15 Sisu - "Emboldened Warrior" [lorcast only]; #16 John Silver - "Greedy Treasure Seeker" [lorcast only]; #17 Scar - "Finally King" [lorcast only]; #18 Tinker Bell - "Giant Fairy" [lorcast only]; #19 Woody & Buzz Lightyear - "Best Buddies" [lorcast only]; #20 The Madrigal Family - "Every Generation" [lorcast only]; #21 Aladdin & Genie - "Mischievous Pals" [lorcast only]; #22 Peter Pan & Tinker Bell - "Fast Friends" [lorcast only]; #23 Belle & Beast - "Certain as the Sun" [lorcast only]; #24 Darkwing Duck & Launchpad - "St. Canard's Finest" [lorcast only]
- **PD1** (10): #9 Nick Wilde - Inquisitive Harbormaster; #10 Merlin - Ink Drop Tinkerer; #11 Above the Crowd; #12 Goofy - Dancing Superstar; #13 Judy Hopps - Day Camp Instructor; #14 Berlioz - Tiny Rascal; #17 The Beanstalk - Onward and Upward; #18 Sulley - Protective Monster [lorcanajson only]; #19 Violet Parr - Super Resilient [lorcanajson only]; #16 With a Few Good Friends [lorcanajson only]
- **RPH** (7): #1 Everyone Knows Juanita; #2 Tramp - Quick on His Feet; #3 Arthur - Novice Blacksmith; #4 Minnie Mouse - Urban Visionary; #5 Nick Wilde - Providing Backup; #6 Honey Lemon - Testing the Limits; #7 Honey Lemon - Testing the Limits

## Candidate BUG items for the parent to file

1. **"Lorcana: Maximus - Relentless Pursuer has Rush it does not print"**
   - Card: `set1-011` (id `bqd`).
   - Evidence: `abilities: [rush, ...]` in `001/characters/011-maximus-relentless-pursuer.ts`; LJ keywords `[]`; Lorcast keywords `[]`; engine card text "HORSE KICK" only.
   - Rules-relevant: it lets him challenge the turn he is played.
2. **"Lorcana: Alert keyword not implemented on 5 cards"**
   - Cards: `set10-142` GwP, `set11-142` KYV, `set11-180` 1j8, `set12-143` ib4, `set12-178` NsD.
   - Evidence: LJ keywords `["Alert"]`; the engine has no ability and `missingImplementation: true`.
   - Check first whether CHORE-121/113 already tracks these.
3. **"Lorcana: Scar - Heartless Hunter second target must be another character"** (needs a rules check first)
   - Cards: `set6-127` tUE, `set6-p2-014-challenge` 2uW.
   - Evidence: LJ base card text and the Lorcast challenge-promo printing say "TEETH AND AMBITIONS ... another chosen character"; the engine target is `chosen, owner any`.
4. **"Lorcana: Kanga - Nurturing Mother should target another character of yours"** (needs a rules check first)
   - Card: `set6-021` jsu.
   - Evidence: LJ says "another chosen character of yours"; the engine target `CHOSEN_CHARACTER_OF_YOURS` allows self; Lorcast matches the engine.
5. **"Lorcana: card text glitches (missing symbols/values)"** (text only, low priority)
   - Cards: `set8-139` Q3Y, `set6-160` dzp, `set8-134` tI0, `set10-095` c7R, `set11-108` rjK, `set6-067` lTK, `set13-002` QI3, `set11-228-enchanted` wWW.
   - Evidence: the per-card notes above. The effects already match the official text.

Optional, not bugs: refresh the 22 superseded-wording texts; move Sing Together to keyword abilities on 22 printings; unify Heihei/Von/Wreck-It casing.
