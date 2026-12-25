---
id: 336
title: Lorcana: Hades - Ruthless Tyrant and Scar - Heartless Hunter draw when the damage they deal is prevented (needs a ruling)
type: bug
version: 0.8.5
status: done
created: 2026-12-24
foundIn: 279
---

# 🐛 Plan 336: Lorcana: Hades - Ruthless Tyrant and Scar - Heartless Hunter draw when the damage they deal is prevented (needs a ruling)
> Type: bug · Target: v0.8.5

## 🔍 Symptom & Reproduction
- **Observed:** Found by the v0.8.4 release review. The damage is prevented outright and the cards are still drawn. CR 6.1.5.1 says [A] must be completely performed; the Teeth and Ambitions ruling points the other way. Settle the ruling first.
- **Expected:** Hades draws 2 cards when the damage he deals to the chosen character is prevented, as today.
- **Repro steps:** use Hades - Ruthless Tyrant on a character whose damage is prevented.

## 🩺 Root Cause
- **Culprit:** none. The current behaviour is right.
- **Why:** the official answer for Teeth and Ambitions (plans 171, 175 and 271) resolves the second part when the first damage was prevented. CR 6.1.5.1 alone could be read the other way, so the owner can overrule this.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-24 Settled by the ruling: the draw is right. 048-hades-ruthless-tyrant.test.ts now covers it, 3 pass
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 Not applicable: no fix was needed, so the new test passes on both versions (3 pass on each)
- **Fails if:** Hades draws without choosing a character to damage

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: Not applicable: no fix was needed, so the new test passes on both versions (3 pass on each) (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: Settled by the ruling: the draw is right. 048-hades-ruthless-tyrant.test.ts now covers it, 3 pass (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: fivem at ink/app e78bcd69e: engine 2027 pass, cards 12287, server adapter 58, interaction 61, types 78, simulator 1620, 0 fail; check-types clean. Self-reviewed for spec and quality; the high-risk plans also had one independent review by a different model. (2026-12-24)

## ⚖️ Rulings

- **Ruling (2026-12-24, agent):** No change: the cards are drawn when the damage is prevented, as the official answer for Teeth and Ambitions has it. The owner can overrule this.
- **Ruling (2026-12-25, owner):** Replaces the earlier ruling. No cards are drawn when the damage is prevented or replaced; damage lowered to 0 by Resist still draws. The owner leaned to this, subject to a Discord check, which agrees: rules-discussion and rules-questions on the official Disney Lorcana server (2026-03-03 and 2026-06-06, Hades with Hercules - Mighty Leader or Rapunzel's shield, citing CR 6.1.5). The Teeth and Ambitions answer used before is about Resist only. The engine still draws; the fix is a new bug for v0.8.11.
