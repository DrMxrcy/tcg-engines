---
id: 287
title: Lorcana: some viewers miss a public reveal, and a private look at the inkwell lasts too long
type: bug
version: 0.8.4
status: done
created: 2026-12-24
---

# 🐛 Plan 287: Lorcana: some viewers miss a public reveal, and a private look at the inkwell lasts too long
> Type: bug · Target: v0.8.4

## 🔍 Symptom & Reproduction
- **Observed:** Found by the 2026-12-24 bug hunt (hidden information), reproduced on fivem at ink/app 890e74980; paths under lorcana-engine/src. The filtered view never holds the faceup top cards of Merlin's Cottage or Roz (view-filter.ts:61). Spectators do not see the cards of Thomas O'Malley - Savvy Vagabond (reveal-tops-highest-cost-to-hand-effect.ts:37 names the players only). After Pongo - Dear Old Dad the owner still sees both ink cards until the turn ends (reveal-inkwell-effect.ts:56).
- **Expected:** Faceup deck tops (Merlin's Cottage, Roz - Always Watching) and Thomas O'Malley's reveal reach every viewer, spectators included. Pongo's look ends with the effect.
- **Repro steps:** Read the filtered view with Merlin's Cottage in play (no top card), a spectator's view after Thomas O'Malley quests (no card), and your own view later in the turn after Pongo's look (still shows the ink).

## 🩺 Root Cause
- **Culprit:** view-filter.ts knows no card text; reveal-tops-highest-cost-to-hand-effect.ts revealed to the player list only; reveal-inkwell-effect.ts opened the private window without an expiry.
- **Why:** Each reveal was built for the players' boards and not for filtered views and spectators.

## ✅ Acceptance
- **Passes when:** the three cases show exactly the public cards, and Pongo's window closes in the same turn
  > accepted: 2026-12-24 6a964ddf7, 1ce84af90: Merlin's Cottage, Thomas O'Malley and Pongo tests
- **Passes when:** one new test per case fails on the old code and passes on the fix
  > accepted: 2026-12-24 one test per case, each failing on the old code and passing on the fix
- **Fails if:** a deck card other than the top one becomes visible

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: three new card tests, each first failing (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: ink/app 6a964ddf7, 1ce84af90 (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: bld84 (fivem) at 35bdfceb1: types clean, lorcana-engine 1913/0, lorcana-cards 12146/0, lorcana-server-adapter 54/0, fmt and lint clean (2026-12-24)
