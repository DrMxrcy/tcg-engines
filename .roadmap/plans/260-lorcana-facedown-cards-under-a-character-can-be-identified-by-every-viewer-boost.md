---
id: 260
title: Lorcana: facedown cards under a character can be identified by every viewer (Boost)
type: bug
version: 0.8.4
status: done
created: 2026-12-24
bugsFound: 329
---

# 🐛 Plan 260: Lorcana: facedown cards under a character can be identified by every viewer (Boost)
> Type: bug · Target: v0.8.4

## 🔍 Symptom & Reproduction
- **Observed:** Found by the plan 249 review, .roadmap/notes/review-2026-12-22/v0.8.3-uncovered-parts.md. B5, reproduced. limbo is a public faceup zone in runtime-zone-config.ts:102, so filterMatchView keeps the ids of cards with underFacedown, and cardsMaps names them. CR 8.4.2: nobody may look at them. The app scrubs them.
- **Expected:** Every viewer sees that a card is facedown under a character and how many there are, but not which card it is, its owner included (CR 8.4.2). Whoever must choose such a card can still answer.
- **Repro steps:** Boost Jiminy Cricket - Ghost of Christmas Past and read the filtered view as any viewer: limbo and cardsUnder hold the real card id.

## 🩺 Root Cause
- **Culprit:** view-filter.ts filterPublicZoneCards treated limbo as a public faceup zone, whatever the card metadata said.
- **Why:** Facedown cards under a card share the limbo zone with action cards being played, which are public.

## ✅ Acceptance
- **Passes when:** no filtered view or board names a facedown card under a card, except in the prompt of the player choosing among such cards
  > accepted: 2026-12-24 eb6684e6a, a4ed2d639, 35bdfceb1. independent verifier (sonnet, fresh context) at 9f55852f6 found that a filtered view could no longer answer Visiting Christmas Past or quest with Willie, and that ISMCTS misjudged the choice; all three fixed with tests
- **Passes when:** facedown-under-visibility.test.ts fails on the old code and passes on the fix, including play from a player's own filtered view
  > accepted: 2026-12-24 facedown-under-visibility.test.ts: 4 tests fail on d7105382a, and the 2 own-view tests plus the ISMCTS test fail without a4ed2d639
- **Fails if:** a faceup character under a shifted character is hidden, or a player cannot act from their own view

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: facedown-under-visibility.test.ts, first failing on the old source (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: ink/app eb6684e6a, a4ed2d639, 35bdfceb1 (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: bld84 (fivem) at 35bdfceb1: types clean, lorcana-engine 1913/0, lorcana-cards 12146/0, lorcana-server-adapter 54/0, fmt and lint clean (2026-12-24)

## ⚖️ Rulings

- **Ruling (2026-12-24, agent):** A card offered in a player's own open prompt keeps its id in that player's filtered view, with facedown metadata only. The prompt already carries the id, so nothing new is shown; opaque ids in prompts would need a translation step on the server.
