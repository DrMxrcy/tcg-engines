---
id: 217
title: Lorcana: skipping an impossible free play tells opponents what is not in the hand
type: bug
version: 0.8.0
status: done
created: 2026-12-22
foundIn: 209
---

# 🐛 Plan 217: Lorcana: skipping an impossible free play tells opponents what is not in the hand
> Type: bug · Target: v0.8.0

## 🔍 Symptom & Reproduction
- **Observed:** Needs an owner decision. When no card in hand can be played, the engine skips the question without a log line, while a real decline is logged publicly. v0.7.0 widened this from card type and cost to the full filter (Vine Pod, Syndrome, Ursula - Voice Stealer, Right Behind You, Widow Tweed, Just in Time, When You Need Help). Option: write the same public decline line for a skip. Traced by the Fable review.
- **Expected:** A skipped free play writes the same public decline line as a real decline.
- **Repro steps:** Just in Time with no legal card in hand; a trigger such as Jim Hawkins - Space Traveler with no card of the needed type in hand (`triggered-ability-skip-log.test.ts`).

## 🩺 Root Cause
- **Culprit:** `composed-effect-resolver.ts`, `triggered-abilities/index.ts` and `move-log-factory.ts`.
- **Why:** The skip was silent, or logged as "no valid targets", which told opponents what the hidden hand lacks.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-22 Just in Time card test and triggered-ability-skip-log.test.ts fail before, pass after; ink/app ebc3b8839 (fivem): engine 1877 pass/1 known fail, cards 12003 pass/7 known fail, adapter 52 pass, types clean. Bot games on d389458e5, one log-only commit earlier: 200 of 200 two-player games identical to v0.7.0, 500 of 500 games with 3-4 players won without issues
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-22 Just in Time card test and triggered-ability-skip-log.test.ts fail before, pass after
- **Fails if:** the move's own log line is lost.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: Just in Time card test and triggered-ability-skip-log.test.ts fail before, pass after (2026-12-22)
- [x] Step 2: Apply the fix
  > evidence: ebc3b8839; reviewed twice by an independent Fable reviewer, second verdict ship; the last two log changes came after that review (2026-12-22)
- [x] Step 3: Verify suite is green
  > evidence: ink/app ebc3b8839 (fivem): engine 1877 pass/1 known fail, cards 12003 pass/7 known fail, adapter 52 pass, types clean. Bot games on d389458e5, one log-only commit earlier: 200 of 200 two-player games identical to v0.7.0, 500 of 500 games with 3-4 players won without issues (2026-12-22)

## ⚖️ Rulings

- **Ruling (2026-12-22, engine):** A skipped question about the hidden hand is logged with the same public line as a decline. The recommended option was used after the owner asked for v0.8.0 to be finished; the owner can still change it.
