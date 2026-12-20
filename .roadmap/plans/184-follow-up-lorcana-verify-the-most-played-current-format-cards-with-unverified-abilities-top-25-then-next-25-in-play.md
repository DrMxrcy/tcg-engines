---
id: 184
title: Follow-up: Lorcana: verify the most-played current-format cards with unverified abilities, top 25 then next 25, in play-rate order — remaining steps
type: chore
version: 0.7.0
status: planned
created: 2026-12-20
follow_up_of: 130
---

# Plan 184: Follow-up: Lorcana: verify the most-played current-format cards with unverified abilities, top 25 then next 25, in play-rate order — remaining steps
> Type: chore · Target: v0.7.0 · Follow-up of #130

## 🎯 Target Scope & Boundaries
- **Core objective:** #130 was split by `retarget --split`: its ticked steps complete it in v0.4.0, the open ones moved here. Finish the step(s) carried over from #130 Lorcana: verify the most-played current-format cards with unverified abilities, top 25 then next 25, in play-rate order ([plan](130-lorcana-verify-the-most-played-current-format-cards-with-unverified-abilities-top-25-then-next-25-in-play-rate-order.md)); that plan's spec defines them.
- **Out of scope:** anything #130 already shipped.

## ✅ Acceptance
- **Passes when:** every step below is verified as #130's plan specifies.
- **Fails if:** a step is ticked before its verification actually ran.

## 🚶 Step-by-Step Checklist
- [ ] Step 1: Verify the top 25: a card test per card, a verdict per card, bugs filed -> target: lorcana-cards tests, report JSON
- [~] Step 2: Verify the next 25 the same way -> target: lorcana-cards tests, report JSON (waiting on: illumineer.ink app (ranks 26-50); since: 2026-12-19: follow-up sent only the top 25)
- [ ] Step 3: Hand the report and any fix SHAs to the app -> target: .roadmap/notes/
