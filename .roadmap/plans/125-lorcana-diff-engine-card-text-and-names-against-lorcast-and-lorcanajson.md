---
id: 125
title: Lorcana: diff engine card text and names against Lorcast and LorcanaJSON
type: chore
version: 0.3.0
status: planned
created: 2026-12-19
---

# Plan 125: Lorcana: diff engine card text and names against Lorcast and LorcanaJSON
> Type: chore · Target: v0.3.0

## 🎯 Target Scope & Boundaries
- **Core objective:** a repeatable script that compares each engine card (name, version, cost, inkable, ink, strength, willpower, lore, move cost, classifications, keywords, rules text) with Lorcast and LorcanaJSON, and writes a mismatch report. Known kinds of drift to expect: name casing that differs between printings (HeiHei vs Heihei, "Strike A Good Match", Enchanted titles), symbol glitches in source data (a Challenger reminder printing {1} instead of {S}), and cost formatting ("{E}, 2 {I}"). Each mismatch is triaged: engine wrong (route with `roadmap.py bug --found-in 125`), source wrong (record), or cosmetic (record). Keep a corrections list with a "stale" check so a source fix shows up on the next run.
- **Out of scope:** ability behavior (CHORE-121, CHORE-113); fixing any card inside this item.
- Internal only: inspired by third-party repos the owner shared on 2026-12-19 (private use approved; do not cite them in upstream PRs, public changelogs or app copy; no code copied — several have no license).

## 🏗️ Architectural Blueprint
- **Files to create:** a scratch or repo-local script (not shipped in a package), the report and corrections list under `.roadmap/notes/`.
- **Files to modify:** none in the engine.
- **Downstream impact:** bugs filed from the report; a list the app can use for its own card checks.

## ✅ Acceptance
- **Passes when:** the report covers every engine card in sets 1-14 and the promo sets, with counts per mismatch kind and per set.
- **Passes when:** every mismatch is triaged as engine-wrong (bug filed), source-wrong or cosmetic, and the corrections list reports stale entries.
- **Fails if:** engine card files change inside this item, or the script needs network access in tests.

## 🚶 Step-by-Step Checklist
- [ ] Step 1: Script: load engine cards, Lorcast per set and LorcanaJSON allCards; match by set + collector number, fall back to full name -> target: .roadmap/notes
- [ ] Step 2: Run it, write the report, triage sets 1-7 -> target: .roadmap/notes
- [ ] Step 3: Triage sets 8-14 and promos; file bugs for engine-wrong rows -> target: .roadmap/notes
