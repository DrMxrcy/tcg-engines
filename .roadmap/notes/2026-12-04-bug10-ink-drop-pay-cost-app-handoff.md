# BUG-10 handoff to the app: ink drops pay a triggered ability's ink cost

Date: 2026-12-04. Engine fix branch `fix/lorcana-pay-cost-ink-drops`, commit `96791a533`, cut from upstream main `6de59de1c`. Not pushed, not posted upstream.

## What changed in the engine
- A `pay-cost` ink cost inside an effect (the "you may pay N {I} to ..." triggers) can now be paid with ink drops.
- Explicit claim: `resolveBag` / `resolveEffect` params accept `inkDrops: number` (same meaning as on `playCard` and `activateAbility`).
- No claim: held drops cover only what ready ink cannot. Accepting the optional with no ready ink spends a drop; with ready ink, the ink pays.
- An explicit `inkDrops: 0` means "no drops": the auto-cover is off.
- The optional is no longer drained before it is offered when the player holds a drop but no ready ink.
- Rule source: Set 14 reminder text "You may remove an ink drop to pay 1 {I}." and the official Ink drop deep dive (drops are used "the same as you would ink"). CR 2.2.0 has no ink-drop section.

## Suites (hp, bun)
- cards 10546 pass / 36 fail, engine 1371 pass / 2 fail: identical to the 6de59de1c baseline in this environment (29 named + 7 env-only `generate-legacy-card-map`); 0 new, 0 gone.
- Fresh-context verifier review: CONFIRMED, no blockers.

## For the app (the app moves its own pin, RULES.md "Moving the pin")
- Retire `set14-185` Arthur - Novice Blacksmith from `src/lib/engine/cards/known-wrong.ts` once the pin includes this fix.
- The app's evidence test `known-wrong-6de59de1.test.ts` ("with no ready ink and a drop held ...") asserts a drop count of 1. That count is the same before and after the fix (before: nothing spent, nothing gained; after: 1 spent, 1 gained), so it will NOT flip on its own. Assert the `inkDropsRemoved` / `inkDropsGained` outcome or the trigger result instead.
- The stack pin needs this commit cherry-picked onto it: `git apply --check` of 96791a533 onto `febf86cc6` passes. Suites were not yet run on stack + this fix; run them before the pin move.
- Known limit: the bot does not claim drops explicitly; the shortfall auto-cover is what lets it pay.
