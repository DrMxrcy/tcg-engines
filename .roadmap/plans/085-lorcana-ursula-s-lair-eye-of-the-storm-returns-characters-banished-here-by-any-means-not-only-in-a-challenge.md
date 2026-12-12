---
id: 85
title: Lorcana: Ursula's Lair - Eye of the Storm returns characters banished here by any means, not only in a challenge
type: bug
version: 0.1.2
status: done
created: 2026-12-11
---

# 🐛 Plan 85: Lorcana: Ursula's Lair - Eye of the Storm returns characters banished here by any means, not only in a challenge
> Type: bug · Target: v0.1.2

## 🔍 Symptom & Reproduction
- **Observed:** SLIPPERY HALLS trigger is {event:"banish", on:"CHARACTERS_HERE"} with no challenge condition (Scar uses banish-in-challenge). Printed: "Whenever a character is banished in a challenge while here, you may return them to your hand." Probe: chore-37-probes/slice-4/p2.test.ts (not triggered when banished by an effect): resident banished by an action returned to hand.
- **Expected:** Printed: "Whenever a character is banished in a challenge while here, you may return them to your hand" (CR 4.6.2): only banishes in a challenge.
- **Repro steps:** CHORE-37 probe slice-4/p2.test.ts SLIPPERYHALLS; 004/locations/068-ursulas-lair-eye-of-the-storm.test.ts.

## 🩺 Root Cause
- **Culprit:** Card data 004/locations/068-ursulas-lair-eye-of-the-storm.ts and p1-035 promo.
- **Why:** The trigger was a plain banish on characters here with no in-challenge restriction.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-12 2026-12-12 audit repro on ink/app 52dec9483: BUG-85 repros pass (or no repro entry), 0 regression
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-12 2026-12-12 BUG-85: regression test failed on upstream 6de59de1 and passes on the fix branch and on ink/app (d11eec41d)
- **Fails if:** a character banished here in a challenge stops returning, or another location trigger changes

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: executor on hp review4: probe SLIPPERYHALLS "Expected discard Received hand" on 6de59de1; new tests fail (Expected 0 Received 1) (2026-12-12)
- [x] Step 2: Apply the fix
  > evidence: fix/lorcana-ursulas-lair-challenge-only ab44b1c9c: 004/locations 29 pass / 0 fail; probe passes; tsc 0/0; vp fmt clean; review: parent self-review of the data diff; suites hp b7 6de59de1+ab44b1c9c: engine 1371/2, cards 10541/36 vs 1371/2, 10537/36: 0 new failures (2026-12-12)
- [x] Step 3: Verify suite is green
  > evidence: cherry-picked as d11eec41d; on ink/app 52dec9483 (pushed): stack suites engine 1504/1, cards 10966/7 vs fd9638fe8 1448/1, 10881/7: 0 new failures, tsc 0/0; audit repro 240 tests 218 pass 19 known-fail 0 regression; fuzz 1200 GATE PASS (concessions 47->46, same 9 action-limit seeds); handoff .roadmap/notes/2026-12-12-v0.1.2-pin-candidate-52dec9483.md (2026-12-12)

## ⚖️ Rulings

- **Ruling (2026-12-12, agent):** Printed Ursula's Lair - Eye of the Storm 004-068 / P1-035: "Whenever a character is banished in a challenge while here, you may return them to your hand." CR 4.6.2 (in a challenge), 4.6.9 Example B, 6.1.13.5 (while here). Cause: card data had no in-challenge restriction. Fix: card data only, restrictions [{ type: "in-challenge" }] (the Marshmallow DURABLE shape, checked against event.happenedInChallenge). Census: only the two Ursula's Lair printings; Motunui (sets 3, 9) and The Library say "banished while here" (any banish, left); Kuzco's Palace uses challenged-and-banished; Thebes and Nomanisan use banish-in-challenge for the banisher; Pizza Planet and Perilous Maze trigger on challenged; Tiana's Palace and Khan Industries are static.
