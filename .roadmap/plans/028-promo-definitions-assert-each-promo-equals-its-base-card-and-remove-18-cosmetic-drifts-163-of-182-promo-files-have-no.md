---
id: 28
title: Promo definitions: assert each promo equals its base card and remove 18 cosmetic drifts (163 of 182 promo files have no test)
type: refactor
version: 0.1.0
status: done
created: 2026-12-03
---

# Plan 28: Promo definitions: assert each promo equals its base card and remove 18 cosmetic drifts (163 of 182 promo files have no test)
> Type: refactor · Target: v0.1.0

## 🎯 Target Scope & Boundaries
- **Core objective:** Make promo reprints unable to drift from their base card. 182 promo definitions exist (p1 32, p2 32 by number, p3 59, p4 8, c1 9, c2 10, cc1 6, d23 16, pd1 9); only 19 have a test file (pd1 6, p3 7, p4 5, d23 1) and 163 have none. A scan comparing each promo to its same-name base found 21 differences: 3 behaviour/wording differences (Pocahontas, Oswald, Bruno: items 20, 21), and 18 cosmetic ones: ability-title capitalization ("LET'S GO HOME" vs "Let's Go Home") in 15 D23/P1 files, "Shift 3 {I}" vs "Shift 3" titles (p3-041, p1-030), a "Challenger +3 (While challenging, ...)" reminder text (p1-019), and a comment-only difference (d23-013).
- **Out of scope:** Changing rules behaviour (items 20, 21); adding card tests that assert card-specific outcomes.

## 🏗️ Architectural Blueprint
- **Files to create:** one test in `lorcana-cards/src/cards/` (e.g. `promo-equivalence.test.ts`) that, for every promo file, loads the promo and its same-name base and asserts equal `cost`, stats, `inkType`, abilities (ignoring ids, printings, set, number, rarity, i18n), and that the promo's `reprints` point at an existing printing.
- **Files to modify:** the 18 cosmetic-drift promo scripts (normalise title case and reminder text to the base's) or the test's normaliser, whichever upstream's style prefers.
- **Downstream impact:** none on rules; the app resolves promos by name or base, so a promo that equals its base changes nothing for it.

## ✅ Acceptance
- **Passes when:** the equivalence test runs over all 182 promo files and passes, with a written allow-list for any intended difference (D23 Oswald only if step 1 of item 21 says so)
  > accepted: 2026-12-03 8d03a7309: equivalence test runs over all 182 promos (183 pass incl. count guard); allow-list has one written entry (pd1-003, BUG-20)
- **Passes when:** the test fails when a promo's effect is changed (mutation check on pd1-003 before item 20)
  > accepted: 2026-12-03 mutation: dropping the pd1-003 allow-list entry fails Pocahontas - Guiding the Tribe (4vv): 182 pass 1 fail
- **Passes when:** no card behaviour changes and the card and engine suites keep the same named failures
  > accepted: 2026-12-03 abilities and stats untouched (text only); cards 10725 pass / 36 fail, engine 1371 / 2 = baseline, 0 new, 0 gone
- **Fails if:** the test is a snapshot that passes by construction, or skips promos without a base

## 🚶 Step-by-Step Checklist
- [x] Step 1: Write the promo vs base equivalence test; run it red on today's tree (expect the 21 differences) -> target: lorcana-cards/src/cards/promo-equivalence.test.ts
  > evidence: refactor/lorcana-promo-equivalence-test 8d03a7309: promo-equivalence.test.ts over 182 promos + 1 count guard. Red on 6de59de1c: 17 text drifts fail (hp bun). Mutation: removing the pd1-003 allow-list entry fails exactly that case (182 pass 1 fail). (2026-12-03)
- [x] Step 2: Normalise the 18 cosmetic drifts -> target: the d23, p1, p3 promo scripts named above
  > evidence: 8d03a7309: 17 promo texts set to the base's (15 title case, D23 Oswald and Bruno wording); no ability or stat change. Test 183 pass 0 fail; cards check-types 0; vp lint/fmt clean. Cherry-picks cleanly onto the app stack. Review: self spec + quality pass; no independent reviewer (data + test only). (2026-12-03)
- [x] Step 3: Verify suites; hand the allow-list to items 20 and 21 -> target: suites
  > evidence: hp bun suites on 8d03a7309: cards 10725 pass / 36 fail, engine 1371 / 2; comm vs baseline: 0 new, 0 gone. Allow-list handed to BUG-20 (pd1-003 entry can go once its fix merges). (2026-12-03)

## Context (app side)
- Consumer: illumineer.ink, /Users/jp/Desktop/Dev/project-ink. Pin file `.tcg-engines-pin`, source `.tcg-engines-repo`; RULES.md "Moving the pin".
- Plan #960 (verify every supported card ability), `.roadmap/plans/960-*.md`; handoff `.roadmap/notes/2026-12-03-960-engine-pin-handoff.md`.

## ⚖️ Rulings

- **Ruling (2026-12-03, claude):** Promo = rarity "special" (182 at 6de59de1c: 88 promo, 72 challenge, 22 unset). Scan: abilities equal base everywhere except pd1-003 (BUG-20); 20 text differences, 3 of them (Shift N {I} titles, cc1-004, cc1-006, p3-011) equal another base printing, so 17 normalised. Vaiana maps to Moana (BUG-23 note). Test matches any same-name base (Enchanted and reprints share abilities). Allow-list: pd1-003 only, until BUG-20 lands upstream.
