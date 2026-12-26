---
id: 224
title: Lorcana: "same name" effects compare raw names and miss two-name cards and spelling variants (One and Only)
type: bug
version: 0.8.2
status: done
created: 2026-12-23
bugsFound: 257
---

# 🐛 Plan 224: Lorcana: "same name" effects compare raw names and miss two-name cards and spelling variants (One and Only)
> Type: bug · Target: v0.8.2

## 🔍 Symptom & Reproduction
- **Severity:** HIGH. Found by the 2026-12-22 adversarial review (.roadmap/notes/review-2026-12-22/).
- **Observed:** One and Only on Woody leaves "Woody & Buzz Lightyear" in play, and "HeiHei" does not match "Heihei". Reproduced 2026-12-22.
- **Expected:** Two cards share a name when any name of one matches a name of the other, as cardHasName does.
- **Repro steps:** Play One and Only choosing Woody while the opponent has Woody & Buzz Lightyear.
- **Repro test:** same-name-case-and-dual-name.test.ts in .roadmap/notes/review-2026-12-22/; goes in lorcana-cards/src/cards/013/actions/

## 🩺 Root Cause
- **Culprit:** lorcana-engine/src/targeting/runtime/target-resolver.ts:604; also play-card-effect.ts:416,429, selection-context.ts:1644, target-analysis.ts:1600, static-ability-utils.ts:134, card-utils.ts:423
- **Why:** Raw string comparison. By trace also Sabotage, Vine Pod, Alice - Tea Alchemist, Hades - Double Dealer and Bad-Anon. Confirm against the text of CR 5.2.6.1 before the fix.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-23 067-one-and-only-same-name.test.ts: Woody & Buzz Lightyear and Heihei are banished
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-23 at 5b6497aa5 the 3 One and Only tests, the 7 same-name-effects tests and the Buzz's Arm test fail; at 19ad7454f they pass
- **Fails if:** the bot, the picker and the resolver disagree on which cards match (plans 173, 181, 213).

## 🛠️ Checklist
- [x] Step 1: Add the saved repro test and see it fail
  > evidence: Saved repro test added; fails at 5b6497aa5 (2026-12-23)
- [x] Step 2: Add one cardsShareName helper, use it in all six places, and test each affected card.
  > evidence: 19ad7454f: hasSameName and haveCommonName used in all six places, confirmed against CR 5.2.6 and 5.2.6.1. Tested: One and Only, Sabotage, Alice, Hades, Bad-Anon, Vine Pod, We Know the Way, Jukebox. Beyond the plan: the remaining raw "named X" checks, with Buzz's Arm as the affected card (2026-12-23)
- [x] Step 3: Look for an official ruling on whether "Vaiana" (P2-026) counts as "Moana" for name effects and the 4-copy limit, and record the answer as a ruling; without one, change nothing and ship (.roadmap/notes/2026-12-04-bug23-moana-vaiana-not-a-bug.md)
  > evidence: Two web searches: no official source mentions Vaiana. Nothing changed; recorded as a ruling on this item (2026-12-23)
- [x] Step 4: Run the engine, card and adapter suites, types and lint on fivem; no new failures
  > evidence: fivem at 96f4c1640: engine 1879 pass / 1 fail, cards 12041 pass / 7 fail, server adapter 52 pass / 0 fail; the failure names equal those of 5b6497aa5 (admission test, 7x generate-legacy-card-map). tsc clean for engine, cards and types (the adapter reports only missing modules of the unbuilt agnostic-simulator packages), vp lint and fmt clean on the 46 changed files. Fuzz: 200 of 200 two-player games equal to 5b6497aa5, no stale registry in 60 games with LORCANA_STATIC_REGISTRY_VERIFY=1, 3- and 4-seat Pod gates pass (40 games each). Reviews: independent verifier (sonnet) on the batch, 5 findings, 5 acted on; the changes made after it had only self-review and the automated commit security review. (2026-12-23)

## ⚖️ Rulings

- **Ruling (2026-12-23, agent):** 2026-12-23: no official source found on whether "Vaiana" (P2-026) counts as "Moana" for name effects or the 4-copy limit (two web searches over the Comprehensive Rules, tournament rules and set release notes; none mentions Vaiana). Per the plan, nothing changes: the engine keeps two different names. Ravensburger card data shares deck_building_id "moana-vaiana", which hints at one card for deck building but is not a ruling.
- **Ruling (2026-12-23, agent):** 2026-12-23: "Fails if" guard checked: Resolver, target analysis, picker and bot use the same hasSameName / cardHasName helpers; the verifier traced agreement on the changed paths.
- **Ruling (2026-12-25, agent):** Overturned for Vaiana: a moderator says Vaiana and Moana are the same character. See BUG-393.
