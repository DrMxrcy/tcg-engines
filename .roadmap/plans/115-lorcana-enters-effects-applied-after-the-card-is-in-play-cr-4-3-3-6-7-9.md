---
id: 115
title: Lorcana: enters effects applied after the card is in play (CR 4.3.3, 6.7.9)
type: bug
version: 0.3.0
status: planned
created: 2026-12-19
---

# 🐛 Plan 115: Lorcana: enters effects applied after the card is in play (CR 4.3.3, 6.7.9)
> Type: bug · Target: v0.3.0

## 🔍 Symptom & Reproduction
- **Observed:** (unverified, from code reading) CR 2.3.0 4.3.3 and 6.7.9 make "enters" effects static: they apply as the card comes into play, before it is in play, the card's own first and then other sources (release notes: "Enters effects moved from replacement effects to static effects"). In `play-card.ts` the card is moved into play at `:2695` and the enter state (exerted, damage) is written afterwards at `:3009-3016`; sources are combined as booleans and sums (`:497-530`, `:3006-3008`). If anything observes the card between those two points (a "whenever a character is played" trigger, a game state check, a static that reads ready state), it sees a ready, undamaged card.
- **Expected:** the card is never observable in play without its enter state; enters-with-damage that reaches its willpower banishes at the next game state check, not before.
- **Repro steps:** play a character that enters exerted (Bodyguard choice or an opposing static that makes characters enter exerted) or enters with damage, with a trigger on the board that reads exerted or damaged state when a character is played; also check the shift path (`execute-shift-play.ts:55-64`).

## 🩺 Root Cause
- **Culprit:** TBD by the repro (`submodules/lorcana/packages/lorcana/lorcana-engine/src/runtime-moves/moves/core/play-card.ts`).
- **Why:** TBD.

## ✅ Acceptance
- **Passes when:** a test where a played-character trigger reads the entering card's exerted and damage state sees the enter state; it fails before the fix if the repro reproduces.
- **Passes when:** shift and normal play behave the same in that test.
- **Fails if:** an existing enters-exerted, enters-with-damage, Bodyguard or shift test regresses, or the suites show a new failure against the baseline. High-risk file (`play-card.ts`): one fresh-context verifier review.

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test (enters-exerted and enters-with-damage observed by a played-character trigger; shift path) -> target: submodules/lorcana/packages/lorcana/lorcana-engine/src/runtime-moves/moves/core
- [ ] Step 2: Apply the fix, or record not-a-bug with the repro evidence -> target: submodules/lorcana/packages/lorcana/lorcana-engine/src/runtime-moves/moves/core/play-card.ts
- [ ] Step 3: Verify suites are green against the baseline -> target: test box

## 📚 Sources
- Sources: CR 2.3.0, effective 2026-10-16 (https://files.disneylorcana.com/CRUpdate_EN_Oct-2026.pdf, text in .claude/skills/lorcana-research/references/comprehensive-rules-2.3.0.txt); Hyperia City Set Release Notes, 2026-10-19 (https://disneylorcana.com/en/news/2026/10/disney-lorcana-tcg-set-release-notes-hyperia-city/). Research of 2026-12-19 read ink/app at 5b8b5bed3 (read-only scouts, no suites run).
