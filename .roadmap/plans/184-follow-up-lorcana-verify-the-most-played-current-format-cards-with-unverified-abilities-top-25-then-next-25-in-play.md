---
id: 184
title: Follow-up: Lorcana: verify the most-played current-format cards with unverified abilities, top 25 then next 25, in play-rate order — remaining steps
type: chore
version: 0.8.0
status: done
created: 2026-12-20
follow_up_of: 130
follow_ups: 219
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
- [x] Step 1: Verify the top 25: a card test per card, a verdict per card, bugs filed -> target: lorcana-cards tests, report JSON
  > evidence: notes/2026-12-22-play-rate-coverage-report.json: 28 abilities on 25 cards, 27 verified by card tests, 1 open question (Mike Wazowski - Heroic Climber); 2 bugs found and fixed as steps 4 and 5 (2026-12-22)
- ↪ Moved to follow-up #219 (v0.9.0): Step 2: Verify the next 25 the same way -> target: lorcana-cards tests, report JSON
- [x] Step 3: Hand the report and any fix SHAs to the app -> target: .roadmap/notes/
  > evidence: notes/2026-12-22-app-pin-handoff-ebc3b8839.md links the report and names the new pin (2026-12-22)
- [x] Step 4: Fix: Lorcana: "takes no damage from the challenge" carries over to a later challenge when no damage was dealt (Rafiki - Mystical Fighter, Boo - Energetic Child, Peter Pan - Pirate's Bane, Raya - Leader of Heart) -> target: TBD
  > evidence: Rafiki and Boo card tests fail before, pass after; ink/app ebc3b8839 (fivem): engine 1877 pass/1 known fail, cards 12003 pass/7 known fail, adapter 52 pass, types clean. Bot games on d389458e5, one log-only commit earlier: 200 of 200 two-player games identical to v0.7.0, 500 of 500 games with 3-4 players won without issues (2026-12-22)
- [x] Step 5: Fix: Lorcana: Retro Evolution Device can be used with no character to banish, paying ink and exerting for nothing -> target: TBD
  > evidence: Retro Evolution Device card test fails before, passes after; ink/app ebc3b8839 (fivem): engine 1877 pass/1 known fail, cards 12003 pass/7 known fail, adapter 52 pass, types clean. Bot games on d389458e5, one log-only commit earlier: 200 of 200 two-player games identical to v0.7.0, 500 of 500 games with 3-4 players won without issues (2026-12-22)

## 🐞 Found during build

- Step 4: Lorcana: "takes no damage from the challenge" carries over to a later challenge when no damage was dealt (Rafiki - Mystical Fighter, Boo - Energetic Child, Peter Pan - Pirate's Bane, Raya - Leader of Heart) (2026-12-22) — observed: The protection is registered for the turn and removed only when it prevents damage. Against a 0 strength defender, or one banished first (always the case for Boo), it stays and protects in the next challenge.
- Step 5: Lorcana: Retro Evolution Device can be used with no character to banish, paying ink and exerting for nothing (2026-12-22) — observed: The banish is printed as a cost but encoded as an effect step, so the ability is accepted without a character of yours.

## ⚖️ Rulings

- **Ruling (2026-12-22, engine):** Ranks 26-50 were never received and leave the scope: parked as an idea, so they no longer follow every version. The top-50 criterion of #130 is therefore not met; the top 25 is complete.
