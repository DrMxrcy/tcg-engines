---
id: 124
title: Lorcana: deck format definitions omit Hyperia City (set 14) and the current Core ban list
type: bug
version: 0.3.0
status: planned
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
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** historical snapshot formats change; a card from an unreleased or Illumineer's Quest set becomes legal; the app's deck tagging for old queue data shifts (hand the app the change list).

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify suite is green
