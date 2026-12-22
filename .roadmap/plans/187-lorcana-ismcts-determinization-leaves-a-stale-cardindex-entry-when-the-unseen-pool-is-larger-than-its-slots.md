---
id: 187
title: Lorcana: ISMCTS determinization leaves a stale cardIndex entry when the unseen pool is larger than its slots
type: bug
version: 0.7.0
status: done
created: 2026-12-20
---

# 🐛 Plan 187: Lorcana: ISMCTS determinization leaves a stale cardIndex entry when the unseen pool is larger than its slots
> Type: bug · Target: v0.7.0

## 🔍 Symptom & Reproduction
- **Observed:** Found in the v0.4.0 review (unconfirmed): automation/ismcts-policy.ts ~268-292 leaves cardIndex[previousId] pointing at a slot zone that no longer holds the card. Also document that the pool is the opponent's full unseen decklist (owners map), which is more than hand order.
- **Expected:** Every zone entry of a determinized copy names a zone that holds the card.
- **Repro steps:** Take one of the opponent's cards out of every zone, determinize for the other seat with five seeds and compare the card index with the zones (`ismcts-policy.test.ts`).

## 🩺 Root Cause
- **Culprit:** `sampleDeterminization` in `automation/ismcts-policy.ts`.
- **Why:** It cleared the metadata of a slot's previous card but not its zone entry, so a card that was not dealt again kept the old one. Only possible when an unseen card is outside every zone. The open-deck-list assumption is now written at the pool.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-22 ismcts-policy.test.ts: new test fails before, passes after; final gate on ink/app e0428a6c9 (fivem): engine 1874 pass/1 known fail, cards 11945 pass/7 known fail, adapter 52 pass, types clean; 2-player 1 of 200 games plays differently, 3/4-seat 500 of 500 games won without issues
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-22 ismcts-policy.test.ts: new test fails before, passes after
- **Fails if:** sampled decisions change for ordinary games, where every card is in a zone.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: ismcts-policy.test.ts: new test fails before, passes after (2026-12-22)
- [x] Step 2: Apply the fix
  > evidence: ece1d4f80 deletes the zone entry with the metadata (2026-12-22)
- [x] Step 3: Verify suite is green
  > evidence: final gate on ink/app e0428a6c9 (fivem): engine 1874 pass/1 known fail, cards 11945 pass/7 known fail, adapter 52 pass, types clean; 2-player 1 of 200 games plays differently, 3/4-seat 500 of 500 games won without issues (2026-12-22)
