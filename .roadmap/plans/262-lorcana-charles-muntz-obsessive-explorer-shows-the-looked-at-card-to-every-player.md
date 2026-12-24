---
id: 262
title: Lorcana: Charles Muntz - Obsessive Explorer shows the looked-at card to every player
type: bug
version: 0.8.4
status: done
created: 2026-12-24
---

# 🐛 Plan 262: Lorcana: Charles Muntz - Obsessive Explorer shows the looked-at card to every player
> Type: bug · Target: v0.8.4

## 🔍 Symptom & Reproduction
- **Observed:** Found by the plan 249 review, .roadmap/notes/review-2026-12-22/v0.8.3-uncovered-parts.md. reveal-and-route-effect.ts opens a reveal to all; the card says to look at the top card. Read, not run.
- **Expected:** The card says "look at the top card": only its controller sees the card. The others learn it only if it is Kevin and is taken, since the text reveals that one.
- **Repro steps:** Quest with Charles Muntz - Obsessive Explorer and read the opponent's view: a reveal window to all names the top card.

## 🩺 Root Cause
- **Culprit:** The card used the reveal-and-route effect, which always opens a public reveal.
- **Why:** The effect fits "reveal the top card" texts; this text is a private look with an optional reveal.

## ✅ Acceptance
- **Passes when:** opponents and spectators cannot tell which card was looked at, or what it was when it is not taken
  > accepted: 2026-12-24 8cc37922a, 9f55852f6: Charles Muntz tests, 2 and 3 players. independent verifier (sonnet, fresh context) at 9f55852f6: item holds
- **Passes when:** the Charles Muntz tests fail on the old code and pass on the fix
  > accepted: 2026-12-24 Charles Muntz tests: 13 fail on d7105382a, all pass on the fix
- **Fails if:** Kevin cannot be taken, or the lore and top or bottom choices change

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: 13 failing tests on the old source (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: ink/app 8cc37922a, 9f55852f6 (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: bld84 (fivem) at 35bdfceb1: types clean, lorcana-engine 1913/0, lorcana-cards 12146/0, lorcana-server-adapter 54/0, fmt and lint clean (2026-12-24)
