---
id: 86
title: Lorcana: Closet Door Portal plays a revealed card of any cost for free (cost 6 or less not enforced)
type: bug
version: 0.1.2
status: active
created: 2026-12-11
---

# 🐛 Plan 86: Lorcana: Closet Door Portal plays a revealed card of any cost for free (cost 6 or less not enforced)
> Type: bug · Target: v0.1.2

## 🔍 Symptom & Reproduction
- **Observed:** playFilters (cost <= 6) are copied into the selection context in selection-context.ts but never checked when the scry resolves. Printed: "reveal a character, item, or location card with cost 6 or less and play it for free." Probe: chore-37-probes/slice-4/p3.test.ts (a cost-7 card can't be played this way): received success, card played. Census other scry play-for-free filters.
- **Expected:** Printed: "reveal a character, item, or location card with cost 6 or less and play it for free"; a cost-7 card cannot be chosen.
- **Repro steps:** CHORE-37 probe CLOSETDOORPORTAL|WHOSTHERE; 013/items/170-closet-door-portal.test.ts.

## 🩺 Root Cause
- **Culprit:** Card data 013/items/170-closet-door-portal.ts (and 004/characters/156, 218 The Queen - Diviner).
- **Why:** The cost limit sat in playFilters, which only the selection screen reads; the validator (scry-effect.ts passesScryFilter) and the planner read filters.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** a cost-6 card is refused, or a scry play destination other than those named changes

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: executor on hp review: probe "a cost-7 card can't be played this way" Expected false Received true on 6de59de1; 4 new tests fail (2026-12-12)
- [x] Step 2: Apply the fix
  > evidence: fix/lorcana-closet-door-portal-cost-limit 289a66f0f: probe + cards 525 pass / 1 fail (pre-existing Transformed Chef, baseline); tsc 0/0; vp fmt clean; review: parent self-review of the data diff; suites hp review 6de59de1+289a66f0f: engine 1371/2, cards 10541/36 vs 1371/2, 10537/36: 0 new failures (2026-12-12)
- [ ] Step 3: Verify suite is green

## ⚖️ Rulings

- **Ruling (2026-12-12, agent):** Printed 013-170 Closet Door Portal: "reveal a character, item, or location card with cost 6 or less and play it for free." "For free" replaces the ink cost (CR 1.5.5.3, 4.3.2.2); it does not lift the eligibility filter. Cause: the cost limit was in playFilters, read only by selection-context.ts:760; the validator (scry-effect.ts:255) and planner (planner.ts:646) read filters. Fix: card data only, cost lte 6 moved into filters (the Robin Hood - Sharpshooter / Chief Bogo shape). Census of scry cards with a free play destination: playFilters used only by Closet Door Portal and The Queen - Diviner 004-156/218 (cost 3 or less; fixed the same way, a cost-4 item can no longer be played free, hand still works). Down in New Orleans, Robin Hood, Chief Bogo already enforce via filters; Oswald, Simba, Let's Get Dangerous, Fairy Godmother, Mufasa, Mulan Reflecting have no cost limit. ScryPlayDestination.playFilters stays in the types (public shape) though nothing reads it.
