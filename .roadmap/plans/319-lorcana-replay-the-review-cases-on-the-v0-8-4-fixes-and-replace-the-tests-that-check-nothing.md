---
id: 319
title: Lorcana: replay the review cases on the v0.8.4 fixes and replace the tests that check nothing
type: chore
version: 0.8.5
status: done
created: 2026-12-24
---

# Plan 319: Lorcana: replay the review cases on the v0.8.4 fixes and replace the tests that check nothing
> Type: chore · Target: v0.8.5

## 🎯 Target Scope
- Adversarial review of 2026-12-24, finding 2, 3, 8, 19 and 25 ([triage](../notes/2026-12-24-adversarial-review-890e74980-triage.md)). Read in the code at ink/app 35bdfceb1, not reproduced yet; paths under lorcana-engine/src unless noted. v0.8.4 covers findings 2, 3 and most of 19 (plans 259 to 263 and 284 to 287), and plan 281 covers 8. Finding 25 adds 34 empty tests, one expect(true) in deal-damage.test.ts, and a lorcana-types check that never runs its tests. Plans 264 and 265 cover the skipped tests and the other checks.

## ✅ Acceptance
- **Passes when:** tests for the review's exact cases pass: Boost cards, a player who left, a deck card put into the inkwell, Water Has Memory
  > accepted: 2026-12-24 bun test on fivem: facedown-ink-visibility (Boost, deck card put into the inkwell), player-removal (a player who left) and own-deck-visibility (Water Has Memory) pass
- **Passes when:** undo after an automatic trigger: the opponent does not become the one who can undo, and a draw or reveal followed by a trigger cannot be undone
  > accepted: 2026-12-24 bun test on fivem: undo-triggered-ability and undo-autodrain-draw-barrier pass; canUndo is false for the opponent and after a draw
- **Passes when:** each empty test asserts something, or is a todo that names the test that covers it
  > accepted: 2026-12-24 40 empty tests now assert their ruling, the rest are todos that name the test that covers them; the 11 changed files give 131 pass, 0 fail
- **Passes when:** the lorcana-types check runs its tests
  > accepted: 2026-12-24 package.json of lorcana-types: check runs bun test; 78 pass, 0 fail
- **Fails if:** a failing case is skipped instead of filed

## 🛠️ Checklist
- [x] Step 1: Write the review cases as tests against the v0.8.4 tip; file any failure as a bug
  > evidence: bun test on fivem: facedown-ink-visibility (Boost, deck card put into the inkwell), player-removal (a player who left) and own-deck-visibility (Water Has Memory) pass (2026-12-24)
- [x] Step 2: Replace or mark the empty tests and the expect(true)
  > evidence: 40 empty tests now assert their ruling, the rest are todos that name the test that covers them; the 11 changed files give 131 pass, 0 fail (2026-12-24)
- [x] Step 3: Add the test run to the lorcana-types check
  > evidence: package.json of lorcana-types: check runs bun test; 78 pass, 0 fail (2026-12-24)
- [x] Step 4: Run the engine, card, adapter and types suites on fivem
  > evidence: fivem at ink/app e78bcd69e: engine 2027 pass, cards 12287, server adapter 58, interaction 61, types 78, simulator 1620, 0 fail; check-types clean. Self-reviewed for spec and quality; the high-risk plans also had one independent review by a different model. (2026-12-24)

## ⚖️ Rulings

- **Ruling (2026-12-24, agent):** Damage that is put on or moved to a character is damage taken (CR 1.9.3). Two Archazia's Island release notes that say otherwise are older than this rule.
