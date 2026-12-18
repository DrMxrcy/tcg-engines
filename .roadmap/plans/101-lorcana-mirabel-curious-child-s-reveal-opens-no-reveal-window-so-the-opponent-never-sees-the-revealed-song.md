---
id: 101
title: Lorcana: Mirabel - Curious Child's reveal opens no reveal window, so the opponent never sees the revealed song
type: bug
version: 0.2.0
status: planned
created: 2026-12-18
foundIn: 96
---

# 🐛 Plan 101: Lorcana: Mirabel - Curious Child's reveal opens no reveal window, so the opponent never sees the revealed song
> Type: bug · Target: v0.1.2

## 🔍 Symptom & Reproduction
- **Observed:** Executor and verifier on BUG-96: composed reveal (composed-effect-resolver.ts ~3301) with no target leaves reveals.active empty after Mirabel resolves (resolveOptional true, targets [song]); lore is still gained but the song is never shown to the opponent or spectators.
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
