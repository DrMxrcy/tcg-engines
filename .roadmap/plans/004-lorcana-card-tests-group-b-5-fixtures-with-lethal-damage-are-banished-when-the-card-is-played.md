---
id: 4
title: Lorcana card tests, group B: 5 fixtures with lethal damage are banished when the card is played
type: bug
version: 0.1.0
status: planned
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
- **Passes when:** engine files are untouched and no other test changes result
- **Note:** test-only change; upstream branch only with owner OK.

## Context (app side)
- Consumer: illumineer.ink, /Users/jp/Desktop/Dev/project-ink. Pin file `.tcg-engines-pin`, source `.tcg-engines-repo`; RULES.md "Moving the pin".
- Plan #960 (verify every supported card ability), `.roadmap/plans/960-*.md`; handoff `.roadmap/notes/2026-12-03-960-engine-pin-handoff.md`.

## 🛠️ Checklist
- [ ] Step 1: Confirm each of the 5 failures is the lethal-damage sweep -> target: the 5 card test files
- [ ] Step 2: Fix the fixtures (damage after play, or below lethal) -> target: the 5 card test files
- [ ] Step 3: Verify: card suite fail count drops by 5, engine suite unchanged
