---
id: 249
title: Lorcana: review the engine parts the 2026-12-22 adversarial review did not cover
type: chore
version: 0.8.3
status: planned
created: 2026-12-23
---

# Plan 249: Lorcana: review the engine parts the 2026-12-22 adversarial review did not cover
> Type: chore · Target: v0.8.3

## 🎯 Target Scope & Boundaries
- **Core objective:** Read the parts the review skipped or only skimmed, and file one bug per proven defect.
- **Out of scope:** Fixes; other games; the simulator.

## 🏗️ Architectural Blueprint
- **Files to create:** a findings note in .roadmap/notes/review-2026-12-22/
- **Files to modify:** none
- **Schema/interface changes:** none
- **Downstream impact:** new bug items only

## ✅ Acceptance
- **Passes when:** the note names every file below as read, with its findings or "no issues found"
- **Passes when:** every HIGH or MEDIUM finding has a test that fails on fivem, or is marked as not reproduced
- **Fails if:** a finding is reported without a file, line and traced path

## 🚶 Step-by-Step Checklist
- [ ] Step 1: Read the resolver files: composed-effect-resolver.ts (about 65% unread), selection-context.ts, resolve-bag.ts, search-deck, put-under, reveal-and-route -> target: findings note
- [ ] Step 2: Read target-analysis.ts, target-resolver.ts, optional-skip-analysis.ts and resolve-variable-amount.ts -> target: findings note
- [ ] Step 3: Trace whether public logs carry IDs of cards chosen from a hand (resolve-effect.ts:451, resolve-bag.ts:255), up to the app -> target: findings note
- [ ] Step 4: Read project-board.ts:990-1242, client-engine.ts, security.ts, persistence.ts, replay.ts and lorcana-server-adapter -> target: findings note
- [ ] Step 5: Check the lockfile, patches and ci-check.sh, and look for tests that cannot fail -> target: findings note
- [ ] Step 6: Reproduce the findings and file a bug for each -> target: roadmap items
- [ ] Step 7: Fix: Lorcana: playerTargets on resolveBag skips every target check, so a hand-built move can put any card into an inkwell -> target: TBD
- [ ] Step 8: Fix: Lorcana: an opposing character can fill the "your own character" cost slot and the payoff still happens (Hades - Fast Talker, Teeth and Ambitions, Divebomb) -> target: TBD
- [ ] Step 9: Fix: Lorcana: an opponent can choose a mode marked illegal and avoid the whole effect (Lucifer - Cunning Cat, Do You Want to Build A Snowman?) -> target: TBD
- [ ] Step 10: Fix: Lorcana: declining an optional reveal at the prompt and declining it with the play give different results (We Know the Way, Charles Muntz) -> target: TBD
- [ ] Step 11: Fix: Lorcana: Kakamora - Pirate Chief deals no damage when its player has no deck and no hand -> target: TBD

## 🐞 Found during build

- Step 7: Lorcana: playerTargets on resolveBag skips every target check, so a hand-built move can put any card into an inkwell (2026-12-24) — observed: MEDIUM-HIGH, reproduced by the v0.8.3 resolver review on 3ed6ab535. resolve-bag.ts:688 validates only params.targets; resolve-bag.ts:1340-1347 appends the unchecked params.playerTargets to the card targets; put-into-inkwell-effect.ts:242-244 returns them unfiltered. Bellwether - Highly Qualified (014/159) moves a Warded cost 9 character, two cards, or a card in your discard. Pleakley - Scientific Expert (006/144) takes an opposing Warded character. Needs a hand-built move.
- Step 8: Lorcana: an opposing character can fill the "your own character" cost slot and the payoff still happens (Hades - Fast Talker, Teeth and Ambitions, Divebomb) (2026-12-24) — observed: HIGH, reproduced by the v0.8.3 resolver review on 3ed6ab535. target-analysis.ts:2097-2150 accepts an id that is legal for any one slot; at resolution the own-character step drops the opposing id and the next step still runs. Hades - Fast Talker (007/052), Madame Medusa - Deceiving Partner (008/047), Scar - Heartless Hunter (006/127), Teeth and Ambitions (002/130), Divebomb (003/128). Needs a hand-built move; the step-by-step prompt rejects it.
- Step 9: Lorcana: an opponent can choose a mode marked illegal and avoid the whole effect (Lucifer - Cunning Cat, Do You Want to Build A Snowman?) (2026-12-24) — observed: MEDIUM, reproduced by the v0.8.3 resolver review on 3ed6ab535. The prompt marks the option legal: false, but resolve-bag.ts:769-775 and resolve-effect.ts only check that the option exists; composed-effect-resolver.ts:2322-2331 then does nothing and reports success. CR 1.7.7.
- Step 10: Lorcana: declining an optional reveal at the prompt and declining it with the play give different results (We Know the Way, Charles Muntz) (2026-12-24) — observed: LOW, reproduced by the v0.8.3 resolver review on 3ed6ab535. reveal-and-route-effect.ts:186-235 applies the fallback only when the optional is answered at once. We Know the Way (005/061): declined at the prompt the revealed card stays on the deck; declined with the play it goes to hand. Charles Muntz - Obsessive Explorer (013/162) leaves Kevin on top without asking top or bottom.
- Step 11: Lorcana: Kakamora - Pirate Chief deals no damage when its player has no deck and no hand (2026-12-24) — observed: LOW, reproduced by the v0.8.3 resolver review on 3ed6ab535. composed-effect-resolver.ts:1743-1763 stops the sequence when the controller has nothing to discard, which also drops the "otherwise deal 1 damage" step (006/172). CR 1.2.3.
