---
id: 4
title: Lorcana card tests, group B: 5 fixtures with lethal damage are banished when the card is played
type: bug
version: 0.1.0
status: done
created: 2026-12-03
---

# 🐛 Plan 4: Lorcana card tests, group B: 5 fixtures with lethal damage are banished when the card is played
> Type: bug · Target: v0.1.0

## 🔍 Symptom & Reproduction
- **Observed:** 5 card tests fail at 6de59de1 (group B): `002/characters/023` Snow White - Lost in the Forest (2); `004/characters/157` Transformed Chef; `006/characters/041` Juju; `009/characters/040` Belle - Accomplished Mystic. Fixtures give a character lethal damage and expect it to survive the play.
- **Expected:** fixtures that need a damaged-to-the-limit character set the damage after the card is played, or the damage is not lethal.
- **Repro steps:** run the card suite at 6de59de1; the files above fail.

## 🩺 Root Cause
- **Culprit:** stale fixtures. `lorcana-engine/src/runtime-moves/moves/core/play-card.ts:3064` `sweepLethalDamageInPlay(ctx, { reasonCardId: cardId })` runs the game-state check when a card is played, so lethal damage banishes first (CR game-state check).
- **Why:** engine behaviour is correct under the rules; the fixtures predate the sweep. Source: app findings note, "#750 pin move". Not re-verified here; step 1 re-measures.

## ✅ Acceptance
- **Passes when:** the 5 tests pass with fixtures that respect the game-state check
  > accepted: 2026-12-03 e34c86f65: 5 tests pass with non-lethal fixtures (11 pass 0 fail)
- **Passes when:** engine files are untouched and no other test changes result
  > accepted: 2026-12-03 test files only; hp bun, branches 3+4+6 applied together on 6de59de1c: cards 10562 pass / 11 fail (baseline 36; 24 unique names gone = 25 tests, One Jump Ahead named twice), 0 new; engine 1371 / 2 unchanged
- **Note:** test-only change; upstream branch only with owner OK.
  > accepted: 2026-12-03 branch local only, not pushed or posted

## Context (app side)
- Consumer: illumineer.ink, /Users/jp/Desktop/Dev/project-ink. Pin file `.tcg-engines-pin`, source `.tcg-engines-repo`; RULES.md "Moving the pin".
- Plan #960 (verify every supported card ability), `.roadmap/plans/960-*.md`; handoff `.roadmap/notes/2026-12-03-960-engine-pin-handoff.md`.

## 🛠️ Checklist
- [x] Step 1: Confirm each of the 5 failures is the lethal-damage sweep -> target: the 5 card test files
  > evidence: each of the 5 failed with "Target ... is not a legal target": fixture damage = willpower, banished by the play-card lethal sweep (agent diagnosis, parent-checked diffs). (2026-12-03)
- [x] Step 2: Fix the fixtures (damage after play, or below lethal) -> target: the 5 card test files
  > evidence: fix/lorcana-lethal-damage-fixtures e34c86f65: damaged characters get willpower above their damage (mocks), damage amounts and outcome assertions unchanged. 4 files 11 pass 0 fail; types 0. (2026-12-03)
- [x] Step 3: Verify: card suite fail count drops by 5, engine suite unchanged
  > evidence: hp bun, branches 3+4+6 applied together on 6de59de1c: cards 10562 pass / 11 fail (baseline 36; 24 unique names gone = 25 tests, One Jump Ahead named twice), 0 new; engine 1371 / 2 unchanged (2026-12-03)
