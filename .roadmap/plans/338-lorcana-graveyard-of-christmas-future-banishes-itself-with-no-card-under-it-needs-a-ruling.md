---
id: 338
title: Lorcana: Graveyard of Christmas Future banishes itself with no card under it (needs a ruling)
type: bug
version: 0.8.5
status: done
created: 2026-12-24
foundIn: 279
---

# 🐛 Plan 338: Lorcana: Graveyard of Christmas Future banishes itself with no card under it (needs a ruling)
> Type: bug · Target: v0.8.5

## 🔍 Symptom & Reproduction
- **Observed:** Found by the v0.8.4 release review. It is unclear whether it may be banished when nothing is under it. Settle the ruling first.
- **Expected:** at the start of your turn the location may be banished with no card under it, as today.
- **Repro steps:** start your turn with Graveyard of Christmas Future - Lonely Resting Place in play and nothing under it, and accept ANOTHER CHANCE.

## 🩺 Root Cause
- **Culprit:** none. The current behaviour is right.
- **Why:** the Comprehensive Rules glossary ("discard") lets a player discard a hand of 0 cards, so "all cards" can be none. The step "put all cards from under this location into your hand" is then done, and "if you do" is met. This is a reading by analogy: no ruling on the card itself was found.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-24 Settled by the ruling: the banish is right. 135-graveyard-of-christmas-future test now covers it, 5 pass
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 Not applicable: no fix was needed, so the new test passes on both versions (5 pass on each)
- **Fails if:** the location is banished while cards stay under it

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: Not applicable: no fix was needed, so the new test passes on both versions (5 pass on each) (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: Settled by the ruling: the banish is right. 135-graveyard-of-christmas-future test now covers it, 5 pass (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: fivem at ink/app e78bcd69e: engine 2027 pass, cards 12287, server adapter 58, interaction 61, types 78, simulator 1620, 0 fail; check-types clean. Self-reviewed for spec and quality; the high-risk plans also had one independent review by a different model. (2026-12-24)

## ⚖️ Rulings

- **Ruling (2026-12-24, agent):** No change: the location may be banished with no card under it. "All" can be none, as a hand of 0 cards can be discarded (CR glossary, discard). No ruling on the card itself was found; the owner can overrule this.
- **Ruling (2026-12-25, owner):** The owner leans to no change: the location may be banished with no card under it. No answer for the card was found in the Winterspell release notes, the rules, on the web or in the searches made on the official Discord server (2026-12-25; the search there was not finished).
- **Ruling (2026-12-25, agent):** Discord check finished 2026-12-25: nobody asked about this card. Two staff answers on close cases (0 cards still counts as done) support the current behaviour.
