---
id: 124
title: Lorcana: deck format definitions omit Hyperia City (set 14) and the current Core ban list
type: bug
version: 0.3.0
status: done
created: 2026-12-19
---

# 🐛 Plan 124: Lorcana: deck format definitions omit Hyperia City (set 14) and the current Core ban list
> Type: bug · Target: v0.3.0

## 🔍 Symptom & Reproduction
- **Observed:** lorcana-types/src/decks/validate-deck.ts (ink/app 5b8b5bed3) LORCANA_FORMATS: infinity.allowedSets ends at "013" and core-constructed.allowedSets is FAB..013 ("Sets FAB through 013 are legal"), so a deck with any set 14 card fails Infinity (no rotation-state fallback there) and passes Core only through requiredRotationState. Core bans list Hiram Flaversham - Toymaker and Fortisphere; secondary sources (2026-12) say Core is sets 9-14 with My Adventure Book (set 13) the only Core ban since 2026-11-03, and the Tournament Rules PDF (2026-07-14) still says no current Core bans. LorcanaSetCode also stops at 014 with no later-set slot.
- **Expected:** Infinity allows every released set including 014; Core allows exactly the sets and bans in the official Ravensburger announcement in force today; a test pins both.
- **Repro steps:** `getDeckFormats` on a legal 60-card deck containing any set 14 card (e.g. Mickey Mouse - Best in Town) returns no "infinity"; a deck with 4 My Adventure Book returns "core-constructed".

## 🩺 Root Cause
- **Culprit:** `submodules/lorcana/packages/lorcana/lorcana-types/src/decks/validate-deck.ts` LORCANA_FORMATS (hand-maintained set lists and ban ids).
- **Why:** set lists and bans are updated by hand per set; set 14 and the November 2026 ban were never added. Step 1 must confirm the current Core sets and bans from an official Ravensburger source (start with "Update to Core Constructed Format and [Format Coconut]", 2026-11-03: https://disneylorcana.com/en/news/2026/11/update-to-core-constructed-format-and-format-coconut/, which the Coconut research quotes only for its Coconut ban) (ban announcement or Tournament Rules), not fan sites, and record it as a ruling.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-19 set 14 deck validates Core + Infinity; 4x My Adventure Book rejected in Core (BANNED_CARD), legal in Infinity; verifier CONFIRMED vs official pages
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-19 old code 4 fail / fix 47 pass
- **Fails if:** historical snapshot formats change; a card from an unreleased or Illumineer's Quest set becomes legal; the app's deck tagging for old queue data shifts (hand the app the change list).

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: validate-deck.test.ts new tests on old validate-deck.ts: 43 pass 4 fail (set-14 deck not Infinity/Core legal; My Adventure Book not banned in Core; ban lists differ) (2026-12-19)
- [x] Step 2: Apply the fix
  > evidence: fix edd322b2e (stack 089b81203): Core allowedSets FAB/WIW/WSP/WUN/013/014, Core bans [ph9]; Infinity + 014, bans [LsX]; 47 pass 0 fail; snapshot formats pinned unchanged (2026-12-19)
- [x] Step 3: Verify suite is green
  > evidence: stack 089b81203: check-types 3 pkgs 0; engine 1571 pass 1 fail, cards 11027 pass 7 fail, 0 new; fuzz 60/60 GATE PASS; Sonnet verifier CONFIRMED. App change list: set-14 cards Core+Infinity legal by set code; My Adventure Book makes a deck Core-illegal; Core no longer lists Hiram/Fortisphere bans (their sets are outside Core anyway) (2026-12-19)

## ⚖️ Rulings

- **Ruling (2026-12-19, official-source):** Official ban list as of 2026-11-03 (disneylorcana.com/en/news/2026/11/update-to-core-constructed-format-and-format-coconut/): Core Constructed bans My Adventure Book (ph9, set13-106) only; Infinity bans Hiram Flaversham - Toymaker only. Rotation 2026-08-04 (/en/news/2026/08/rotation/): Core = Fabled (set 9) onward, so sets 9-14 incl. Hyperia City (14, released Oct 2026). No official page states when a new set becomes legal; set 14 counted from its general release. Re-checked by verifier (HTTP 200).
