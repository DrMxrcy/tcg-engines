---
id: 333
title: Lorcana: six more cards miss printed targets or let you skip a mandatory effect (Aunt Cass, Tigger - Hunny Barbarian, Scrooge McDuck and more)
type: bug
version: 0.8.4
status: done
created: 2026-12-24
foundIn: 276
---

# 🐛 Plan 333: Lorcana: six more cards miss printed targets or let you skip a mandatory effect (Aunt Cass, Tigger - Hunny Barbarian, Scrooge McDuck and more)
> Type: bug · Target: v0.8.4

## 🔍 Symptom & Reproduction
- **Observed:** Found by the second v0.8.4 release review as siblings of 276 and 278. Aunt Cass - Biggest Fan, Anita Radcliffe - Dog Lover, Tigger - Hunny Barbarian, Mrs. Incredible - Determined Rescuer and Fix-It Felix, Jr. - Pint-Sized Hero offer only your own characters although the text has no "of yours". Scrooge McDuck - On the Right Track and Little John - Impermanent Outlaw can decline an effect without "may". Isabela Madrigal - Such a Lovely Voice gains lore for damage removed from an opponent's character.
- **Expected:** Each card offers the targets it prints ("chosen character" is any character) and asks only when it prints "may".
- **Repro steps:** Use Aunt Cass, Anita Radcliffe, Tigger - Hunny Barbarian, Mrs. Incredible, Fix-It Felix Jr. or Prepare Your Bot with only an opposing character as a match. Decline the effect of Scrooge - On the Right Track, Little John - Impermanent Outlaw or Olaf - Carrot Enthusiast. Use Isabela - Such a Lovely Voice at a location of an opponent.

## 🩺 Root Cause
- **Culprit:** The card files: six targets with `owner: "you"`, three effects wrapped in `optional`, one location count without `ownerScope: "you"`.
- **Why:** The files were written by hand and no test compared them with the printed text.

## ✅ Acceptance
- **Passes when:** all ten cards and their other printings follow the printed text
  > accepted: 2026-12-24 The reviewer compared a catalog dump of every printing of the ten cards with the printed text
- **Passes when:** the per-card tests fail on the old files and pass on the fix, and two catalog scans in `card-text-accuracy.test.ts` find the same mistake on any card
  > accepted: 2026-12-24 with the source of 4af072e49 these fail, on b7061a092 they pass: Aunt Cass, Tigger, Scrooge, Little John, Isabela, three Olaf tests, both catalog scans; the scan catches a reverted Tigger file too
- **Fails if:** a card without the mistake changes

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: with the source of 4af072e49 these fail, on b7061a092 they pass: 10 card tests, including both catalog scans (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: fbb5940b5: the card files, card-text-accuracy.test.ts (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: engine 1920 pass 0 fail, cards 12248 pass 0 fail, adapter 54 pass 0 fail, types/lint/format clean on b7061a092 (fivem) (2026-12-24)
