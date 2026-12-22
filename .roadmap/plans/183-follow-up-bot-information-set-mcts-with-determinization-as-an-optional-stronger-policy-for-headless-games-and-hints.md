---
id: 183
title: Follow-up: Bot: information-set MCTS with determinization as an optional stronger policy for headless games and hints — remaining steps
type: feature
version: 0.8.0
status: done
created: 2026-12-20
follow_up_of: 128
---

# Plan 183: Follow-up: Bot: information-set MCTS with determinization as an optional stronger policy for headless games and hints — remaining steps
> Type: feature · Target: v0.7.0 · Follow-up of #128

## 🎯 Target Scope & Boundaries
- **Core objective:** #128 was split by `retarget --split`: its ticked steps complete it in v0.4.0, the open ones moved here. Finish the step(s) carried over from #128 Bot: information-set MCTS with determinization as an optional stronger policy for headless games and hints ([plan](128-bot-information-set-mcts-with-determinization-as-an-optional-stronger-policy-for-headless-games-and-hints.md)); that plan's spec defines them.
- **Out of scope:** anything #128 already shipped.

## ✅ Acceptance
- **Passes when:** every step below is verified as #128's plan specifies.
  > accepted: 2026-12-22 suites and SHA handover done; the Dogs rerun is dropped by ruling
- **Fails if:** a step is ticked before its verification actually ran.

## 🚶 Step-by-Step Checklist
- [x] Step 1: Suites against the baseline; hand the SHA to the app -> target: test box
  > evidence: ink/app ebc3b8839 (fivem): engine 1877 pass/1 known fail, cards 12003 pass/7 known fail, adapter 52 pass, types clean. Bot games on d389458e5, one log-only commit earlier: 200 of 200 two-player games identical to v0.7.0, 500 of 500 games with 3-4 players won without issues; SHA handed over in notes/2026-12-22-app-pin-handoff-ebc3b8839.md. The Dogs rerun was dropped, not done (see the ruling) (2026-12-22)

## ⚖️ Rulings

- **Ruling (2026-12-22, engine):** Rerunning the gauntlet with the real Dogs deck leaves the scope: the deck list was never received. Parked as an idea. That criterion of #128 stays recorded as failed there; the search bot itself shipped in v0.4.0.
