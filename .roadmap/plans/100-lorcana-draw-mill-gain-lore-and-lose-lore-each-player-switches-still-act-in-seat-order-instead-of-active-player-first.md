---
id: 100
title: Lorcana: draw, mill, gain-lore and lose-lore each-player switches still act in seat order instead of active player first (CR 6.7.5)
type: bug
version: 0.2.0
status: planned
created: 2026-12-18
foundIn: 95
---

# 🐛 Plan 100: Lorcana: draw, mill, gain-lore and lose-lore each-player switches still act in seat order instead of active player first (CR 6.7.5)
> Type: bug · Target: v0.1.2

## 🔍 Symptom & Reproduction
- **Observed:** Verifier on BUG-95: draw-effect.ts:41-48, mill-effect.ts:38-45, gain-lore-effect.ts:43-50 (and lose-lore, gain-ink-drop string enum) read state.playerIds directly, so triggers from those effects queue in seat order; composed-effect-resolver.ts:2472 gain-lore replacement event uses selectedPlayerIds[0]. Also: shuffle-into-deck and return-random-from-inkwell with EACH_PLAYER now consume RNG active-first after BUG-95 (replays of old logs may diverge).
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
