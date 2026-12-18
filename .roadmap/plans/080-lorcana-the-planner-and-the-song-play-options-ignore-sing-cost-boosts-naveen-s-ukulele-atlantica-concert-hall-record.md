---
id: 80
title: Lorcana: the planner and the song play options ignore sing-cost boosts (Naveen's Ukulele, Atlantica Concert Hall, Record Player), so legal sings are hidden
type: bug
version: 0.1.3
status: planned
created: 2026-12-10
---

# 🐛 Plan 80: Lorcana: the planner and the song play options ignore sing-cost boosts (Naveen's Ukulele, Atlantica Concert Hall, Record Player), so legal sings are hidden
> Type: bug · Target: v0.1.3

## 🔍 Symptom & Reproduction
- **Observed:**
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
- [ ] Step 3: Verify suite is green## 🎯 Target Scope & Boundaries
- **Core objective:** CR 8.11.2: effects that make a character count as more cost to sing apply to singing alone and inside Sing Together. The move validator already applies them (singing succeeds when sent), but planner.ts:2183-2189 and 2200-2209 call getSingerThresholdForInstance without G and without the registry, so this-turn boosts (Naveen's Ukulele) and static boosts (Atlantica Concert Hall 004/033 and 009/034, Record Player 004/032) are skipped and the bot never offers those sings. getSongPlayOptions in lorcana-engine-base.ts (~5545-5600) omits the registry, so getPlayCardDisabledReason returns SONG_NO_SINGER and playCard(song) with no cost picks ink and fails with INSUFFICIENT_INK for a character boosted by a location or item. Check whether the app's play button uses this path.
- **Out of scope:** the Sing Together rules themselves (tested correct 2026-12-10: thresholds, illegal participants, Singer + Singer, per-singer triggers, shift, Second Star with two Elsas). Open rules question to settle first, as a ruling: does Singer N plus a "+N cost to sing" boost take the larger value (engine today) or add?
- **Found by:** the 2026-12-10 multi-singer audit, evidence in `.roadmap/notes/audit-2026-12-09/README.md`.

## 🏗️ Architectural Blueprint
- **Files:** `automation/planner.ts:2182-2240`, `lorcana-engine-base.ts` getSongPlayOptions / getPlayCardDisabledReason, shared helper getSingerThresholdForInstance (under `submodules/lorcana/packages/lorcana/lorcana-engine/src/`)
- **Repro (7 failing tests, controls pass):** `.roadmap/notes/audit-2026-12-09/repro/extra/x9-sing-together.test.ts` (case 8 and case 8b)
- **Downstream impact:** the app's play button for songs and its bots.

## ✅ Acceptance
- **Passes when:** with only a boosted singer able to reach the song cost, the planner offers the sing (solo and Sing Together) for Ukulele, Atlantica and Record Player
- **Passes when:** getPlayCardDisabledReason is null and playCard(song) picks the sing cost in the same boards
- **Passes when:** the Singer + boost ruling is recorded and tested
- **Passes when:** the repro fails before the fix and passes after, on `fix/lorcana-sing-cost-modifiers-in-planner-and-play-options` cut from upstream main; full suites and check-types on hp show no new failure against the stack baseline

## 🚶 Step-by-Step Checklist
- [ ] Step 1: Re-run x9 on the current stack; record the Singer + boost ruling from the Comprehensive Rules -> target: ruling
- [ ] Step 2: Pass G and the registry through every getSingerThresholdForInstance caller (one shared path) -> target: engine files
- [ ] Step 3: Move the repro into the engine's tests -> target: tests
- [ ] Step 4: Full suites and check-types on hp; record before/after counts -> target: suite run
- [ ] Step 5: Cherry-pick (-x) onto the app stack and add to the next handoff note -> target: `.roadmap/notes/`

## ⚖️ Rulings

- **Ruling (2026-12-17, owner):** Rules answer (CR 2.2.0, effective 2026-07-09, 8.11.3, added in the Wilds Unknown update): "If an effect says a character 'counts as having +N cost to sing songs' and is applied to a character with Singer, the number from Singer is combined with the +N to get the total cost the character counts as to sing songs." CR example: Ursula - Vanessa (cost 2, Singer 4) at Atlantica - Concert Hall (+2) counts as 6. So the values ADD. The engine is wrong today: play-card-rules.ts getSingerThresholdForInstance returns max(Singer, printed cost + boost), i.e. 4 for the CR example. Correct formula: (largest Singer value if any, else printed cost) + every "+N cost to sing" boost; several Singer grants still take the largest (Singer is a value, not a modifier). Scope therefore grows: fix the shared threshold function (validator, planner and play options all read it), not only the planner wiring. Cards whose behaviour changes: any Singer character under Naveen's Ukulele 006-031, Atlantica - Concert Hall 004-033/009-034, Record Player 004-032 (Stitch with Singer) and Ancestral Guitar 014-031. Existing tests to re-check: those five cards' tests and x9-sing-together (none assert the max rule for a Singer character as far as grep shows). Note: the repo's lorcana-rules skill carries an older CR copy without 8.11.2/8.11.3; the current PDF is files.disneylorcana.com/Comprehensive-Rules_2.2.0-EN.pdf.
