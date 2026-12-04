# BUG-11 handoff to the app: Anna - Diplomatic Queen pays before the choice

Date: 2026-12-04. Engine fix branch `fix/lorcana-anna-pay-before-choice`, commit `fcbae1e2c`, cut from `6de59de1c`. Not pushed, not posted upstream.

## What changed
- Card: ROYAL RESOLUTION is now `optional > pay-cost {ink: 2} > choice` (the same shape as the app's `set5-85` correction).
- Engine: `resolvePayCostEffect` no longer runs its "inner effect has no candidates, skip paying" preview when the inner effect is a choice ("choose one") or an "or". CR 6.1.5.1: the cost is paid as the effect resolves, then the mode is chosen. Anna is the only card with a pay-cost wrapping a choice, so no other card changes.
- Without this engine change, the reshaped card alone still let the discard mode go free when the accept and the mode arrive in one call (`resolveOptional: true, choiceIndex: 0`).

## Suites (hp, bun)
- cards 10539 pass / 36 fail, engine 1371 / 2 = baseline; 0 new failures. Fresh-context verifier: CONFIRMED.

## For the app
- Drop the `set5-85` correction once the pin includes this commit.
- Visible change: after paying, the choice prompt marks a mode with nothing to choose (discard against an empty hand) as not legal in `legalChoiceIndices`, but the engine still accepts that index; picking it spends the 2 {I} and does nothing. That matches "pay, then choose".
- `git apply --check` onto the stack pin `febf86cc6`: passes.
