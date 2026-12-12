---
id: 37
title: Audit every ability the app ran with no verdict (1,574) and every refused move on pin 78dab91a0: sort engine bugs from audit-harness gaps
type: chore
version: 0.1.1
status: done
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
  > accepted: 2026-12-11 verdicts-all.json: 1,574 rows, each in exactly one of 157 groups with one verdict: 11 a + 1,496 b + 65 c + 2 unprobed (promo printings with no engine card; reason recorded) = 1,574. The plan's 45 refused moves are 37 rows in the refused bucket on the 2026-12-11 audit revision; all 37 probed.
- **Passes when:** every (a) group has a bug item whose first step is a failing engine test, and every (b) group is in an app handoff note
  > accepted: 2026-12-11 each (a) maps to an item whose first step is the failing probe engine test: BUG-83..87 (new, probe paths in Observed), BUG-60/66/81 (rulings with probe paths), BUG-31 (fixed on the stack); every (b) group listed in .roadmap/notes/2026-12-11-chore-37-app-handoff.md
- **Passes when:** a seeded fuzz run of at least 1,000 games on the stack reports its result; each crash/softlock seed is filed as a bug with the seed to replay
  > accepted: 2026-12-11 audit-suite fuzz on stack a95906d9b, 1,200 games: GATE PASS; no crash seeds; softlock (action-limit) seeds 2129 2310 2524 2553 2662 2808 2826 3046 3166 recorded on BUG-76 (ruling 2026-12-11); snapshot-version-only seeds recorded on CHORE-75
- **Fails if:** a group is marked (b) or (c) without a probe test or a rules citation
- **Fails if:** anything in the app repo or its worktrees is edited

## 🚶 Step-by-Step Checklist
- [x] Step 1: Group the 1,574 + 45 by reason and effect shape; record group sizes -> target: audit note
  > evidence: .roadmap/notes/2026-12-11-full-ability-audit.md: 1,574 rows in 157 groups across the app's 8 buckets (sum 1574); per-row map chore-37-probes/rows-all.json; 1148 rows have a move-driving card test, 426 go to probes (2026-12-11)
- [x] Step 2: Probe the refused-move groups not already covered by BUG-31..36 (cost reductions, challenges, Sing Together) -> target: probe tests (scratch branch), verdicts in note
  > evidence: refused-move bucket (37 rows) probed on stack a95906d9b: 1 (a) Hidden Trap = BUG-31 (fixed on the stack, still on pin 7c66366eb), 33 (b), 3 (c: Sing Together totals, Firefly Swarm option 2); evidence chore-37-probes/slice-N, verdicts-all.json (2026-12-11)
- [x] Step 3: Probe the "condition not met", "computed amount", "waits on a choice", "cost not paid" and "other" groups (about 450) -> target: verdicts in note
  > evidence: condition/computed/choice/cost/other buckets (447 rows): (a) 4 (BUG-81 Mickey Musketeer, BUG-83 Wrong Lever! x2, BUG-87 Chicha), (b) 381, (c) 62, unprobed 1 (MP-2026 printing, no engine card); 6 probe slices, 551 probe tests, every probe passes except the (a) ones (2026-12-11)
- [x] Step 4: Probe the "no check for this effect" (358) and "board/target/trigger not built" (732) groups by effect shape, one engine test per shape -> target: verdicts in note
  > evidence: no-check (358) and not-built (732) buckets: (a) 7 rows (BUG-84 Focused Search, BUG-85 Ursula's Lair, BUG-86 Closet Door Portal, BUG-60 Alma, BUG-66 Raya/Isabela, BUG-81 shared), (b) 1082, unprobed 1; 1,148 rows across all buckets backed by an existing move-driving card test (method in the audit note) (2026-12-11)
- [x] Step 5: Seeded fuzz run on hp against the stack; triage every failure -> target: fuzz report in note
  > evidence: audit-suite fuzz on stack a95906d9b (hp, seeds 2000-3199, 1,200 games): GATE PASS after report fix c9fbd2368; ends winner 1144 / concede 47 (BUG-72/77) / action-limit 9 (BUG-73/76); 19 snapshot divergences all G.staticEffectsVersion-only = CHORE-75; no crash, card-count, limbo, lethal-not-banished or negative-lore (2026-12-11)
- [x] Step 6: File every (a) as a bug item, write the (b) app handoff note -> target: `roadmap.py bug`, `.roadmap/notes/`
  > evidence: filed BUG-83..87 via roadmap.py bug (v0.1.2); rulings added to BUG-60, BUG-66, BUG-81; app handoff .roadmap/notes/2026-12-11-chore-37-app-handoff.md (1,496 b / 65 c by group); full note .roadmap/notes/2026-12-11-full-ability-audit.md: 11 a + 1,496 b + 65 c + 2 unprobed = 1,574 (2026-12-11)

## ⚖️ Rulings

- **Ruling (2026-12-09, audit):** Audit 2026-12-09 results filed as CHORE-38, BUG-39..74, CHORE-75; evidence in .roadmap/notes/audit-2026-12-09/README.md. Remaining: classify the 1,574 + 45 app rows (a/b/c) and test BUG-33, BUG-36.
- **Ruling (2026-12-11, agent):** Correction to step 3 evidence: the condition/computed/choice/cost/other buckets hold 3 (a) rows, not 4 (computed 1: Chicha BUG-87; other 2: Wrong Lever! BUG-83 both printings). Mickey Musketeer Captain (BUG-81) is in the no-check bucket (step 4). Totals unchanged: 11 a = 1 refused + 3 + 7.
