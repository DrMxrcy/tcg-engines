---
id: 373
title: Lorcana: a client that knows only its own view refuses a few legal moves
type: bug
version: 0.8.9
status: planned
created: 2026-12-24
---

# 🐛 Plan 373: Lorcana: a client that knows only its own view refuses a few legal moves
> Type: bug · Target: v0.8.9

## 🔍 Symptom & Reproduction
- **Observed:** Found while building plan 370. The client checks a move on its own state before it sends it. There the other player's hand and deck are empty, so rules that count them give a wrong answer. A probe over both suites with clients on their own view found 9 legal moves refused, in tests of Tiana - Celebrating Princess and Gizmoduck - Duckburg Defender ("can't play actions" while a hand is empty), Pull the Lever! and Trust In Me (choice not legal), and Baloo - Carefree Bear (choiceIndex), and one card played out of limbo (CARD_INSTANCE_NOT_REGISTERED: hidden:limbo:player_one:0). Tests did not show it because their clients get the full state. The app does not use this client. The release review of v0.8.8 found more with `filterConnections` on: a quest with Ichabod Crane - Bookish Schoolmaster and 2 ink throws CARD_INSTANCE_NOT_REGISTERED: hidden:inkwell:player_one:0 when the client builds its board, also on a new sync; the exception leaves the server's broadcast loop, so later connections get no update; the opponent's hand is empty instead of facedown cards; and the player's own ink has slot ids. 3 of 40 bot games with such clients threw.
- **Expected:**
- **Repro steps:**

## 🩺 Root Cause
- **Culprit:**
- **Why:**

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** <previously green test or adjacent behavior breaks>

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify suite is green
