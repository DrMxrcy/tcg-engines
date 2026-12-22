---
id: 212
title: Lorcana: resolveBag execution lets the move's own params replace stored trigger data (eventSnapshot, chooserPlayerId)
type: bug
version: 0.8.0
status: planned
created: 2026-12-22
---

# 🐛 Plan 212: Lorcana: resolveBag execution lets the move's own params replace stored trigger data (eventSnapshot, chooserPlayerId)
> Type: bug · Target: v0.8.0

## 🔍 Symptom & Reproduction
- **Observed:** resolve-bag.ts validate and execute build the resolution input as { ...stored input, ...move params }, and the param type allows internal fields, so a crafted client move could replace the stored event data or chooser. resolveEffect copies only the player-choice fields; playCard params also accept eventSnapshot. Not reachable through illumineer.ink, which builds every resolve argument from the server's own listed options. Not reproduced yet. Found by the automated security review of plan 209.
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
