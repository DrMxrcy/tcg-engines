---
id: 249
title: Lorcana: review the engine parts the 2026-12-22 adversarial review did not cover
type: chore
version: 0.8.3
status: done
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
  > accepted: 2026-12-24 .roadmap/notes/review-2026-12-22/v0.8.3-uncovered-parts.md: table "Files read" names each file with its result
- **Passes when:** every HIGH or MEDIUM finding has a test that fails on fivem, or is marked as not reproduced
  > accepted: 2026-12-24 .roadmap/notes/review-2026-12-22/v0.8.3-uncovered-parts.md: each HIGH or MEDIUM finding is marked reproduced, with a test on fivem for the fixed ones (illegal-answers.test.ts and the card tests) and items 259, 260, 264 to 267 for the rest
- **Fails if:** a finding is reported without a file, line and traced path

## 🚶 Step-by-Step Checklist
- [x] Step 1: Read the resolver files: composed-effect-resolver.ts (about 65% unread), selection-context.ts, resolve-bag.ts, search-deck, put-under, reveal-and-route -> target: findings note
  > evidence: .roadmap/notes/review-2026-12-22/v0.8.3-uncovered-parts.md: reviewer A read the resolver files in full on 3ed6ab535, findings A1-A5 (2026-12-24)
- [x] Step 2: Read target-analysis.ts, target-resolver.ts, optional-skip-analysis.ts and resolve-variable-amount.ts -> target: findings note
  > evidence: .roadmap/notes/review-2026-12-22/v0.8.3-uncovered-parts.md: reviewer A read the four files, finding A2 (2026-12-24)
- [x] Step 3: Trace whether public logs carry IDs of cards chosen from a hand (resolve-effect.ts:451, resolve-bag.ts:255), up to the app -> target: findings note
  > evidence: .roadmap/notes/review-2026-12-22/v0.8.3-uncovered-parts.md: findings B1-B4 traced from the engine log to the app's mask (card-id-mask.ts, by reading); filed as 259 (2026-12-24)
- [x] Step 4: Read project-board.ts:990-1242, client-engine.ts, security.ts, persistence.ts, replay.ts and lorcana-server-adapter -> target: findings note
  > evidence: .roadmap/notes/review-2026-12-22/v0.8.3-uncovered-parts.md: findings B5-B8; B7 fixed in 2d56f0105, the others filed as 260, 261, 263 (2026-12-24)
- [x] Step 5: Check the lockfile, patches and ci-check.sh, and look for tests that cannot fail -> target: findings note
  > evidence: .roadmap/notes/review-2026-12-22/v0.8.3-uncovered-parts.md: 1,163 lockfile entries all with sha512, patch applied, ci-check.sh passes failures through; tests that cannot fail filed as 264, dead checks as 265 (2026-12-24)
- [x] Step 6: Reproduce the findings and file a bug for each -> target: roadmap items
  > evidence: Findings filed as 259 to 267 for v0.8.4, or fixed here (2026-12-24)
- [x] Step 7: Fix: Lorcana: playerTargets on resolveBag skips every target check, so a hand-built move can put any card into an inkwell -> target: TBD
  > evidence: illegal-answers.test.ts: the Bellwether case fails on the old code and passes; fix 6fed6d272. fivem, ink/app 3d2f35f09: engine 1907 pass 0 fail, cards 12093 pass 0 fail, adapter 54 pass 0 fail, types 0 errors, format and lint clean (2026-12-24)
- [x] Step 8: Fix: Lorcana: an opposing character can fill the "your own character" cost slot and the payoff still happens (Hades - Fast Talker, Teeth and Ambitions, Divebomb) -> target: TBD
  > evidence: illegal-answers.test.ts: Hades, Medusa, Scar, Teeth and Ambitions, Divebomb fail on the old code and pass; fixes 6fed6d272 and c118b4496. fivem, ink/app 3d2f35f09: engine 1907 pass 0 fail, cards 12093 pass 0 fail, adapter 54 pass 0 fail, types 0 errors, format and lint clean (2026-12-24)
- [x] Step 9: Fix: Lorcana: an opponent can choose a mode marked illegal and avoid the whole effect (Lucifer - Cunning Cat, Do You Want to Build A Snowman?) -> target: TBD
  > evidence: illegal-answers.test.ts: Lucifer and Snowman fail on the old code and pass; Anna two-step case added; fixes 6fed6d272 and 3d2f35f09. fivem, ink/app 3d2f35f09: engine 1907 pass 0 fail, cards 12093 pass 0 fail, adapter 54 pass 0 fail, types 0 errors, format and lint clean (2026-12-24)
- [x] Step 10: Fix: Lorcana: declining an optional reveal at the prompt and declining it with the play give different results (We Know the Way, Charles Muntz) -> target: TBD
  > evidence: We Know the Way and Charles Muntz tests fail on the old code and pass; fix 984b38f03. fivem, ink/app 3d2f35f09: engine 1907 pass 0 fail, cards 12093 pass 0 fail, adapter 54 pass 0 fail, types 0 errors, format and lint clean (2026-12-24)
- [x] Step 11: Fix: Lorcana: Kakamora - Pirate Chief deals no damage when its player has no deck and no hand -> target: TBD
  > evidence: Refuted, see the ruling; the Kakamora test passes on the old and the new code. fivem, ink/app 3d2f35f09: engine 1907 pass 0 fail, cards 12093 pass 0 fail, adapter 54 pass 0 fail, types 0 errors, format and lint clean (2026-12-24)

## 🐞 Found during build

- Step 7: Lorcana: playerTargets on resolveBag skips every target check, so a hand-built move can put any card into an inkwell (2026-12-24) — observed: MEDIUM-HIGH, reproduced by the v0.8.3 resolver review on 3ed6ab535. resolve-bag.ts:688 validates only params.targets; resolve-bag.ts:1340-1347 appends the unchecked params.playerTargets to the card targets; put-into-inkwell-effect.ts:242-244 returns them unfiltered. Bellwether - Highly Qualified (014/159) moves a Warded cost 9 character, two cards, or a card in your discard. Pleakley - Scientific Expert (006/144) takes an opposing Warded character. Needs a hand-built move.
- Step 8: Lorcana: an opposing character can fill the "your own character" cost slot and the payoff still happens (Hades - Fast Talker, Teeth and Ambitions, Divebomb) (2026-12-24) — observed: HIGH, reproduced by the v0.8.3 resolver review on 3ed6ab535. target-analysis.ts:2097-2150 accepts an id that is legal for any one slot; at resolution the own-character step drops the opposing id and the next step still runs. Hades - Fast Talker (007/052), Madame Medusa - Deceiving Partner (008/047), Scar - Heartless Hunter (006/127), Teeth and Ambitions (002/130), Divebomb (003/128). Needs a hand-built move; the step-by-step prompt rejects it.
- Step 9: Lorcana: an opponent can choose a mode marked illegal and avoid the whole effect (Lucifer - Cunning Cat, Do You Want to Build A Snowman?) (2026-12-24) — observed: MEDIUM, reproduced by the v0.8.3 resolver review on 3ed6ab535. The prompt marks the option legal: false, but resolve-bag.ts:769-775 and resolve-effect.ts only check that the option exists; composed-effect-resolver.ts:2322-2331 then does nothing and reports success. CR 1.7.7.
- Step 10: Lorcana: declining an optional reveal at the prompt and declining it with the play give different results (We Know the Way, Charles Muntz) (2026-12-24) — observed: LOW, reproduced by the v0.8.3 resolver review on 3ed6ab535. reveal-and-route-effect.ts:186-235 applies the fallback only when the optional is answered at once. We Know the Way (005/061): declined at the prompt the revealed card stays on the deck; declined with the play it goes to hand. Charles Muntz - Obsessive Explorer (013/162) leaves Kevin on top without asking top or bottom.
- Step 11: Lorcana: Kakamora - Pirate Chief deals no damage when its player has no deck and no hand (2026-12-24) — observed: LOW, reproduced by the v0.8.3 resolver review on 3ed6ab535. composed-effect-resolver.ts:1743-1763 stops the sequence when the controller has nothing to discard, which also drops the "otherwise deal 1 damage" step (006/172). CR 1.2.3.

## ⚖️ Rulings

- **Ruling (2026-12-24, agent):** Step 11 is refuted. Kakamora - Pirate Chief says "discard a card to deal 1 damage". In "[A] to [B]", B does not happen when A cannot be done (CR 6.1.5.1), so no damage with nothing to discard is right. A test now pins it.
- **Ruling (2026-12-24, agent):** Step 9, final rule: a mode that cannot be done is refused, except when no mode can be done, when it is one half of an "[A] or [B]" whose other half can be done (the resolver takes that half, CR 6.1.5.2), or when it only asks something of the opponents (Anna - Diplomatic Queen against an empty hand).
- **Ruling (2026-12-24, agent):** An independent verifier (different model) checked 3ed6ab535..3d2f35f09 and reproduced one regression from 984b38f03: with Charles Muntz - Obsessive Explorer, taking Kevin while lore gain is prevented also asked about the next card of the deck. Fixed in ink/app 890e74980 with a test that fails on 3d2f35f09; the verifier did not re-check that fix. It found no other defect. Not run by it: the gateway-client, simulator-runtime and adapter tests (they passed in our own runs), and Fix-It Felix, Jr. beyond the existing tests.
