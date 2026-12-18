---
id: 80
title: Lorcana: the planner and the song play options ignore sing-cost boosts (Naveen's Ukulele, Atlantica Concert Hall, Record Player), so legal sings are hidden
type: bug
version: 0.1.3
status: done
created: 2026-12-10
---

# 🐛 Plan 80: Lorcana: the planner and the song play options ignore sing-cost boosts (Naveen's Ukulele, Atlantica Concert Hall, Record Player), so legal sings are hidden
> Type: bug · Target: v0.1.3

## 🔍 Symptom & Reproduction
- **Observed:** 2026-12-10 multi-singer audit (x9 case 8/8b): with only a boosted singer able to reach the song cost, the planner offers no sing and `getSongPlayOptions` reports SONG_NO_SINGER / `playCard(song)` picks ink and fails INSUFFICIENT_INK (Naveen's Ukulele, Atlantica - Concert Hall, Record Player). The shared threshold also takes max(Singer, cost + boost) where CR 8.11.3 adds them.
- **Expected:** One shared threshold, (largest Singer value, else printed cost) + every "+N cost to sing" boost, read with G and the registry by the validator, the planner (solo and Sing Together) and the play options.
- **Repro steps:** `.roadmap/notes/audit-2026-12-09/repro/extra/x9-sing-together.test.ts` on upstream 6de59de1c: 7 failing (43 pass); CR example Ursula - Vanessa (Singer 4) at Atlantica - Concert Hall (+2) cannot sing a cost-6 song.

## 🩺 Root Cause
- **Culprit:** `runtime-moves/rules/play-card-rules.ts` `getSingerThresholdForInstance` (max instead of sum); `automation/planner.ts` sing candidates and `lorcana-engine-base.ts` `getSongPlayOptions` call it without G and/or the registry.
- **Why:** Without G the this-turn boosts (Ukulele) are invisible, without the registry the static boosts (Atlantica, Record Player) are; the max formula predates CR 8.11.3. Fix: the sum formula, G and registry required parameters, and every caller passes both.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-18 x9 case 8/8b boosted-singer boards: planner offers the sing, play options enabled, playCard(song) picks the sing (stack audit repro BUG-80 0/7)
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-18 6 test files: 24 pass / 13 fail with the 3 engine files at 6de59de1c; 37/0 with fix; x9 43/7 upstream vs 50/0 fixed
- **Fails if:** the planner, the play options and the validator disagree on a sing, a Singer character without boosts changes, or the suites/fuzz regress.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: x9 on upstream 6de59de1c: 7 fail / 43 pass; new card tests 13 fail before the fix (2026-12-18)
- [x] Step 2: Apply the fix
  > evidence: e5e552cdf: getSingerThresholdForInstance = (Singer or cost) + boosts; planner and getSongPlayOptions pass G and registry (2026-12-18)
- [x] Step 3: Verify suite is green
  > evidence: fix e5e552cdf (branch fix/lorcana-sing-cost-modifiers-in-planner-and-play-options, from 6de59de1c): engine 1371/2, cards 10548/36, 0 new vs upstream; tsc 3/3 ok. Stack ink/app 6ee720a8a: engine 1525/1, cards 11005/7, 0 new vs c56be0f56; tsc 3/3; audit repro BUG-80 0/7 failing (all 7 x9 repros fixed), 0 regression; fuzz 2000x1200 1200/1200 winners GATE PASS. Verifier (sonnet) CONFIRMED. (2026-12-18)

## 🎯 Target Scope & Boundaries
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
- [x] Step 1: Re-run x9 on the current stack; record the Singer + boost ruling from the Comprehensive Rules -> target: ruling
  > evidence: ruling recorded (owner, 2026-12-17, CR 2.2.0 8.11.3); x9 re-run on upstream 7 fail, on fix 50/0 (2026-12-18)
- [x] Step 2: Pass G and the registry through every getSingerThresholdForInstance caller (one shared path) -> target: engine files
  > evidence: play-card-rules.ts G/registry required; planner (solo + Sing Together) and getSongPlayOptions pass both; validator already did (2026-12-18)
- [x] Step 3: Move the repro into the engine's tests -> target: tests
  > evidence: boost cases ported into Ukulele, Atlantica x2, Record Player, Isabela, Ancestral Guitar card tests (37/0) (2026-12-18)
- [x] Step 4: Full suites and check-types on hp; record before/after counts -> target: suite run
  > evidence: suites on fivem (hp offline): fix e5e552cdf (branch fix/lorcana-sing-cost-modifiers-in-planner-and-play-options, from 6de59de1c): engine 1371/2, cards 10548/36, 0 new vs upstream; tsc 3/3 ok. Stack ink/app 6ee720a8a: engine 1525/1, cards 11005/7, 0 new vs c56be0f56; tsc 3/3; audit repro BUG-80 0/7 failing (all 7 x9 repros fixed), 0 regression; fuzz 2000x1200 1200/1200 winners GATE PASS. (2026-12-18)
- [x] Step 5: Cherry-pick (-x) onto the app stack and add to the next handoff note -> target: `.roadmap/notes/`
  > evidence: cherry-picked onto ink/app as 6ee720a8a (stack planner uses getOrBuildCommittedStateRegistry); handoff note updated (2026-12-18)

## ⚖️ Rulings

- **Ruling (2026-12-17, owner):** Rules answer (CR 2.2.0, effective 2026-07-09, 8.11.3, added in the Wilds Unknown update): "If an effect says a character 'counts as having +N cost to sing songs' and is applied to a character with Singer, the number from Singer is combined with the +N to get the total cost the character counts as to sing songs." CR example: Ursula - Vanessa (cost 2, Singer 4) at Atlantica - Concert Hall (+2) counts as 6. So the values ADD. The engine is wrong today: play-card-rules.ts getSingerThresholdForInstance returns max(Singer, printed cost + boost), i.e. 4 for the CR example. Correct formula: (largest Singer value if any, else printed cost) + every "+N cost to sing" boost; several Singer grants still take the largest (Singer is a value, not a modifier). Scope therefore grows: fix the shared threshold function (validator, planner and play options all read it), not only the planner wiring. Cards whose behaviour changes: any Singer character under Naveen's Ukulele 006-031, Atlantica - Concert Hall 004-033/009-034, Record Player 004-032 (Stitch with Singer) and Ancestral Guitar 014-031. Existing tests to re-check: those five cards' tests and x9-sing-together (none assert the max rule for a Singer character as far as grep shows). Note: the repo's lorcana-rules skill carries an older CR copy without 8.11.2/8.11.3; the current PDF is files.disneylorcana.com/Comprehensive-Rules_2.2.0-EN.pdf.
