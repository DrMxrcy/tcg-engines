---
id: 114
title: Lorcana: bot planner ignores must-quest (Adventurous, CR 8.16)
type: bug
version: 0.3.0
status: planned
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
- **Passes when:** a test shows that exerting a must-quest character to sing or use an ability lets passTurn succeed (CR 8.16.4).
- **Passes when:** a seeded fuzz run with Adventurous cards in both decks ends every game with a winner, 0 concessions, 0 action-limit cases.
- **Fails if:** a must-quest character that is drying, exerted or under a can't-quest effect blocks passTurn, or the card or engine suites show a new failure against the baseline.

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test (planner with a ready must-quest character; CR 8.16.4 exert-then-pass) and a seeded fuzz run with Adventurous decks -> target: submodules/lorcana/packages/lorcana/lorcana-engine/src/automation
- [ ] Step 2: Apply the fix, or record not-a-bug with the repro evidence -> target: submodules/lorcana/packages/lorcana/lorcana-engine/src/automation/planner.ts
- [ ] Step 3: Verify suites and fuzz are green against the baseline -> target: test box

## 📚 Sources
- CR 2.3.0 8.16.1-8.16.4; release notes: Adventurous "is the counterpart to Reckless", ruling 3 (Nick Wilde, 0-lore character must still quest).
- Sources: CR 2.3.0, effective 2026-10-16 (https://files.disneylorcana.com/CRUpdate_EN_Oct-2026.pdf, text in .claude/skills/lorcana-research/references/comprehensive-rules-2.3.0.txt); Hyperia City Set Release Notes, 2026-10-19 (https://disneylorcana.com/en/news/2026/10/disney-lorcana-tcg-set-release-notes-hyperia-city/). Research of 2026-12-19 read ink/app at 5b8b5bed3 (read-only scouts, no suites run).
