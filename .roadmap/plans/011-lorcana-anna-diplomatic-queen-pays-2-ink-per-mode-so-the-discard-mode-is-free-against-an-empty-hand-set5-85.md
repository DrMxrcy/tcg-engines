---
id: 11
title: Lorcana: Anna - Diplomatic Queen pays 2 ink per mode, so the discard mode is free against an empty hand (set5-85)
type: bug
version: 0.1.0
status: done
created: 2026-12-03
---

# 🐛 Plan 11: Lorcana: Anna - Diplomatic Queen pays 2 ink per mode, so the discard mode is free against an empty hand (set5-85)
> Type: bug · Target: v0.1.0

## 🔍 Symptom & Reproduction
- **Observed:** Anna - Diplomatic Queen (set5-85) ROYAL RESOLUTION "you may pay 2 {I} to choose one:" - the discard mode against an empty opposing hand was free.
- **Expected:** pay 2 {I} first, then choose a mode.
- **Repro steps:** app overlay correction `set5-85` in `src/lib/engine/cards/overlay/corrections.ts` carries the wrong and the right effect; #960 forced-board pay fixture, 2026-11-27.

## 🩺 Root Cause
- **Culprit:** upstream `005/characters/085-anna-diplomatic-queen.ts` wraps each of the three options in its own `pay-cost`; `resolvePayCostEffect` (composed-effect-resolver.ts) returns without paying when the inner effect has no candidates.
- **Why:** the cost belongs outside the choice (CR 6.1.5.1: "[A] to [B]", [A] is paid as the effect resolves, then [B]). Decide between reshaping the card script (as the app's correction does) and making the resolver pay first; check the cards sharing the pattern before choosing.

## ✅ Acceptance
- **Passes when:** the repro above gives the printed-card outcome on a fix branch cut from upstream main (6de59de1 or newer)
  > accepted: 2026-12-03 fcbae1e2c: discard mode against an empty opposing hand now spends the 2 {I} (ink 2 -> 0); printed "pay 2 {I} to choose one" order
- **Passes when:** the new regression test fails on unfixed code and passes on the fix
  > accepted: 2026-12-03 test "the discard mode ... still costs 2 {I}" fails on 6de59de1c (6 pass 1 fail), passes on fix
- **Passes when:** Lorcana card suite and engine suite (bun) show no new failure beyond the 29 card and 2 engine failures already named in the app's RULES.md (#750 exception)
  > accepted: 2026-12-03 cards 10539/36, engine 1371/2; 0 new failures vs baseline lists
- **Fails if:** a previously green card test or engine test goes red, or the change touches more than the one rule

- **Retire:** drop the app's `set5-85` correction once pinned.
  > accepted: 2026-12-03 deferred to the app (owns pin and corrections.ts); handoff note 2026-12-04-bug11-anna-app-handoff.md
## Context (app side)
- Consumer: illumineer.ink, /Users/jp/Desktop/Dev/project-ink. Pin file `.tcg-engines-pin`, source `.tcg-engines-repo`; RULES.md "Moving the pin".
- Plan #960 (verify every supported card ability), `.roadmap/plans/960-*.md`; handoff `.roadmap/notes/2026-12-03-960-engine-pin-handoff.md`.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test -> target: 005/characters/085-anna-diplomatic-queen.test.ts
  > evidence: fix/lorcana-anna-pay-before-choice 17c3318a6: test "the discard mode against an empty opposing hand still costs 2 {I}" fails on 6de59de1c (6 pass 1 fail, hp bun; ink stays 2) (2026-12-03)
- [x] Step 2: Apply the fix on a branch cut from upstream main -> target: 005/characters/085-anna-diplomatic-queen.ts or composed-effect-resolver.ts
  > evidence: fcbae1e2c: card reshaped to optional > pay-cost{ink:2} > choice; resolvePayCostEffect skips the zero-candidate preview for choice/or inner effects (Anna is the only pay-cost wrapping a choice). hp: Anna 8 pass 0 fail incl. same-call and two-step accept/choose flows; engine + cards check-types 0; vp lint/fmt clean. Review: verifier (sonnet, fresh context) CONFIRMED; its missing two-step flow test added. (2026-12-03)
- [x] Step 3: Verify: Lorcana card suite and engine suite (bun) show no failure beyond the 29 + 2 already named
  > evidence: hp bun suites on 17c3318a6 (same code as fcbae1e2c; amend added one test): cards 10539 pass / 36 fail, engine 1371 / 2 = baseline; comm: 0 new, 0 gone. (2026-12-03)
