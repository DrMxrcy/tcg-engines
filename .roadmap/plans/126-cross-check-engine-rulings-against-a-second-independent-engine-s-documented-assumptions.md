---
id: 126
title: Cross-check engine rulings against a second independent engine's documented assumptions
type: chore
version: 0.3.0
status: planned
created: 2026-12-19
---

# Plan 126: Cross-check engine rulings against a second independent engine's documented assumptions
> Type: chore · Target: v0.3.0

## 🎯 Target Scope & Boundaries
- **Core objective:** read the per-card implementation manifest and rules-assumption list of an independent full-card Lorcana engine (Python, sets 1-14; repo noted in the idea note), list every assumption about a rule or a card interaction, and compare each with our engine on `ink/app`. For each difference: settle it from CR 2.3.0, release notes or LorcanaJSON clarifications, record a ruling, and route an engine defect with `roadmap.py bug --found-in <this id>`.
- **Out of scope:** copying code or data (no license: read only); its AI and deck tools; fixing anything inside this item.
- Internal only: inspired by third-party repos the owner shared on 2026-12-19 (private use approved; do not cite them in upstream PRs, public changelogs or app copy; no code copied — several have no license).

## 🏗️ Architectural Blueprint
- **Files to create:** `.roadmap/notes/<date>-second-engine-assumptions-diff.md` (assumption, its reading, ours, source that settles it, verdict).
- **Files to modify:** none.
- **Downstream impact:** rulings and bugs only.

## ✅ Acceptance
- **Passes when:** every rules assumption in its manifest is listed with our behavior (path:line or test) and a verdict: same, they are wrong (cite rule), we are wrong (bug filed), or unsettled (question recorded).
- **Passes when:** each "we are wrong" verdict has a reproduction test reference or a filed bug with repro steps.
- **Fails if:** a verdict rests on either engine's behavior alone without a CR, release-note or official-clarification citation.

## 🚶 Step-by-Step Checklist
- [ ] Step 1: Extract its assumptions list (read-only, one file at a time via gh api; do not clone) -> target: .roadmap/notes
- [ ] Step 2: Compare each with our engine and settle from official sources; write verdicts -> target: .roadmap/notes
- [ ] Step 3: File bugs for "we are wrong" rows and rulings for settled questions -> target: roadmap
