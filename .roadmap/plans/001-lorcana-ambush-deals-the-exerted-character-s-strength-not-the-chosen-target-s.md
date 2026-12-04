---
id: 1
title: Lorcana: Ambush! deals the exerted character's strength, not the chosen target's
type: bug
version: 0.1.0
status: done
created: 2026-12-03
---

# 🐛 Plan 1: Lorcana: Ambush! deals the exerted character's strength, not the chosen target's
> Type: bug · Target: v0.1.0

## 🔍 Symptom & Reproduction
- **Observed:** Ambush! (set 6, 198, "{E} one of your characters to deal damage equal to their {S} to chosen character") damages the chosen character by that character's own {S}. Exert Stitch - Carefree Surfer (4 {S}), choose Maurice - World-Famous Inventor (2 {S}, 1 damage): Maurice ends on 3 damage.
- **Expected:** Stitch exerted, Maurice on 1 + 4 = 5 damage.
- **Repro steps:** see the two cases added to `submodules/lorcana/packages/lorcana/lorcana-cards/src/cards/006/actions/198-ambush.test.ts` (targets up front, and both choices answered at prompts: expected 4, observed 3). The old test passed by accident (Goofy - Musketeer and Ariel - On Human Legs both have 3 {S}).

## 🩺 Root Cause
- **Culprit:** `submodules/lorcana/packages/lorcana/lorcana-engine/src/runtime-moves/resolution/action-effects/composed-effect-resolver.ts`, `resolveEffectExecutionContext`, around lines 1516-1522 at 6de59de1.
- **Why:** dynamic fields resolve against the step's own selection when it has one. The damage step's own pick is the character to damage, so `strength-of { ref: "previous-target" }` read the receiver. The exerted character sits in `contextTargets` and was never used. Same-pattern cards (Zeus - Mr. Lightning Bolts, Scar - Finally King, Anna - Soothing Sister) select nothing in that step and already took the context path.

## ✅ Acceptance
- **Passes when:** exerting Stitch and choosing Maurice deals 4 damage on top of the existing 1, with targets up front and with both choices answered at prompts
  > accepted: 2026-12-03 per app handoff 2026-12-03 and the commit/draft (not re-run in this setup): card suite de7debda 10474 pass / 31 fail before, 10476 pass / 29 fail after (only the 2 new Ambush cases changed); engine 1390 pass / 2 fail both; tsc --noEmit, vp fmt --check, vp lint clean on both packages; commit ad53549455a4b08a7024ab435f331a8ce61d852b
- **Passes when:** the 2 new Ambush! cases fail before the fix and pass after; all 4 Ambush! tests pass
  > accepted: 2026-12-03 per app handoff 2026-12-03 and the commit/draft (not re-run in this setup): card suite de7debda 10474 pass / 31 fail before, 10476 pass / 29 fail after (only the 2 new Ambush cases changed); engine 1390 pass / 2 fail both; tsc --noEmit, vp fmt --check, vp lint clean on both packages; commit ad53549455a4b08a7024ab435f331a8ce61d852b
- **Passes when:** Zeus, Scar and Anna tests (23/23) are green before and after
  > accepted: 2026-12-03 per app handoff 2026-12-03 and the commit/draft (not re-run in this setup): card suite de7debda 10474 pass / 31 fail before, 10476 pass / 29 fail after (only the 2 new Ambush cases changed); engine 1390 pass / 2 fail both; tsc --noEmit, vp fmt --check, vp lint clean on both packages; commit ad53549455a4b08a7024ab435f331a8ce61d852b

## Delivery
- Fork commit `ad53549455a4b08a7024ab435f331a8ce61d852b`, branch `fix/lorcana-ambush-damage` (2 files, +104/-8). Stacked on the fork pin de7debda, so it is NOT yet a clean branch off upstream main; cut one before any upstream PR (item 14).
- In the app pin febf86cc6ef46832005b916072107adf887bedc7 (pin move pending in the app's #960 handoff).
- Upstream issue: draft only, see `.roadmap/notes/upstream-issue-draft-ambush.md`; not posted (item 14).
## Context (app side)
- Consumer: illumineer.ink, /Users/jp/Desktop/Dev/project-ink. Pin file `.tcg-engines-pin`, source `.tcg-engines-repo`; RULES.md "Moving the pin".
- Plan #960 (verify every supported card ability), `.roadmap/plans/960-*.md`; handoff `.roadmap/notes/2026-12-03-960-engine-pin-handoff.md`.


## 🛠️ Checklist
- [x] Step 1: Write a reproduction test -> target: 006/actions/198-ambush.test.ts
  > evidence: per app handoff 2026-12-03 and the commit/draft (not re-run in this setup): card suite de7debda 10474 pass / 31 fail before, 10476 pass / 29 fail after (only the 2 new Ambush cases changed); engine 1390 pass / 2 fail both; tsc --noEmit, vp fmt --check, vp lint clean on both packages; commit ad53549455a4b08a7024ab435f331a8ce61d852b (2026-12-03)
- [x] Step 2: Apply the fix -> target: composed-effect-resolver.ts (+46/-8)
  > evidence: per app handoff 2026-12-03 and the commit/draft (not re-run in this setup): card suite de7debda 10474 pass / 31 fail before, 10476 pass / 29 fail after (only the 2 new Ambush cases changed); engine 1390 pass / 2 fail both; tsc --noEmit, vp fmt --check, vp lint clean on both packages; commit ad53549455a4b08a7024ab435f331a8ce61d852b (2026-12-03)
- [x] Step 3: Verify suite is green
  > evidence: per app handoff 2026-12-03 and the commit/draft (not re-run in this setup): card suite de7debda 10474 pass / 31 fail before, 10476 pass / 29 fail after (only the 2 new Ambush cases changed); engine 1390 pass / 2 fail both; tsc --noEmit, vp fmt --check, vp lint clean on both packages; commit ad53549455a4b08a7024ab435f331a8ce61d852b (2026-12-03)

## ⚖️ Rulings

- **Ruling (2026-12-04, claude):** Ambush! issue posted upstream: https://github.com/TheCardGoat/tcg-engines/issues/240 (clean fix branch fix/lorcana-ambush-exerted-strength 03ff2a0a4 on the fork).
