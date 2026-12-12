---
id: 63
title: Lorcana: declining Prophetic Vision's free play still bottoms the card and swaps lore (013-137)
type: bug
version: 0.1.2
status: done
created: 2026-12-09
---

# 🐛 Plan 63: Lorcana: declining Prophetic Vision's free play still bottoms the card and swaps lore (013-137)
> Type: bug · Target: v0.1.2

## 🔍 Symptom & Reproduction
- **Observed:** Declining Prophetic Vision's free play of a revealed action still puts the card on the bottom and swaps 1 lore.
- **Expected:** Printed: "If it's an action card, you may play it for free. Otherwise, put it on the bottom of your deck, then each opponent loses 1 lore and you gain 1 lore." Declining the may leaves the action on top with no lore change.
- **Repro steps:** Audit repro "Prophetic Vision: declining the free play leaves card, no lore swing"; 013/actions/137-prophetic-vision.test.ts.

## 🩺 Root Cause
- **Culprit:** Card data 013/actions/137-prophetic-vision.ts.
- **Why:** The lore swap ran on not(if-you-do) and the engine sends a declined optional route to the bottom fallback, so declining was treated as "otherwise".

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-12 2026-12-12 audit repro on ink/app 52dec9483: BUG-63 repros pass (or no repro entry), 0 regression
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-12 2026-12-12 BUG-63: regression test failed on upstream 6de59de1 and passes on the fix branch and on ink/app (14af86eb6)
- **Fails if:** a revealed non-action stops going to the bottom with the lore swap, or We Know the Way, Charles Muntz or Pete - Wrestling Champ change behaviour

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: executor on hp review3: repro "PV lore 1 1 / Expected 0 Received 1" fails on 6de59de1; new test fails (2026-12-12)
- [x] Step 2: Apply the fix
  > evidence: fix/lorcana-prophetic-vision-decline 57771e658: repro + reveal-and-route cards 60 pass / 0 fail; engine reveal-and-route 28/0; tsc 0/0; vp fmt clean; verifier (sonnet) PARTIAL: code correct, test deck trivial for "on top" (2026-12-12)
- [x] Step 3: Verify suite is green## 🎯 Target Scope & Boundaries
  > evidence: hp review2 6de59de1+57771e658: engine 1371 pass / 2 fail, cards 10538 / 36 vs upstream 1371/2, 10537/36: 0 new failures; tsc 0/0 (2026-12-12)
- **Core objective:** CR 6.1.4. "Otherwise" belongs to "if it's an action card"; the model's conditional uses not(if-you-do), which fires on a decline. We Know the Way is correct (refuted). Record the rules reading as a ruling.
- **Out of scope:** other cards or rules than named here unless the same root cause covers them (list those in a ruling); the app; anything sent upstream without the owner's OK.
- **Found by:** the 2026-12-09 engine audit (CHORE-37), evidence in `.roadmap/notes/audit-2026-12-09/README.md`.

## 🏗️ Architectural Blueprint
- **Files:** card 013/137; `reveal-and-route-effect.ts:79-81, 192-203` (engine paths under `submodules/lorcana/packages/lorcana/lorcana-engine/src/`, cards under `lorcana-cards/src/cards/`)
- **Repro (fails on 78dab91a0, controls pass):** `.roadmap/notes/audit-2026-12-09/repro/resolver/r3-decline-fallback.test.ts`
- **Downstream impact:** the app's games and bots on the next pin; the audit regression suite flips this item's repro to passing.

## ✅ Acceptance
- **Passes when:** ruling recorded
- **Passes when:** declining leaves the card on top and changes no lore; a non-action still goes to the bottom with the lore swap
- **Passes when:** the repro test fails before the fix and passes after, on `fix/lorcana-prophetic-vision-decline` cut from upstream main
- **Passes when:** focused tests and `check-types` are green, and the full card and engine suites on hp show no new failure against the stack baseline (cards 7 environment-only, engine 1)
- **Fails if:** any other card changes behaviour without being listed in a ruling, or a public export the app imports changes shape

## 🚶 Step-by-Step Checklist
- [x] Step 1: Re-run the repro on the current stack and confirm it still fails for the stated reason -> target: hp run, ruling
  > evidence: executor on hp review3: repro "PV lore 1 1 / Expected 0 Received 1" fails on 6de59de1; new test fails (2026-12-12)
- [x] Step 2: Find the root cause and census every card sharing it -> target: ruling on this item
  > evidence: ruling 2026-12-12: lore swap on not(if-you-do) + bottom fallback; card data fix + log line (2026-12-12)
- [x] Step 3: Fix on `fix/lorcana-prophetic-vision-decline`; move the repro into the card's or engine's own test file -> target: engine/card files
  > evidence: fix/lorcana-prophetic-vision-decline 57771e658: repro + reveal-and-route cards 60 pass / 0 fail; engine reveal-and-route 28/0; tsc 0/0; vp fmt clean; verifier (sonnet) PARTIAL: code correct, test deck trivial for "on top" (2026-12-12)
- [x] Step 4: Full card + engine suites and check-types on hp; record before/after counts -> target: suite run
  > evidence: hp review2 6de59de1+57771e658: engine 1371 pass / 2 fail, cards 10538 / 36 vs upstream 1371/2, 10537/36: 0 new failures; tsc 0/0 (2026-12-12)
- [x] Step 5: Cherry-pick (-x) onto the app stack and add to the next app handoff note -> target: `.roadmap/notes/`
  > evidence: cherry-picked as 14af86eb6; on ink/app 52dec9483 (pushed): stack suites engine 1504/1, cards 10966/7 vs fd9638fe8 1448/1, 10881/7: 0 new failures, tsc 0/0; audit repro 240 tests 218 pass 19 known-fail 0 regression; fuzz 1200 GATE PASS (concessions 47->46, same 9 action-limit seeds); handoff .roadmap/notes/2026-12-12-v0.1.2-pin-candidate-52dec9483.md (2026-12-12)

## ⚖️ Rulings

- **Ruling (2026-12-12, agent):** Printed 013-137 Prophetic Vision. "Otherwise" attaches to "if it's an action card"; declining the "may" (CR 6.1.4 optional effects) does nothing further. Cause: card data put the lore swap on not(if-you-do) and the bottom fallback caught a declined action. Fix: card data adds a non-action route (to the bottom, with the lore swap as its side effects) and a deck-top fallback; plus 2 lines in reveal-and-route-effect.ts so a route to the deck bottom writes the same "put on the bottom" log as the bottom fallback (log only; Prophetic Vision is the only card with a deck-bottom route). Engine decline-to-fallback behaviour kept: We Know the Way, Charles Muntz 013-162 and Pete - Wrestling Champ 005-187 rely on it. Verifier (sonnet) PARTIAL: code correct; the one-card test deck makes "on top" trivial, the lore assertions prove the fix.
