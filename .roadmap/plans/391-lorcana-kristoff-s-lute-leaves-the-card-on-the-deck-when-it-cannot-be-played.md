---
id: 391
title: Lorcana: Kristoff's Lute leaves the card on the deck when it cannot be played
type: bug
version: 0.8.11
status: done
created: 2026-12-25
---

# 🐛 Plan 391: Lorcana: Kristoff's Lute leaves the card on the deck when it cannot be played
> Type: bug · Target: v0.8.11

## 🔍 Symptom & Reproduction
- **Observed:** Kristoff's Lute: choosing "play" for a revealed card that needs Shift, a singer, or more ink than is available reports success, but the card stays on top of the deck, neither played nor discarded. "As if it were in your hand" allows Shift and singing (unofficial Winterspell set notes by the lead moderator, https://lorelicense.com/set-notes/unofficial-set-notes-winterspell/), and a card that is not played goes to the discard. The second option is also only labelled "Option 2". Confirmed with a probe on ink/app aedd75d77 (v0.8.10).
- **Expected:** The revealed card can be played in every way the player could play it: for ink, with Shift, or by singing. A card that is not played goes to the discard.
- **Repro steps:** Reveal a Shift character, a song or a card you can't pay with Kristoff's Lute (011/133).

## 🩺 Root Cause
- **Culprit:** `play-card-effect.ts` and `composed-effect-resolver.ts`: a revealed card had its own short play path that knew only the plain ink cost.
- **Why:** The path did not use the normal play rules, so Shift and singers were refused, and a refused play left the card on top of the deck. The new `play-revealed-card.ts` uses the validation and execution of a normal play.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-31 Kristoff's Lute, Dash Parr and illegal-answers tests: 33 pass / 0 fail.
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-31 15 new tests in 133-kristoffs-lute.test.ts fail on v0.8.10 and pass on the fix.
- **Fails if:** a card revealed by another effect, or a normal play from hand, changes.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: 133-kristoffs-lute.test.ts: 15 new tests fail on v0.8.10. (2026-12-31)
- [x] Step 2: Apply the fix
  > evidence: f8a733589 and 41113fcc4. An independent review (Sonnet) refuted the first version on Duo Shift, granted Shift and odd answers; those are fixed with regression tests. The second commit was self-reviewed. A card's own alternate cost was still missing here; step 4 adds it. (2026-12-31)
  > evidence: f8a733589 and 41113fcc4. An independent review (Sonnet) refuted the first version on Duo Shift, granted Shift and odd answers; those are fixed with regression tests. The second commit was self-reviewed. Known limit: a card's own alternate cost is not offered, filed as a separate bug. (2026-12-31)
- [x] Step 3: Verify suite is green
  > evidence: Full suites on 41113fcc4: engine 2132 pass / 0 fail, cards 12462 / 0, server-adapter 60 / 0, interaction 61 / 0, types 79 / 0. Random real-card games (20 x 30, from 50000): 19 of 20 runs clean; the one stuck game (50039, Dig a Little Deeper) also gets stuck on v0.8.10 and is filed and fixed as plan 407. (2026-12-31)
- [x] Step 4: Fix: Lorcana: a revealed card can't be paid with its own alternate cost (Kristoff's Lute, Dash Parr) -> target: TBD
  > evidence: 76c94599c and 2310abc51. The 6 tests for the printed alternate costs fail on v0.8.10 and pass on the fix. Independent review (Sonnet, read-only): payments, prompts and hidden information hold; it found that a bot limited to 4 options skipped the question, fixed in 2310abc51 with a test (self-reviewed). Full suites on that code: engine 2132 pass / 0 fail, cards 12492 / 0, server-adapter 60 / 0, interaction 61 / 0, types 79 / 0. Random real-card games: 20 x 30 from 70000 on ef63206ca and 60 from 80000 on 2310abc51, all clean. Not checked: how the app shows one question with cards from play and discard together (Maleficent & Diablo). (2026-12-31)

## 🐞 Found during build

- Step 4: Lorcana: a revealed card can't be paid with its own alternate cost (Kristoff's Lute, Dash Parr) (2026-12-31) — observed: Found while building plan 391. A card that Kristoff's Lute or Dash Parr - Super Fast reveals can be paid with ink, Shift, Duo Shift or singers, but not with the alternate cost printed on the card itself: Belle - Apprentice Inventor (banish one of your items), Scrooge McDuck - Resourceful Miser (exert 4 items), Hand-in-the-Box and Maleficent & Diablo (cards on the bottom of the deck). These costs work when the card is played from hand.
