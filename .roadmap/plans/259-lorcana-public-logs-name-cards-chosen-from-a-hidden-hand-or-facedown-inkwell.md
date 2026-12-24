---
id: 259
title: Lorcana: public logs name cards chosen from a hidden hand or facedown inkwell
type: bug
version: 0.8.4
status: done
created: 2026-12-24
---

# 🐛 Plan 259: Lorcana: public logs name cards chosen from a hidden hand or facedown inkwell
> Type: bug · Target: v0.8.4

## 🔍 Symptom & Reproduction
- **Observed:** Found by the plan 249 review, .roadmap/notes/review-2026-12-22/v0.8.3-uncovered-parts.md. B1-B4, reproduced. move-log-factory.ts:1396 lists cards put on the bottom from a hand (Genie - Wonderful Trickster, King Candy - Sweet Abomination); resolve-effect.ts:353 names the two cards Hypnotic Deduction puts on top; buildResolveEffectMoveLog keeps the targets of a card inked facedown (Fishbone Quill); resolve-bag.ts:255 names the ink card Minnie Mouse - Urban Visionary returns when targets come in one move. The app masks these ids, so check its card-id-mask.ts before changing the message shape.
- **Expected:** A public log entry names a card only when every player may know which card it is (CR 7.2.2, 7.5.4). Otherwise it gives a count, and the player who made the choice gets the names privately.
- **Repro steps:** Resolve Genie - Wonderful Trickster or King Candy - Sweet Abomination and read the public log as the opponent: it lists the cards put on the bottom from the hand.

## 🩺 Root Cause
- **Culprit:** move-log-factory.ts and the resolve log entries copied the chosen card ids into PUBLIC entries without asking where the cards were or went.
- **Why:** No step between building a log entry and publishing it checked who could see the cards it names.

## ✅ Acceptance
- **Passes when:** public entries for hidden cards carry a count, and only the chooser gets the names
  > accepted: 2026-12-24 31825f4f5: hidden-choice-logs.test.ts, counts for the public and names for the chooser, 2 and 3 players. independent verifier (sonnet, fresh context) at 9f55852f6: 250 two-player and 60 three-player bot games, no private card in a public log
- **Passes when:** the log privacy tests fail on the old code and pass on the fix
  > accepted: 2026-12-24 Test files of 9f55852f6 run against the source of d7105382a on fivem: 30 card tests and 1 engine test fail. On the fix: 39/0 and 23/0; the 10 public log tests are among the failures
- **Fails if:** a public choice (a card in play or in a discard) loses its name in the log

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: hidden-choice-logs.test.ts: 10 tests fail on the old source (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: ink/app 31825f4f5 (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: bld84 (fivem) at 35bdfceb1: types clean, lorcana-engine 1913/0, lorcana-cards 12146/0, lorcana-server-adapter 54/0, fmt and lint clean (2026-12-24)
