---
id: 37
title: Audit every ability the app ran with no verdict (1,574) and every refused move on pin 78dab91a0: sort engine bugs from audit-harness gaps
type: chore
version: 0.1.1
status: active
created: 2026-12-09
---

# Plan 37: Audit every ability the app ran with no verdict (1,574) and every refused move on pin 78dab91a0: sort engine bugs from audit-harness gaps
> Type: chore · Target: v0.1.1

## 🎯 Target Scope & Boundaries
- **Core objective:** "Make sure it is real and audit everything." The app's audit on pin `78dab91a0` shows 0 failing but 1,574 abilities with no verdict and 45 refused moves. Sort every one into (a) engine bug, (b) audit-harness gap (the app's check), or (c) correct behaviour, with evidence, so no engine fault hides behind "inconclusive". Each (a) becomes a bug item via `roadmap.py bug` with a reproducing engine test as its first step; (b) goes to the app as a handoff note (this repo never edits the app).
- **Out of scope:** writing the app's checks; Illumineer's Quest (128 missing, out of scope by decision); fixing bugs inside this item (each gets its own item and branch).

## 🏗️ Architectural Blueprint
- **Inputs (read-only):** `/Users/jp/Desktop/Dev/project-ink/evals/ability-manifest/audit-state.json`, `outcomes-*.json`, `fixtures/catalog.json`; the evidence note `.roadmap/notes/2026-12-09-app-audit-refused-moves-and-bug-candidates.md`.
- **Method:** group by reason and by effect shape (not card by card); per group, one engine-level probe test through the real move path decides (a)/(b)/(c); cheap tiers (scout) do the grouping, the parent decides each verdict. Add a seeded engine fuzz run (random legal bot games on hp: no crash, no softlock via `automation/deadlock.ts`, card count conserved across zones, every offered move accepted, same seed replays the same game) to catch faults the audit cannot reach.
- **Output:** `.roadmap/notes/2026-12-xx-full-ability-audit.md` with every group, its verdict, evidence (test path or rule), and the bug items filed.

## ✅ Acceptance
- **Passes when:** every one of the 1,574 unverified abilities and 45 refused moves is in exactly one group with a verdict (a)/(b)/(c); counts add up
- **Passes when:** every (a) group has a bug item whose first step is a failing engine test, and every (b) group is in an app handoff note
- **Passes when:** a seeded fuzz run of at least 1,000 games on the stack reports its result; each crash/softlock seed is filed as a bug with the seed to replay
- **Fails if:** a group is marked (b) or (c) without a probe test or a rules citation
- **Fails if:** anything in the app repo or its worktrees is edited

## 🚶 Step-by-Step Checklist
- [x] Step 1: Group the 1,574 + 45 by reason and effect shape; record group sizes -> target: audit note
  > evidence: .roadmap/notes/2026-12-11-full-ability-audit.md: 1,574 rows in 157 groups across the app's 8 buckets (sum 1574); per-row map chore-37-probes/rows-all.json; 1148 rows have a move-driving card test, 426 go to probes (2026-12-11)
- [ ] Step 2: Probe the refused-move groups not already covered by BUG-31..36 (cost reductions, challenges, Sing Together) -> target: probe tests (scratch branch), verdicts in note
- [ ] Step 3: Probe the "condition not met", "computed amount", "waits on a choice", "cost not paid" and "other" groups (about 450) -> target: verdicts in note
- [ ] Step 4: Probe the "no check for this effect" (358) and "board/target/trigger not built" (732) groups by effect shape, one engine test per shape -> target: verdicts in note
- [ ] Step 5: Seeded fuzz run on hp against the stack; triage every failure -> target: fuzz report in note
- [ ] Step 6: File every (a) as a bug item, write the (b) app handoff note -> target: `roadmap.py bug`, `.roadmap/notes/`

## ⚖️ Rulings

- **Ruling (2026-12-09, audit):** Audit 2026-12-09 results filed as CHORE-38, BUG-39..74, CHORE-75; evidence in .roadmap/notes/audit-2026-12-09/README.md. Remaining: classify the 1,574 + 45 app rows (a/b/c) and test BUG-33, BUG-36.
