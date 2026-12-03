---
id: 2
title: Lorcana: automated scry planner reads the bottom of the deck (upstream #235)
type: bug
version: 0.1.0
status: done
created: 2026-12-03
---

# 🐛 Plan 2: Lorcana: automated scry planner reads the bottom of the deck (upstream #235)
> Type: bug · Target: v0.1.0

## 🔍 Symptom & Reproduction
- **Observed:** the automated planner picks scry destinations that the engine refuses with `INVALID_RESOLVE_EFFECT_SCRY_DESTINATIONS` ("Selected scry cards must come from the looked-at cards."). The turn cannot end and the bot concedes. Upstream issue TheCardGoat/tcg-engines#235.
- **Expected:** the planner scries the top of the deck, as the engine does.
- **Repro steps:** regression test on Jasmine - Steady Strategist (`.../171-jasmine-steady-strategist.test.ts`, +42).

## 🩺 Root Cause
- **Culprit:** `submodules/lorcana/packages/lorcana/lorcana-engine/src/automation/planner.ts`, `getScryLookedAtCardIds` (line ~723).
- **Why:** the fallback returned `deckCards.slice(0, amount)`. The deck zone stores index 0 as the bottom; `getScryLookedAtCards` (scry-effect.ts) returns the last N. The planner named the bottom cards.

## ✅ Acceptance
- **Passes when:** the planner's scry answer names the top N cards and the engine accepts it
  > accepted: 2026-12-03 per app handoff 2026-12-03 (hp docker, bun; not re-run in this setup): febf86cc6 card suite 10477 pass / 29 fail, engine 1390 pass / 2 fail, same named failures; regression test on Jasmine - Steady Strategist; commit febf86cc6ef46832005b916072107adf887bedc7
- **Passes when:** the Jasmine - Steady Strategist test fails before the fix and passes after
  > accepted: 2026-12-03 per app handoff 2026-12-03 (hp docker, bun; not re-run in this setup): febf86cc6 card suite 10477 pass / 29 fail, engine 1390 pass / 2 fail, same named failures; regression test on Jasmine - Steady Strategist; commit febf86cc6ef46832005b916072107adf887bedc7
- **Passes when:** engine suite stays 1390 pass / 2 fail and the card suite has no new failure (group A scry failures do not move: card tests do not use the planner)
  > accepted: 2026-12-03 per app handoff 2026-12-03 (hp docker, bun; not re-run in this setup): febf86cc6 card suite 10477 pass / 29 fail, engine 1390 pass / 2 fail, same named failures; regression test on Jasmine - Steady Strategist; commit febf86cc6ef46832005b916072107adf887bedc7

## Delivery
- Fork commit `febf86cc6ef46832005b916072107adf887bedc7`, branch `fix/lorcana-scry-planner-top-of-deck` (2 files, +46/-1), stacked on the Ambush commit. Upstream issue #235 got the automatic "referenced" line from the commit subject; nothing else posted.
- The app's new pin target is febf86cc6 (holds both fixes).
## Context (app side)
- Consumer: illumineer.ink, /Users/jp/Desktop/Dev/project-ink. Pin file `.tcg-engines-pin`, source `.tcg-engines-repo`; RULES.md "Moving the pin".
- Plan #960 (verify every supported card ability), `.roadmap/plans/960-*.md`; handoff `.roadmap/notes/2026-12-03-960-engine-pin-handoff.md`.


## 🛠️ Checklist
- [x] Step 1: Write a reproduction test -> target: 171-jasmine-steady-strategist.test.ts
  > evidence: per app handoff 2026-12-03 (hp docker, bun; not re-run in this setup): febf86cc6 card suite 10477 pass / 29 fail, engine 1390 pass / 2 fail, same named failures; regression test on Jasmine - Steady Strategist; commit febf86cc6ef46832005b916072107adf887bedc7 (2026-12-03)
- [x] Step 2: Apply the fix -> target: automation/planner.ts (+4/-1)
  > evidence: per app handoff 2026-12-03 (hp docker, bun; not re-run in this setup): febf86cc6 card suite 10477 pass / 29 fail, engine 1390 pass / 2 fail, same named failures; regression test on Jasmine - Steady Strategist; commit febf86cc6ef46832005b916072107adf887bedc7 (2026-12-03)
- [x] Step 3: Verify suite is green
  > evidence: per app handoff 2026-12-03 (hp docker, bun; not re-run in this setup): febf86cc6 card suite 10477 pass / 29 fail, engine 1390 pass / 2 fail, same named failures; regression test on Jasmine - Steady Strategist; commit febf86cc6ef46832005b916072107adf887bedc7 (2026-12-03)
