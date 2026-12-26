---
id: 390
title: Lorcana: moved damage may leave John Smith out as the source
type: bug
version: 0.8.11
status: planned
created: 2026-12-25
---

# 🐛 Plan 390: Lorcana: moved damage may leave John Smith out as the source
> Type: bug · Target: v0.8.11

## 🔍 Symptom & Reproduction
- **Observed:** An opponent has one John Smith - Undaunted Protector and you move damage (Cheshire Cat - Inexplicable, Mim's Malice). The engine accepts another character as the source with John Smith as the destination, swaps [John Smith, own] to own to John Smith without saying so, and accepts John Smith to John Smith. RAV_Kyle ruled on 2026-02-20 that he must be the first choice (the source) if he is legal for it, even undamaged, and that the destination is another character (https://discord.com/channels/1144046303437930636/1474207964523921458, https://discord.com/channels/1144046303437930636/1474197739373072597; CR 1.9.2.4). With two of them, either may be either choice. The Mim's Malice test added by BUG-348 pins the wrong result and has to change. The Queen - Commanding Presence and Painting the Roses Red already match the ruling. Confirmed with a probe on ink/app aedd75d77 (v0.8.10).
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
