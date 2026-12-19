---
id: 114
title: Lorcana: bot planner ignores must-quest (Adventurous, CR 8.16)
type: bug
version: 0.3.0
status: done
created: 2026-12-19
---

# 🐛 Plan 114: Lorcana: bot planner ignores must-quest (Adventurous, CR 8.16)
> Type: bug · Target: v0.3.0

## 🔍 Symptom & Reproduction
- **Observed:** (unverified, from code reading) CR 2.3.0 adds Adventurous (8.16): the character can't challenge, and you can't end your turn while it is ready and can quest. The engine encodes it per card as `cant-challenge` + `must-quest` restrictions; `pass-turn.ts:832-853` rejects passTurn with `PASS_TURN_MUST_QUEST_REQUIRED`. `lorcana-engine/src/automation` has no reference to `must-quest`. On a rejected passTurn the planner marks itself blocked and returns a no-op (`planner.ts:3446-3460`); concession only comes later from deadlock detection. The bot may still quest first because quest candidates are enumerated (`planner.ts:2748-2773`), so this may not reproduce.
- **Expected:** a bot with a ready, able-to-quest must-quest character quests with it (or exerts it for an ability or song, 8.16.4) before passing; never a no-op loop or a deadlock concession.
- **Repro steps:** headless bot game where the bot controls Mickey Mouse - Best in Town (`014/characters/023`) or a character given Adventurous by Nick Wilde - Inquisitive Harbormaster (`011`), This Growing Pressure, Cobra Bubbles - Dedicated Official or Woody - Town Sheriff, in a state where questing scores less than passing; also a seeded fuzz run with these cards in both decks, counting concessions and action-limit games.

## 🩺 Root Cause
- **Culprit:** TBD by the repro (`submodules/lorcana/packages/lorcana/lorcana-engine/src/automation/planner.ts`).
- **Why:** TBD.

## ✅ Acceptance
- **Passes when:** a planner test with a ready must-quest character shows the bot quests (or legally exerts it) and then passes; it fails before the fix if the repro reproduces.
  > accepted: 2026-12-19 planner test: bot quests with the Adventurer then passes, never blocked (12 pass); no fix needed (not-a-bug); mutation proves the test catches a dropped quest
- **Passes when:** a test shows that exerting a must-quest character to sing or use an ability lets passTurn succeed (CR 8.16.4).
  > accepted: 2026-12-19 CR 8.16.4 test: exert to sing then passTurn succeeds
- **Passes when:** a seeded fuzz run with Adventurous cards in both decks ends every game with a winner, 0 concessions, 0 action-limit cases.
  > accepted: 2026-12-19 stack fuzz seeds 5000-5199 with Adventurous decks: 200/200 winners, 0 concessions, 0 action-limit, mustQuestBlockedTotal 0
- **Fails if:** a must-quest character that is drying, exerted or under a can't-quest effect blocks passTurn, or the card or engine suites show a new failure against the baseline.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test (planner with a ready must-quest character; CR 8.16.4 exert-then-pass) and a seeded fuzz run with Adventurous decks -> target: submodules/lorcana/packages/lorcana/lorcana-engine/src/automation
  > evidence: must-quest-planner.test.ts (12 tests: 5 strategies x lore 0/2 quest-then-pass, CR 8.16.4 sing-then-pass, cant-quest Adventurer does not block): 12 pass on upstream 6de59de1c and stack — no repro; mutation (planner never offers quest) fails with Expected 2 Received 1; fuzz with 7 must-quest cards x3 in both decks seeds 5000-5199: upstream mustQuestBlockedTotal 0 (33 concessions all non-must-quest), stack 200/200 winners (2026-12-19)
- [x] Step 2: Apply the fix, or record not-a-bug with the repro evidence -> target: submodules/lorcana/packages/lorcana/lorcana-engine/src/automation/planner.ts
  > evidence: not-a-bug recorded (ruling): no planner change; guard test a6104f8be (stack da925a901); verifier CONFIRMED no counterexample (temporary must-quest, Reckless, drying, caps checked) (2026-12-19)
- [x] Step 3: Verify suites and fuzz are green against the baseline -> target: test box
  > evidence: stack da925a901: check-types 3 pkgs 0; engine 1583 pass 1 fail, cards 11027 pass 7 fail, 0 new; fuzz 60/60 GATE PASS + Adventurous fuzz 200/200 winners (2026-12-19)

## 📚 Sources
- CR 2.3.0 8.16.1-8.16.4; release notes: Adventurous "is the counterpart to Reckless", ruling 3 (Nick Wilde, 0-lore character must still quest).
- Sources: CR 2.3.0, effective 2026-10-16 (https://files.disneylorcana.com/CRUpdate_EN_Oct-2026.pdf, text in .claude/skills/lorcana-research/references/comprehensive-rules-2.3.0.txt); Hyperia City Set Release Notes, 2026-10-19 (https://disneylorcana.com/en/news/2026/10/disney-lorcana-tcg-set-release-notes-hyperia-city/). Research of 2026-12-19 read ink/app at 5b8b5bed3 (read-only scouts, no suites run).

## ⚖️ Rulings

- **Ruling (2026-12-19, engine-coder):** Not a bug: the planner never drops a ready must-quest character (quest candidates skipped only when exerted or drying; no strategy filters; passTurn is a fallback), and pass-turn uses getEligibleQuestCharacters (CR 8.16.3). Probe 5 strategies x lore 0/2 and a 200-game Adventurous fuzz found 0 must-quest blocks; independent Sonnet verifier CONFIRMED. Regression guard test kept (a6104f8be).
