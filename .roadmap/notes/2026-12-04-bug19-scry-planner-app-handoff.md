# BUG-19 handoff for the app (illumineer.ink): scry planner stalls

Date: 2026-12-04. Engine item: BUG-19. Status: fixed on a fork branch; not pushed, not upstream.

## What was wrong (measured)
Repro: a planner-only test that calls takeAutomatedActionForCurrentActor until the bag is empty. It has 13 cases over set-14 cards 51, 75, 76, 104, 124, 138, 148, 153 and 157, and runs with the app's #751 fallback absent.
- Upstream 6de59de1c: 4 cases pass, 9 stall.
- The app pin febf86cc6 (it includes #235): 9 pass, 4 stall. The four are Abby Park - Intense Fan with no match on top, Fred - Assembling the Team (match and no match), and Cinderella - Unintentional Icon at end of turn. Each stalls with `blocked: no-candidates`.
- Mama Imelda and Roxanne do not stall on either commit.

Cause: the planner's own scry filter matcher did not know has-keyword, has-classification, is-song or has-name, and it treated any unknown filter as a match. It also filled destinations greedily, so a later destination with a minimum (Cinderella's inkwell) got no card.

## The fix
- Branch `fix/lorcana-scry-planner-filtered-looks` = 6de59de1c + the #235 fix cherry-picked (78dfaa6d0) + 5ca0d2ca1.
- Files: automation/planner.ts and scry-effect.ts (exports the validator's own filter check and minimum), plus regression tests in 014/characters/{104,076,157}.
- On the stack: `git am` of 5ca0d2ca1 applies cleanly on febf86cc6.

## Evidence (hp, docker node:24, bun 1.4.5, same environment before and after)
- Regression tests: 4 fail before the fix, all pass after.
- Repro: 13/13 pass on the branch and on febf86cc6 + fix.
- Card suite: the same 36 failure names before and after, on both the branch and the stack. That is the 29 named in RULES.md #750 plus 7 generate-legacy-card-map failures that appear only in this environment.
- Engine suite: 2 failures both times (the known two).
- check-types (engine, cards), vp fmt and vp lint are clean.
- An independent verifier (sonnet) returned CONFIRMED across all 137 scry card definitions.

## Is the app's #751 fallback still needed?
- **Yes, until the pin moves.** The current pin febf86cc6 still stalls on the four cases above.
- **Once the pin holds 5ca0d2ca1,** the planner produces a legal answer for every scry shape in the card data. The fallback can then go back to a safety net. Keep it for shapes no current card has: the verifier listed a non-last remainder followed by a min destination, and a filtered later minimum.
- The pin move is the app's to make, through RULES.md "Moving the pin".
