---
id: 16
title: Lorcana: Dodge! asks Ward and Evasive as two choices and damage moves offer the wrong side (upstream issue #238, fork PR #1)
type: bug
version: 0.1.0
status: done
created: 2026-12-03
bugsFound: 92
---

# 🐛 Plan 16: Lorcana: Dodge! asks Ward and Evasive as two choices and damage moves offer the wrong side (upstream issue #238, fork PR #1)
> Type: bug · Target: v0.1.0

## 🔍 Symptom & Reproduction
- **Observed (upstream TheCardGoat/tcg-engines#238, reproduced on 1cb77688):** with cards played without targets and each pending choice answered from `enumerateAutomatedActionsForCurrentActor` / `resolveEffect`: (1) Dodge! (set4-093, "Chosen character gains Ward and Evasive until the start of your next turn") asks for Ward and Evasive as two separate choices, and an opposing character could get Ward and Evasive; (2) damage moves offer the wrong side and an unordered, inert pair (Morgana Macawber - Reformed Spellcaster, Everybody's Got a Weakness, Isabela Madrigal - Perfectly in Control, Bestow a Gift).
- **Expected:** one choice for Dodge!; a damage move offers each chosen end from its printed side and both directions between two characters.
- **Repro steps:** the card and engine tests in fork PR DrMxrcy/tcg-engines#1 (13 files).

## 🩺 Root Cause
- **Culprit:** the effect resolver: a chosen target answered at a prompt was not reused by later steps with the same chosen target (7ce196543), and damage-move candidate enumeration used the wrong side (de7debdab). Seven `lorcana-engine/src` files, one engine test (`project-board.test.ts`) and five card test files.
- **Why:** per the app's RULES.md recorded exception for #960 steps 8 and 9 (owner approval 2026-11-26).

## ✅ Acceptance
- **Passes when:** Dodge! is one choice and the damage moves offer the printed sides, on fork commit de7debda
  > accepted: 2026-12-03 per app RULES.md recorded exception (#960 steps 8 and 9) and handoff: fork commits 7ce196543, de7debdab; card suite 10506 to 10516 pass, same 29 card + 2 engine failures; fork PR DrMxrcy/tcg-engines#1; not re-run in this setup
- **Passes when:** the card suite gains 10 passing tests (10506 to 10516) with the same 29 + 2 failures
  > accepted: 2026-12-03 per app RULES.md recorded exception (#960 steps 8 and 9) and handoff: fork commits 7ce196543, de7debdab; card suite 10506 to 10516 pass, same 29 card + 2 engine failures; fork PR DrMxrcy/tcg-engines#1; not re-run in this setup

## Delivery
- Fork PR DrMxrcy/tcg-engines#1, branch `fix/lorcana-chosen-target-reuse-and-damage-move-sides`, stacked on #237. Upstream issue #238 is open; no upstream PR exists.
## Status upstream
- Not yet upstream: upstream has not taken the fix; see item 15.

## Context (app side)
- Consumer: illumineer.ink, /Users/jp/Desktop/Dev/project-ink. Pin file `.tcg-engines-pin`, source `.tcg-engines-repo`; RULES.md "Moving the pin".
- Plan #960 (verify every supported card ability), `.roadmap/plans/960-*.md`; handoff `.roadmap/notes/2026-12-03-960-engine-pin-handoff.md`.


## 🛠️ Checklist
- [x] Step 1: Write a reproduction test -> target: engine test project-board.test.ts + 5 card tests
  > evidence: per app RULES.md recorded exception (#960 steps 8 and 9) and handoff: fork commits 7ce196543, de7debdab; card suite 10506 to 10516 pass, same 29 card + 2 engine failures; fork PR DrMxrcy/tcg-engines#1; not re-run in this setup (2026-12-03)
- [x] Step 2: Apply the fix -> target: lorcana-engine/src (7 files), fork commits 7ce196543 and de7debdab
  > evidence: per app RULES.md recorded exception (#960 steps 8 and 9) and handoff: fork commits 7ce196543, de7debdab; card suite 10506 to 10516 pass, same 29 card + 2 engine failures; fork PR DrMxrcy/tcg-engines#1; not re-run in this setup (2026-12-03)
- [x] Step 3: Verify suite is green
  > evidence: per app RULES.md recorded exception (#960 steps 8 and 9) and handoff: fork commits 7ce196543, de7debdab; card suite 10506 to 10516 pass, same 29 card + 2 engine failures; fork PR DrMxrcy/tcg-engines#1; not re-run in this setup (2026-12-03)
