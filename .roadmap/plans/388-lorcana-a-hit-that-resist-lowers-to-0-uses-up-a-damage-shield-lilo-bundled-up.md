---
id: 388
title: Lorcana: a hit that Resist lowers to 0 uses up a damage shield (Lilo - Bundled Up)
type: bug
version: 0.8.11
status: planned
created: 2026-12-25
---

# 🐛 Plan 388: Lorcana: a hit that Resist lowers to 0 uses up a damage shield (Lilo - Bundled Up)
> Type: bug · Target: v0.8.11

## 🔍 Symptom & Reproduction
- **Observed:** Reproduced on ink/app aedd75d77: Lilo - Bundled Up with Resist +2 is dealt 2 damage (0 after Resist), then 3 damage in the same turn; she takes 1, because the first hit used up the shield. She should take 0. RAV_Kyle on the official Disney Lorcana Discord server, rules-discussion, 2026-03-02: Resist applies before her replacement effect, which is then not applied. Check shields given by other cards (Rapunzel - Ready for Adventure) and challenge damage too.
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
