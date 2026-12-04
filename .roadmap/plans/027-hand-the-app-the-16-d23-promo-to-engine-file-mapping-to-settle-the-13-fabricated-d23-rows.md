---
id: 27
title: Hand the app the 16 D23 promo to engine file mapping to settle the 13 fabricated D23 rows
type: chore
version: 0.1.0
status: active
created: 2026-12-03
---

# Plan 27: Hand the app the 16 D23 promo to engine file mapping to settle the 13 fabricated D23 rows
> Type: chore · Target: v0.1.0

## 🎯 Target Scope & Boundaries
- **Core objective:** The app holds 13 D23 rows (D23-2022 P1-P7, D23-2024 P1-P6) that its loader flags unmodelled and that BUG-253 calls fabricated (`scripts/remove-fabricated-d23-promos.ts`). Lorcast's real D23 set has 16 cards and the engine has all 16 (`d23-001` to `d23-016`). Give the app owner the mapping below so the app can delete or relink its rows against real cards.

| Engine file | Card | Base |
|---|---|---|
| 001/characters/d23-001 | Mickey Mouse - Brave Little Tailor | 001 |
| 002/characters/d23-002 | Cinderella - Stouthearted | 002/177 |
| 003/characters/d23-003 | Ursula - Deceiver | 009/090 |
| 004/characters/d23-004 | Bruno Madrigal - Undetected Uncle | 009/000 |
| 005/characters/d23-005 | Vanellope von Schweetz - Sugar Rush Princess | 005/019 |
| 006/characters/d23-006 | Oswald - The Lucky Rabbit | 006/142 (wording differs, item 21) |
| 004/characters/d23-007 | Mickey Mouse - Playful Sorcerer | 004/225 |
| 008/characters/d23-008 | Iago - Out of Reach | 008/195 |
| 012/characters/d23-009 | Woody - Leader of the Toys | 012/021 |
| 011/characters/d23-010 | Angel - Siren Singer | 011/025 |
| 011/characters/d23-011 | Pocahontas - Following the Wind | 011/042 |
| 013/characters/d23-012 | Mushu - Stealthy Dragon | 013/097 |
| 014/characters/d23-013 | Hector Rivera - Gone to Pieces | 014/121 |
| 010/characters/d23-014 | Judy Hopps - Uncovering Clues | 010/156 |
| 012/characters/d23-015 | Mr. Incredible - Taking Out the Trash | 012/185 |
| 007/characters/d23-016 | Mad Hatter - Unruly Eccentric | 007/213 (enchanted) |
- **Out of scope:** Changing app data; removing anything in the engine.

## 🏗️ Architectural Blueprint
- **Verify before handing over:** the table is from file names and the equivalence scan; confirm each against Lorcast's D23 list by name and version, and that the app's 13 rows are not among the 16.
- **Downstream impact:** app plan #1083 step 4 (ledger) and BUG-253's fabricated-row removal.

## ✅ Acceptance
- **Passes when:** the table is checked against `data/inputs/lorcast-input.json` (set D23, 16 cards) and sent to the app owner
  > accepted: 2026-12-04 16/16 D23 checked against dlpromos.ink and Mushu Report (Lorcast snapshot not in this clone); mapping note handed to the owner
- **Passes when:** the app owner records which of the 13 app rows map to which engine file, or that none do
  > accepted: 2026-12-04 owner (delegated) recorded: none of the 13 rows maps to an engine file
- **Fails if:** a mapping is guessed from names alone

## 🚶 Step-by-Step Checklist
- [x] Step 1: Check the 16 rows against Lorcast's D23 set -> target: scratch check, record in plan
  > evidence: dlpromos D23 #1-16 = engine d23-001..016 by number, name, version (16/16). Extra D23 #0 Oswald - Unpredictable Rabbit not in engine (new card). Lorcast snapshot file is not in this clone; dlpromos + Mushu Report used instead. App rows D23-2022 (7) / D23-2024 (6) correspond to the D23 Expo 2022 (P1 #1-7) and Expo 2024 (D23 #1-6) collector sets by product and count. Note: .roadmap/notes/2026-12-04-d23-mapping-for-app.md (2026-12-03)
- [x] Step 2: Send the table to the app owner -> target: ruling on this item
  > evidence: mapping note .roadmap/notes/2026-12-04-d23-mapping-for-app.md handed to the owner in session 2026-12-04 and pushed on origin/ink/roadmap (2026-12-04)
- [~] Step 3: Record the app's answer for the 13 rows -> target: ruling on this item (waiting on: owner; since: 2026-12-04: app's answer for its 13 D23 rows (recommended: delete under BUG-316, import real P1 #1-7 / D23 #1-6 if wanted))

## Context (app side)
- Consumer: illumineer.ink, /Users/jp/Desktop/Dev/project-ink. Pin file `.tcg-engines-pin`, source `.tcg-engines-repo`; RULES.md "Moving the pin".
- Plan #960 (verify every supported card ability), `.roadmap/plans/960-*.md`; handoff `.roadmap/notes/2026-12-03-960-engine-pin-handoff.md`.

## ⚖️ Rulings

- **Ruling (2026-12-04, owner):** Owner delegated the call on 2026-12-04 ("whatever you think"). Decision: none of the app's 13 D23-2022/D23-2024 rows maps to a specific engine file; their names are invented. The sets correspond only by product and count to the D23 Expo 2022 (P1 #1-7) and Expo 2024 (D23 #1-6) collector sets. The app deletes the 13 rows under its BUG-316 (script remove-fabricated-d23-promos.ts); real printings come from its normal promo import. No engine change.
