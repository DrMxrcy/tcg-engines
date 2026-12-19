---
id: 127
title: Move Hades - Dark Usurper out of folder 015 / set15 before the real Set 15 (Into the Inkdark, 2027-02-12) lands
type: chore
version: 0.3.0
status: done
created: 2026-12-19
---

# Plan 127: Move Hades - Dark Usurper out of folder 015 / set15 before the real Set 15 (Into the Inkdark, 2027-02-12) lands
> Type: chore · Target: v0.3.0

## 🎯 Target Scope & Boundaries
- **Core objective:** Hades - Dark Usurper leaves placeholder folder 015 and set id set15 so the real Set 15 (Into the Inkdark, 2027-02-12) can use both; it lives in a dedicated promo folder and set id and stays illegal in every format.
- **Out of scope:** any rules or text change to Hades; other promo cards; adding Set 15.

## 🏗️ Architectural Blueprint
- **Files to create:** `lorcana-cards/src/cards/promo/` (git mv of `015`).
- **Files to modify:** card file (set/setCode `promo`), `catalog-data.ts`, `promo/index.ts`, `package.json` export `./cards/promo`, aux kv, printing metadata, identity registry.
- **Schema/interface changes:** package export `./cards/015` renamed `./cards/promo` (no consumer in repo or app); printing ids `set15-c3-*` renamed `promo-c3-*` (never shipped to the app pin).
- **Downstream impact:** app: none today (its pin has no Hades); tell it the new printing ids with the next pin handoff.

## ✅ Acceptance
- **Passes when:** `git grep set15` and `cards/015` find nothing under submodules/lorcana/packages; Hades is filed as promo with short id hDu, ci_hDu and art ids unchanged
  > accepted: 2026-12-19 git grep set15-c3, cards/015, all015 empty (verifier); hDu, ci_hDu, art ids unchanged
- **Passes when:** Hades card tests (incl. real format lookup: CARD_SET fails in every format) and the full engine/card suites pass with 0 new failures
  > accepted: 2026-12-19 Hades tests incl. CARD_SET fails in every LORCANA_FORMATS entry pass; suites 0 new
- **Fails if:** Hades becomes legal in any format, its behaviour or tests change, or a short/canonical id changes

## 🚶 Step-by-Step Checklist
- [x] Step 1: Move folder 015 to promo and rename set id and printing ids in card file, aux kv, printing metadata and identity registry -> target: git grep clean
  > evidence: 7e039d3eb (stack 55745eac3): git mv cards/015 -> cards/promo, set/setCode promo, printings promo-c3-028a/028b/029-challenge in aux kv, printing metadata, identity registry; git grep set15 / cards/015 / all015: none (2026-12-19)
- [x] Step 2: Run Hades tests and the full suites on the stack -> target: 0 new failures, still illegal everywhere
  > evidence: stack 55745eac3 (683335320 + e2ec101e7, 48b65c845, 55745eac3): check-types 3 pkgs 0; engine 1577 pass 1 fail, cards 11029 pass 7 fail, 0 new; fuzz 60/60 GATE PASS; Sonnet verifier CONFIRMED all three (suites rerun 1577/1, 10923/0 vs base) (2026-12-19)
