# BUG-9 handoff to the app: Gigi - Best in Snow's Alert

Date: 2026-12-04. Engine fix branch `fix/lorcana-gigi-alert`, commit `05c82201e`, cut from `6de59de1c`. Not pushed, not posted upstream.

## Finding
- Gameplay was already correct on 6de59de1c and on the app pin: the engine reads printed keyword titles (`card-utils.ts` PRINTED_KEYWORD_TITLES), so Gigi's projected keywords include "Alert" and she can challenge an exerted Evasive character. Probe run on hp, unfixed: `keywords ["Alert"]`, `hasKeyword(Alert) = true`.
- Only her definition's `abilities` lacked the Alert keyword. The app's known-wrong evidence test reads that list, so it reported a gameplay bug that does not exist in play.

## Fix
- Adds the shared `alert` helper to her abilities, as the other Alert cards do. Tests: the definition lists Alert; she challenges an exerted Evasive character; Alert does not make her Evasive.
- Suites on hp: cards 10540 pass / 36 fail, engine 1371 / 2 = baseline, 0 new failures.

## For the app
- The `set11-189` known-wrong entry can be retired once pinned. Because play was never wrong, the owner may also retire it before the pin moves (an app decision).
- The app's evidence test ("her printed text has Alert and her abilities do not") flips when the pin includes this commit.
- `git apply --check` of the fix onto the stack pin `febf86cc6` passes.
