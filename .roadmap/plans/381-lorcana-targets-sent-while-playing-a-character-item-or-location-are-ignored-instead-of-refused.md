---
id: 381
title: Lorcana: targets sent while playing a character, item or location are ignored instead of refused
type: bug
version: 0.8.10
status: done
created: 2026-12-25
---

# 🐛 Plan 381: Lorcana: targets sent while playing a character, item or location are ignored instead of refused
> Type: bug · Target: v0.8.10

## 🔍 Symptom & Reproduction
- **Observed:** Release review of v0.8.9: playCard for a card that is not an action accepts any targets, also ids that do not exist. They have no effect and do not count as chosen. Same on 2c87370d2.
- **Expected:** Targets sent with a character, an item or a location change nothing and tell nothing.
- **Repro steps:** guesses-while-playing.test.ts, "targets sent with a character": none, own, hidden and unknown ids.

## 🩺 Root Cause
- **Culprit:** None: the targets are not read.
- **Why:** Refusing them breaks 23 tests of 10 cards that send such targets, and refusing only unknown ids would tell where a card is. The behaviour stays and a test now holds it in place.

## ✅ Acceptance
- **Passes when:** targets of any kind sent with a character lead to the same state as none
  > accepted: 2026-12-25 none, own, hand, deck and unknown ids give the same state
- **Passes when:** a test holds that behaviour in place (no engine change, so it passes on the old code too)
  > accepted: 2026-12-25 guesses-while-playing.test.ts, "targets sent with a character": pass
- **Fails if:** any suite failure, or two kinds of targets that lead to different states or refusals

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: guesses-while-playing.test.ts, "targets sent with a character": pass; engine 2123/0, cards 12370/0, adapter 60/0, interaction 61/0, types 78/0, type checks clean at c64680299; independent verifier (sonnet) CONFIRMED after one round of fixes; spec pass was self-review (2026-12-25)
- [x] Step 2: Apply the fix
  > evidence: guesses-while-playing.test.ts, "targets sent with a character": pass; engine 2123/0, cards 12370/0, adapter 60/0, interaction 61/0, types 78/0, type checks clean at c64680299; independent verifier (sonnet) CONFIRMED after one round of fixes; spec pass was self-review (2026-12-25)
- [x] Step 3: Verify suite is green
  > evidence: guesses-while-playing.test.ts, "targets sent with a character": pass; engine 2123/0, cards 12370/0, adapter 60/0, interaction 61/0, types 78/0, type checks clean at c64680299; independent verifier (sonnet) CONFIRMED after one round of fixes; spec pass was self-review (2026-12-25)

## ⚖️ Rulings

- **Ruling (2026-12-25, agent):** Targets sent with a card that is not an action stay ignored. Refusing them breaks 23 tests of 10 cards, and refusing only unknown ids would tell where a card is.
- **Ruling (2026-12-25, owner):** The owner approves the rulings above (2026-12-25). They are choices of the engine, not card rules, so there is no official answer to compare them with.
