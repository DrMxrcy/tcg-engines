---
id: 135
title: Lorcana: card text glitches with correct effects (Q3Y, dzp, tI0, c7R, rjK, lTK, QI3, wWW)
type: bug
version: 0.4.0
status: done
created: 2026-12-19
foundIn: 125
---

# 🐛 Plan 135: Lorcana: card text glitches with correct effects (Q3Y, dzp, tI0, c7R, rjK, lTK, QI3, wWW)
> Type: bug · Target: v0.4.0

## 🔍 Symptom & Reproduction
- **Observed:** CHORE-125 diff: text-only differences vs official text (Ward claim on set8-139, missing "0" set6-160, missing symbols set8-134/set10-095/set11-108, "{1}" set6-067, "Mei Lee" set13-002, enchanted text set11-228). Effects already match; low priority.
- **Expected:** Card text glitches on Q3y, dZp, ti0, c7r, rjk, ltk, qi3, www (CHORE-125 report) are corrected to the official wording; effects stay as they are. Also Eeyore "HUNNYTACTICS" misspelling.
- **Repro steps:** Compare each card's text field with LorcanaJSON (CHORE-125 report).

## 🩺 Root Cause
- **Culprit:** the listed card files' text/i18n fields.
- **Why:** import typos from third-party data.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-20 English text/name/i18n fixed for Q3Y dzp tI0 c7R rjK lTK QI3 wWW + Eeyore HUNNY TACTICS, Gazelle YOU CAN REALLY MOVE, Leviathan total {S} 10; text only. App note: its ability manifest keys EEYOREHUNNYSCHOLAR|HUNNYTACTICS and GAZELLEANGELWITHHORNS|YOUAREAREALLYHOTDANCER re-key at the pin move
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-20 per-card "card text (plan 135)" tests: each changed card file 1 fail before on old text (Leviathan 2); pass after on fivem
- **Fails if:** any card behaviour changes.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: per-card "card text (plan 135)" tests: each changed card file 1 fail before on old text (Leviathan 2); ink/app a608ba3cd (2026-12-20)
- [x] Step 2: Apply the fix
  > evidence: English text/name/i18n fixed for Q3Y dzp tI0 c7R rjK lTK QI3 wWW + Eeyore HUNNY TACTICS, Gazelle YOU CAN REALLY MOVE, Leviathan total {S} 10; text only. App note: its ability manifest keys EEYOREHUNNYSCHOLAR|HUNNYTACTICS and GAZELLEANGELWITHHORNS|YOUAREAREALLYHOTDANCER re-key at the pin move; ink/app a608ba3cd (2026-12-20)
- [x] Step 3: Verify suite is green
  > evidence: fivem at ink/app 603293d04 (135+138+140+143 together): engine 1676 pass / 1 fail (baseline); cards 11563 pass / 7 fail (generate-legacy-card-map x7, baseline); lorcana-cards check-types 0 errors. Parallel executor lane in its own worktree; parent spot review of the diff (self-review, no independent verifier) (2026-12-20)

## ⚖️ Rulings

- **Ruling (2026-12-19, engine-coder):** Scope extended (app handoff 3 probe): also fix the cosmetic text of Gazelle - Angel with Horns (ability name "YOU CAN REALLY MOVE" in LorcanaJSON vs "YOU ARE A REALLY HOT DANCER") and The Leviathan (abilities[0].text says "total cost 10", printed and implemented "total strength 10"). Effects already correct.
