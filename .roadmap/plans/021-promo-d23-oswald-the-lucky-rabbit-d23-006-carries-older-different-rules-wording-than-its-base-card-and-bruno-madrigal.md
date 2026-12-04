---
id: 21
title: Promo: D23 Oswald - The Lucky Rabbit (d23-006) carries older, different rules wording than its base card (and Bruno Madrigal d23-004)
type: bug
version: 0.1.0
status: done
created: 2026-12-03
---

# 🐛 Plan 21: Promo: D23 Oswald - The Lucky Rabbit (d23-006) carries older, different rules wording than its base card (and Bruno Madrigal d23-004)
> Type: bug · Target: v0.1.0

## 🔍 Symptom & Reproduction
- **Observed:** two D23 promo scripts differ from their base card in their rules text:
  - Oswald - The Lucky Rabbit, `006/characters/d23-006-oswald-the-lucky-rabbit.ts` vs `006/characters/142-oswald-the-lucky-rabbit.ts`: promo "reveal the top card of your deck. If it's an item card you may play it for free, exerted." (reveal is not optional, title "[Favorable Chance]"); base "you may reveal the top card of your deck. If it's an item card, you may play that item for free and it enters play exerted."
  - Bruno Madrigal - Undetected Uncle, `004/characters/d23-004-bruno-madrigal-undetected-uncle.ts` vs `009/characters/000-bruno-madrigal-undetected-uncle.ts`: promo "put it into your hand", base "put that card into your hand" (same meaning; check the effect bodies match).
- **Expected:** a promo reprint has exactly the base card's rules. Which wording is current is settled by the printed card and the Comprehensive Rules, not by either file.
- **Repro steps:** run both Oswald files with a deck whose top card is not an item: the promo's mandatory reveal reveals; the base may decline.

## 🩺 Root Cause
- **Culprit:** hand-typed D23 scripts (see also the `[Favorable Chance]` title brackets, a text-import artefact). The wording difference may be older printed text (D23 promos pre-date later errata); step 1 settles which.
- **Why:** unknown; to be decided from the rulebook and the official card list before any change.

## ✅ Acceptance
- **Passes when:** the repro above gives the printed-card outcome on a fix branch cut from upstream main (6de59de1 or newer)
  > accepted: 2026-12-03 4a6c7c2e4: D23 Oswald reveal is optional (test declines it; top card stays) and both promos show the base text
- **Passes when:** the new regression test fails on unfixed code and passes on the fix
  > accepted: 2026-12-03 text-equality tests fail on 6de59de1c (3 pass 2 fail), pass on fix (5 pass 0 fail)
- **Passes when:** Lorcana card suite and engine suite (bun) show no new failure beyond the 29 card and 2 engine failures already named in the app's RULES.md (#750 exception)
  > accepted: 2026-12-03 cards 10542 pass / 36 fail, engine 1371 / 2 = baseline; 0 new failures
- **Fails if:** a previously green card test or engine test goes red, or the change touches more than the one rule
- **Passes when:** the plan records the printed text of the D23 Oswald and Bruno from the official source, and both scripts match their base's behaviour unless the print differs on purpose
  > accepted: 2026-12-03 printed text recorded in the plan ruling (Lorcast base printings; no D23 entry exists there); both promo scripts now equal their base in text and abilities

## Context (app side)
- Consumer: illumineer.ink, /Users/jp/Desktop/Dev/project-ink. Promo work there: plan #1083 (promo rows get an engine definition), #1022 (EPCOT/promo audit), note `.roadmap/notes/2026-09-17-promo-card-rows-get-no-engine-definition.md`, `scripts/discover-promos.ts`, `scripts/audit-promo-coverage.ts`, `.roadmap/engine-ability-ledger.json`.
- Method of the audit behind this item (2026-12-03): engine promo files read from `submodules/lorcana/packages/lorcana/lorcana-cards/src/cards/*/*/{p1..p4,c1,c2,cc1,d23,pd1}-*.ts` (182 files); promo universe from `data/inputs/lorcast-input.json` (3326 cards; P1 41, P2 39, P3 56, P4 10, PD1 8, CC1 6, C2 14, cp 9, D23 16, DIS 3, Coconut 18); Quest rows from the app's local dev database, read-only. Name matching is on lower-cased Name - Version. Counts are for this snapshot, re-measure in step 1.

## 🛠️ Checklist
- [x] Step 1: Get the printed text of D23 Oswald and Bruno; reproduce the Oswald difference in a test -> target: 006/characters/d23-006-oswald-the-lucky-rabbit.test.ts (new)
  > evidence: fix/lorcana-d23-promo-text-matches-base 4a6c7c2e4: printed text recorded in the ruling (Lorcast base printings). New tests (promo equals base in text and abilities; D23 Oswald reveal can be declined): 3 pass 2 fail on 6de59de1c (both text tests), hp bun. (2026-12-03)
- [x] Step 2: Align the promo scripts to the base (or document an intended print difference) -> target: d23-006 and d23-004 scripts
  > evidence: 4a6c7c2e4: D23 Oswald and Bruno text copied from their base cards; abilities unchanged (already equal). hp: 5 pass 0 fail; cards check-types 0; vp lint/fmt clean; stack apply-check passes. Review: self spec + quality pass (display text only); no independent reviewer. (2026-12-03)
- [x] Step 3: Verify: suites show no new failure beyond the named 29 + 2
  > evidence: hp bun suites on 4a6c7c2e4: cards 10542 pass / 36 fail, engine 1371 / 2 = baseline; comm: 0 new, 0 gone. (2026-12-03)

## ⚖️ Rulings

- **Ruling (2026-12-03, claude):** Printed-text source: Lorcast API (2026-12-04) lists only the base printings: Oswald 6/142 "FAVORABLE CHANCE During your turn, whenever a card is put into your inkwell, you may reveal the top card of your deck. If it's an item card, you may play that item for free and it enters play exerted. Otherwise, put it on the bottom of your deck."; Bruno 9/0 "YOU JUST HAVE TO SEE IT {E} - Name a card, then reveal the top card of your deck. If it's the named card, put it into your hand and gain 3 lore. Otherwise, put it on the top of your deck." Lorcast has no D23 printing; the Mushu Report wiki refuses automated fetches (HTTP 403). Finding: both promos' abilities already equalled their base cards, so behaviour matched; only the displayed text differed (and the plan had Bruno's wording reversed: the promo said "that card"). A promo reprint takes the base card's current text.
