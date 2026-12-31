---
id: 390
title: Lorcana: moved damage may leave John Smith out as the source
type: bug
version: 0.8.11
status: done
created: 2026-12-25
---

# 🐛 Plan 390: Lorcana: moved damage may leave John Smith out as the source
> Type: bug · Target: v0.8.11

## 🔍 Symptom & Reproduction
- **Observed:** An opponent has one John Smith - Undaunted Protector and you move damage (Cheshire Cat - Inexplicable, Mim's Malice). The engine accepts another character as the source with John Smith as the destination, swaps [John Smith, own] to own to John Smith without saying so, and accepts John Smith to John Smith. RAV_Kyle ruled on 2026-02-20 that he must be the first choice (the source) if he is legal for it, even undamaged, and that the destination is another character (https://discord.com/channels/1144046303437930636/1474207964523921458, https://discord.com/channels/1144046303437930636/1474197739373072597; CR 1.9.2.4). With two of them, either may be either choice. The Mim's Malice test added by BUG-348 pins the wrong result and has to change. The Queen - Commanding Presence and Painting the Roses Red already match the ruling. Confirmed with a probe on ink/app aedd75d77 (v0.8.10).
- **Expected:** John Smith is the source of every damage move he can be the source of, also without damage on him, and the destination only when he can't be the source. The two ends are different characters. With two of him, either one for either choice. With no legal destination nothing moves.
- **Repro steps:** The opponent has John Smith and another character, you have a damaged character. Play Mim's Malice (or use Violet Parr - Learning New Powers, Amethyst Coil, Mystical Rose) and move damage from your character to John Smith.

## 🩺 Root Cause
- **Culprit:** `validateAndNormalizeTargetSelection` in `targeting/runtime/target-analysis.ts`, the bot's `orderDamageMoveTargetVariants` in `automation/planner.ts`, and four card files.
- **Why:** The check only asked that John Smith was somewhere among the chosen cards, and a flat list was turned around until it fitted. The four card files also allowed only a damaged source, which their text does not say, so an undamaged John Smith was never a source there.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-31 193-john-smith-undaunted-protector.test.ts: 26 tests pass; the moves from the repro steps are refused and John Smith to another character is accepted
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-31 The John Smith test file on v0.8.10: the 7 new tests about moves he takes part in fail; all pass on the fix
- **Fails if:** John Smith can be left out as the source, `[John Smith, John Smith]` is accepted, or a damage move without him changes.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: 193-john-smith-undaunted-protector.test.ts: 7 tests fail on v0.8.10 (Mim's Malice, Violet Parr, Amethyst Coil, Mystical Rose, the bot) (2026-12-31)
- [x] Step 2: Apply the fix
  > evidence: e68f336c8 and 37b0265fb on ink/app: `isLegalDamageMove` decides for the answer check, the prompt and the bot; the damaged-only filter is gone from the four card files. Independent verifier (sonnet) found the undamaged and the three-target cases; both fixed after its report, that follow-up was self-reviewed (2026-12-31)
- [x] Step 3: Verify suite is green
  > evidence: Full suites: engine 2131 pass / 0 fail, cards 12455 / 0, server-adapter 60 / 0, interaction 61 / 0, types 78 / 0; check-types and lint clean; 600 random games with real cards on e68f336c8: 0 failures (2026-12-31)
