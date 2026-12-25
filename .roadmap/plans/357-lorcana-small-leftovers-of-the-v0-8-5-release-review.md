---
id: 357
title: Lorcana: small leftovers of the v0.8.5 release review
type: chore
version: 0.8.6
status: done
created: 2026-12-24
---

# Plan 357: Lorcana: small leftovers of the v0.8.5 release review
> Type: chore · Target: v0.8.6

## 🎯 Target Scope & Boundaries
- **Core objective:** close or drop each small point: (1) a deck owner named "__proto__" gets no cards instead of an error (fromDeckToCardInstances.ts:41); (2) in a game saved by v0.8.4, a new "loses keyword" can be ignored until the turn ends, because an expired one is still stored (temporary-effects.ts:326); (3) release note 1.1.b, a replaced first effect of "if you do", has no test; (4) the bot does not count a drying character that may quest this turn (strategy/common.ts).
- **Out of scope:** new features.

## 🏗️ Architectural Blueprint
- **Files to create:** none
- **Files to modify:** the files named above
- **Schema/interface changes:** none
- **Downstream impact:** to be decided per point

## ✅ Acceptance
- **Passes when:** each of the four points has a test and a fix, or a note why it is dropped
  > accepted: 2026-12-24 (1) fromDeckToCardInstances.test.ts, (2) lose-keyword.test.ts, (3) archazias-island-set-007.test.ts 1.1.b and 099-mickey-mouse-minnie-mouse-adventuring-duo.test.ts, (4) bot-offers.test.ts for every strategy; each fails on the old code and passes on the fix
- **Passes when:** the engine, card and simulator suites are green
  > accepted: 2026-12-24 suites on fivem at ink/app 224855f6f: engine 2066 pass, cards 12302, server adapter 60, interaction 61, types 78, 0 fail; simulator 1623 pass, 0 fail; type checks clean on every commit
- **Fails if:** a point is closed without a test or a reason

## 🚶 Step-by-Step Checklist
- [x] Step 1: Decide and fix each point, tests first
  > evidence: commits c85ca6a87, 224855f6f and 4f68d3341; the independent review found that a quest another card allows was still missed, fixed with a test for every strategy (2026-12-24)
- [x] Step 2: Run the suites on fivem
  > evidence: suites on fivem at ink/app 224855f6f: engine 2066 pass, cards 12302, server adapter 60, interaction 61, types 78, 0 fail; simulator 1623 pass, 0 fail; type checks clean on every commit (2026-12-24)
- [x] Step 3: Fix: Lorcana: a banish that is replaced still counts as a banish -> target: TBD
  > evidence: commits d62bac5b1 and ffb309c04; the independent review found that the inkwell did not trigger or show in the log, fixed with a test for an effect and a challenge (2026-12-24)

## 🐞 Found during build

- Step 3: Lorcana: a banish that is replaced still counts as a banish (2026-12-24) — observed: Found by the test for release note 1.1.b: Mickey Mouse & Minnie Mouse - Adventuring Duo go to the inkwell instead, but "whenever a character is banished", the record of the turn and "if you do" still counted a banish. CR 6.5.4: an event that is replaced never happens.

## ⚖️ Rulings

- **Ruling (2026-12-24, agent):** A banish that is replaced ("put them into your inkwell instead") is not a banish: nothing that follows a banish happens, and the card being put into the inkwell triggers and is logged in its place (CR 6.5.4). A card that returns to hand "when banished" was banished. An empty-list check for prompts that are not optional (left over from plan 297) is dropped: no case was found that fails without it.
- **Ruling (2026-12-24, agent):** Release review: when a card goes from play into an inkwell with cards under it, each card counts, triggers and is logged separately (CR 7.5.2, 8.10.7). The cards that go together do not trigger each other, and a card that was facedown under another stays unnamed (commits b135f084d and 93bf3d767). This also holds for effects that put a character into an inkwell.
