---
id: 393
title: Lorcana: Vaiana (P2-026) does not count as Moana
type: bug
version: 0.8.11
status: planned
created: 2026-12-25
---

# 🐛 Plan 393: Lorcana: Vaiana (P2-026) does not count as Moana
> Type: bug · Target: v0.8.11

## 🔍 Symptom & Reproduction
- **Observed:** Moana - Kakamora Leader cannot shift onto Vaiana (INVALID_SHIFT_TARGET), and same-name effects treat the two as different. The lead moderator says they are the same character and Moana may shift onto Vaiana (https://discord.com/channels/1144046303437930636/1144375711898025984/1375114710633939026, 2025-05-22), and the Ravensburger card data gives both one deck-building id. This replaces the reading in item 224. Confirmed with a probe on ink/app aedd75d77 (v0.8.10).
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
