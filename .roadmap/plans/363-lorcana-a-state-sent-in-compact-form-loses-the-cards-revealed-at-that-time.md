---
id: 363
title: Lorcana: a state sent in compact form loses the cards revealed at that time
type: bug
version: 0.8.7
status: planned
created: 2026-12-24
---

# 🐛 Plan 363: Lorcana: a state sent in compact form loses the cards revealed at that time
> Type: bug · Target: v0.8.7

## 🔍 Symptom & Reproduction
- **Observed:** Plan 325, review finding 23, reproduced: compactCoreNetworkView keeps one active reveal and normalizeNetworkView returns none (core/runtime/network-state.ts). Both are exported, but nothing in the engine, the simulator or the app calls normalizeNetworkView, so no game is affected today.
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
- [ ] Step 3: Verify suite is green
