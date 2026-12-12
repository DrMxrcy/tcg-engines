---
id: 81
title: Lorcana: printed "you may" effects that run without asking (Anna - Trusting Sister, Mickey Mouse - Musketeer Captain, Bruno Madrigal - Out of the Shadows's granted return)
type: bug
version: 0.1.2
status: planned
created: 2026-12-10
---

# 🐛 Plan 81: Lorcana: printed "you may" effects that run without asking (Anna - Trusting Sister, Mickey Mouse - Musketeer Captain, Bruno Madrigal - Out of the Shadows's granted return)
> Type: bug · Target: v0.1.2

## 🔍 Symptom & Reproduction
- **Observed:**
- **Expected:**
- **Repro steps:**

## 🩺 Root Cause
- **Culprit:**
- **Why:**

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** <previously green test or adjacent behavior breaks>

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify suite is green## 🎯 Target Scope & Boundaries
- **Core objective:** CR 6.1.4: "may" makes an effect optional. Three models run it with no choice: Anna - Trusting Sister (008/005, 008/157) puts the top card of the deck into the inkwell automatically; Mickey Mouse - Musketeer Captain (004/016) draws automatically after Shift; the ability Bruno Madrigal - Out of the Shadows (004/038) grants ("you may return this card to your hand") is applied by banish-lethal-challenge.ts whenever the grant is present. A lint of all 3,374 cards found only these three triggered abilities with "you may" text and no optional in the model; repeat the lint after the fix.
- **Out of scope:** searches and look-at effects whose "may" is modelled as min 0 (correct).
- **Found by:** the 2026-12-10 card text-vs-model lint, evidence in `.roadmap/notes/audit-2026-12-09/README.md`.

## 🏗️ Architectural Blueprint
- **Files:** cards 008/005, 008/157, 004/016, 004/038; engine `banish-lethal-challenge.ts` return-to-hand-when-banished path
- **Repro (fails on 78dab91a0, controls pass):** `.roadmap/notes/audit-2026-12-09/repro/extra/x10-card-lint.test.ts` (X10-3, X10-4, X10-5)
- **Downstream impact:** the app's prompts for these cards.

## ✅ Acceptance
- **Passes when:** each of the three offers a decline, and declining leaves deck, inkwell, hand and zones unchanged
- **Passes when:** accepting keeps today's result
- **Passes when:** the repro fails before and passes after, on `fix/lorcana-may-effects-optional` cut from upstream main; full suites and check-types on hp show no new failure against the stack baseline

## 🚶 Step-by-Step Checklist
- [ ] Step 1: Re-run x10 on the current stack -> target: hp run
- [ ] Step 2: Wrap the three effects in optional; make the Bruno grant ask -> target: card and engine files
- [ ] Step 3: Re-run the "you may" lint over all cards -> target: ruling with the result
- [ ] Step 4: Full suites and check-types on hp; record before/after counts -> target: suite run
- [ ] Step 5: Cherry-pick (-x) onto the app stack and add to the next handoff note -> target: `.roadmap/notes/`

## ⚖️ Rulings

- **Ruling (2026-12-11, agent):** CHORE-37 probe (2026-12-11, stack a95906d9b) confirms Mickey Mouse - Musketeer Captain MUSKETEERS UNITED draws without asking (no optional wrapper; printed "you may draw a card for each character with Bodyguard"): bag 0 and 3 cards drawn immediately after a Shift play. Amount is correct. Probe: chore-37-probes/slice-1/triggers-a.test.ts ([may] test).
