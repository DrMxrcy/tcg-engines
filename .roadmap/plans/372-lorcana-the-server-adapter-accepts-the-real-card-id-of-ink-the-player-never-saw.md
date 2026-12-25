---
id: 372
title: Lorcana: the server adapter accepts the real card id of ink the player never saw
type: bug
version: 0.8.8
status: planned
created: 2026-12-24
---

# 🐛 Plan 372: Lorcana: the server adapter accepts the real card id of ink the player never saw
> Type: bug · Target: v0.8.8

## 🔍 Symptom & Reproduction
- **Observed:** Found by the v0.8.7 release review, read in the code. LorcanaServerEngine.dispatch (lorcana-server-adapter/src/lorcana-server-engine.ts) goes to executeMoveForPlayer without readClientInput, so a host that passes a player's own arguments on tells by accept or refuse whether a guessed id is ink. The app builds the arguments from the choices the server listed, so it is not affected.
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
