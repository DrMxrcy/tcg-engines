---
id: 409
title: Lorcana: a character shifted by an effect ignores the choice to enter exerted
type: bug
version: 0.8.12
status: done
created: 2026-12-31
---

# 🐛 Plan 409: Lorcana: a character shifted by an effect ignores the choice to enter exerted
> Type: bug · Target: v0.8.12

## 🔍 Symptom & Reproduction
- **Observed:** Release review of v0.8.11, by reading, not reproduced yet: the Shift route in play-card-effect.ts passes only entersExerted of the effect, and its cardPlayed event has no choseExerted. Example: Mickey Mouse - Trumpeter shifts Pluto - Determined Defender onto a ready Pluto; the picker offers the choice, he stays ready. The code is the same in v0.8.10.
- **Expected:** A character with Bodyguard, or that may enter play exerted, enters exerted when its player chooses so, also when an effect shifts it (CR 8.3.2).
- **Repro steps:** Mickey Mouse - Trumpeter plays Pluto - Determined Defender onto a ready Pluto, with `enterPlayExerted: true`.

## 🩺 Root Cause
- **Culprit:** the Shift route of `play-card-effect.ts`.
- **Why:** It passed only the effect's own `entersExerted` and left the player's choice, and abilities that make a card enter exerted, out. The event did not say that the choice was made, so Merida - Wisp Conjurer did not see it.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-31 Trumpeter shifts Pluto exerted or ready as chosen, and Merida triggers only when exerted.
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-31 Fails on the e4e76d80b engine, passes on ffa1252e7.
- **Fails if:** a character shifted onto an exerted one becomes ready, or a card without the option enters exerted.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: 172-mickey-mouse-trumpeter.test.ts: the 'enters exerted as chosen' test fails on the e4e76d80b engine, the 'ready' one passes on both. (2026-12-31)
- [x] Step 2: Apply the fix
  > evidence: ffa1252e7. An independent read-only review (Sonnet) of a6c9783ae..fc5795f55 confirmed it. (2026-12-31)
- [x] Step 3: Verify suite is green
  > evidence: Full run on 3c37dcf76 (fivem): engine 2132 pass / 0 fail, cards 12512 / 0 (12494 before), server-adapter 60 / 0, interaction 61 / 0, types 79 / 0, simulator 1619 / 0, type checks clean. Random real-card games: 600 from 120000 on fc5795f55 and 300 from 130000 on 3c37dcf76, all clean. (2026-12-31)
