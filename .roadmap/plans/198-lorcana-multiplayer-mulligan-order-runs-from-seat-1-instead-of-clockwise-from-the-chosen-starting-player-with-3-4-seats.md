---
id: 198
title: Lorcana multiplayer: mulligan order runs from seat 1 instead of clockwise from the chosen starting player with 3-4 seats
type: bug
version: 0.5.0
status: done
created: 2026-12-20
---

# 🐛 Plan 198: Lorcana multiplayer: mulligan order runs from seat 1 instead of clockwise from the chosen starting player with 3-4 seats
> Type: bug · Target: v0.5.0

## 🔍 Symptom & Reproduction
- **Observed:** Found in the FEAT-151 lane: choose-who-goes-first.ts sets pendingMulligan to the chosen player, then the others in seat order, not in turn order from the starting player (CR 2.2.2). Example: 4 seats, player three starts: order should be 3, 4, 1, 2. 2-player unaffected.
- **Expected:** Mulligans go from the starting player in turn order (CR 2.2.2, 2.2.2.2).
- **Repro steps:** 4 seats, player three chosen to start: mulligan queue.

## 🩺 Root Cause
- **Culprit:** choose-who-goes-first.ts built [chosen, ...other seats in seat order]
- **Why:** the queue was not rotated to start at the chosen player

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-20 3 seats [two, three, one], 4 seats [three, four, one, two], mulligans pass in that order
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-20 before 2 fail, after 30 setup tests pass
- **Fails if:** 2-player setup changes

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: 2 tests before: Expected [three, four, one, two] Received [three, one, two, four] (4 pass 2 fail); ink/app 9950d3fd3 (2026-12-20)
- [x] Step 2: Apply the fix
  > evidence: seat list rotated to the chosen player (fallback for a chosen player outside the list); lane executor; parent self-review (setup move only, 2-player fuzz 200/200 identical) (2026-12-20)
- [x] Step 3: Verify suite is green
  > evidence: fivem at ink/app 9950d3fd3: engine 1746 pass / 1 fail (baseline); cards 11815 pass / 7 fail (generate-legacy-card-map, baseline); check-types 0 errors; 4-seat pod 200/200 and 3-seat 300/300 winners (GATE: PASS) (2026-12-20)
