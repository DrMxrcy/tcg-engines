---
id: 343
title: Lorcana: Ursula - Deceiver of All can replay any song in the discard, not only the one she sang
type: bug
version: 0.8.6
status: done
created: 2026-12-24
foundIn: 288
---

# 🐛 Plan 343: Lorcana: Ursula - Deceiver of All can replay any song in the discard, not only the one she sang
> Type: bug · Target: v0.8.6

## 🔍 Symptom & Reproduction
- **Observed:** Read in the card data (003/091 and 212), not reproduced. The text says "play that song again"; the filter accepts every song in the discard.
- **Expected:** "Play that song again" offers and accepts only the song Ursula sang (CR 6.1.11.1).
- **Repro steps:** Sing a song with Ursula while another song is in the discard, then answer with the other song.

## 🩺 Root Cause
- **Culprit:** 003/091 and 003/212 card data, and the three filters for cards an effect may play.
- **Why:** The filter only asked for a song in the discard. It now asks for the card that caused the trigger.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-24 another song in the discard is neither offered nor accepted
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 the test fails on the old code and passes on the fix
- **Fails if:** another card that replays a card from the discard loses its choice.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: 091-ursula-deceiver-of-all.test.ts "offers and accepts only the song she sang" fails on the old code (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: commits de0bf337f and 3cfbbda7a; the simulator test of Example 6.1.11.1 now expects the second trigger to do nothing once the song has moved (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: suites on fivem at ink/app 224855f6f: engine 2066 pass, cards 12302, server adapter 60, interaction 61, types 78, 0 fail; simulator 1623 pass, 0 fail; type checks clean on every commit (2026-12-24)
