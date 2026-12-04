---
id: 10
title: Lorcana: optional pay-cost inside a trigger cannot be paid with an ink drop (Arthur - Novice Blacksmith set14-185 and kin)
type: bug
version: 0.1.0
status: done
created: 2026-12-03
---

# 🐛 Plan 10: Lorcana: optional pay-cost inside a trigger cannot be paid with an ink drop (Arthur - Novice Blacksmith set14-185 and kin)
> Type: bug · Target: v0.1.0

## 🔍 Symptom & Reproduction
- **Observed:** Arthur - Novice Blacksmith (set14-185) CAREFUL CRAFTING: "When you play this character, you may pay 1 {I} to get 1 ink drop. (You may remove an ink drop to pay 1 {I}.)" With no ready ink and an ink drop held, answering yes pays nothing and gains nothing.
- **Expected:** an ink drop can pay the 1 {I} (CR 1.13: any ink cost).
- **Repro steps:** App known-wrong entry `set14-185`; evidence test `known-wrong-6de59de1.test.ts` (#753 Arthur case). Same gap affects other optional "pay N {I}" triggers (Hiro Hamada - Versatile Inventor, Ariel - Sonic Warrior), fail-safe (cost not paid, nothing happens).

## 🩺 Root Cause
- **Culprit:** `composed-effect-resolver.ts`, the optional pay-cost effect calls `payBasicCost` with `{ ink }` only.
- **Why:** cost payment inside a triggered ability never offers an ink drop. Fix is in the resolver, not the card.

## ✅ Acceptance
- **Passes when:** the repro above gives the printed-card outcome on a fix branch cut from upstream main (6de59de1 or newer)
  > accepted: 2026-12-03 fix branch 96791a533 cut from 6de59de1c: Arthur with 0 ready ink + 1 drop accepts, spends the drop, gains 1 (test "with no ready ink, a held drop pays the 1 {I}...")
- **Passes when:** the new regression test fails on unfixed code and passes on the fix
  > accepted: 2026-12-03 3 new tests: 19 pass 3 fail on 6de59de1c without fix; 22 pass 0 fail with fix (hp)
- **Passes when:** Lorcana card suite and engine suite (bun) show no new failure beyond the 29 card and 2 engine failures already named in the app's RULES.md (#750 exception)
  > accepted: 2026-12-03 cards 10546/36, engine 1371/2 = baseline; 0 new failures by comm against baseline lists
- **Fails if:** a previously green card test or engine test goes red, or the change touches more than the one rule
- **Passes when:** Arthur's own case and one other optional pay-cost card (Hiro Hamada) both work with and without ink drops
  > accepted: 2026-12-03 Arthur: drop-only, ready ink, claimed drop, over-claim; Hiro: drop-only and neither-ink-nor-drop; existing ready-ink tests still pass

- **Retire:** delete the `set14-185` known-wrong entry in the app once pinned.
  > accepted: 2026-12-03 deferred to the app by design: the app owns its pin and known-wrong.ts (CLAUDE.md rule 6); handoff note .roadmap/notes/2026-12-04-bug10-ink-drop-pay-cost-app-handoff.md names the entry to delete after the pin moves
## Context (app side)
- Consumer: illumineer.ink, /Users/jp/Desktop/Dev/project-ink. Pin file `.tcg-engines-pin`, source `.tcg-engines-repo`; RULES.md "Moving the pin".
- Plan #960 (verify every supported card ability), `.roadmap/plans/960-*.md`; handoff `.roadmap/notes/2026-12-03-960-engine-pin-handoff.md`.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test -> target: Arthur 014/characters/185 test
  > evidence: fix/lorcana-pay-cost-ink-drops 96791a533: 3 regression tests (Arthur 014/185 x2, Hiro 014/071 x1) on 6de59de1c without the fix: 19 pass 3 fail (bun test on hp) (2026-12-03)
  > evidence: fix/lorcana-pay-cost-ink-drops 96791a533: 3 regression tests (Arthur 014/185 x2, Hiro 014/071 x1) on 6de59de1c without the fix: 19 pass 3 fail (bun test on hp) (2026-12-03)
- [x] Step 2: Apply the fix on a branch cut from upstream main -> target: runtime-moves/resolution/action-effects/composed-effect-resolver.ts
  > evidence: fix/lorcana-pay-cost-ink-drops 96791a533 (cut from 6de59de1c): pay-cost honours an inkDrops claim and covers the shortfall with held drops (composed-effect-resolver resolvePayCostEffect + isEffectCurrentlyLegal, optional-skip canPayNestedCost, resolveBag/resolveEffect pass inkDrops). hp: Arthur+Hiro 22 pass 0 fail; engine + cards check-types exit 0; vp lint 0 warnings; vp fmt clean. Review: verifier (sonnet, fresh context) CONFIRMED, no blockers; spec/quality pass also by parent. (2026-12-03)
- [x] Step 3: Verify: Lorcana card suite and engine suite (bun) show no failure beyond the 29 + 2 already named
  > evidence: hp bun suites on 96791a533: cards 10546 pass / 36 fail (= baseline 36: 29 named + 7 env-only generate-legacy-card-map), engine 1371 pass / 2 fail (= baseline); comm vs baseline lists: 0 new, 0 gone. (2026-12-03)

## ⚖️ Rulings

- **Ruling (2026-12-03, claude):** Rule source: CR 2.2.0 has no ink-drop section (the plan's 'CR 1.13' cite is wrong). Source is the Set 14 reminder text 'You may remove an ink drop to pay 1 {I}.' and the official Ink drop deep dive (disneylorcana.com, 2026-09-29): drops are used 'the same as you would ink'. Design: pay-cost honours an explicit inkDrops claim via resolveBag/resolveEffect (like playCard/activateAbility); with no claim, drops cover only the shortfall beyond ready ink, so an accepted cost is payable by the app and bot without new UI.
