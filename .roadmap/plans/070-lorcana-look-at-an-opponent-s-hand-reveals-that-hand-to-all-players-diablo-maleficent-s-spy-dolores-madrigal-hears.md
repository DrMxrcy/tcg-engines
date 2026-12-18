---
id: 70
title: Lorcana: "look at an opponent's hand" reveals that hand to all players (Diablo - Maleficent's Spy, Dolores Madrigal - Hears Everything)
type: bug
version: 0.1.3
status: done
created: 2026-12-09
---

# 🐛 Plan 70: Lorcana: "look at an opponent's hand" reveals that hand to all players (Diablo - Maleficent's Spy, Dolores Madrigal - Hears Everything)
> Type: bug · Target: v0.1.3

## 🔍 Symptom & Reproduction
- **Observed:** On ink/app 3e2836781 and upstream 6de59de1, Diablo - Maleficent's Spy and Dolores Madrigal - Hears Everything open a reveal window visible to "all" and set meta revealed: true on the opponent's hand (audit repro r5-look-hand: 2 known-fail).
- **Expected:** "look at" is private: only the controller sees the hand (as Madam Mim - Nosy Neighbor already does); "reveals their hand" stays public.
- **Repro steps:** play Diablo (accept) or Dolores against an opponent with cards in hand; read reveals.active and cardMeta. Tests: 004/characters/071-diablo-maleficents-spy.test.ts, 012/characters/009-dolores-madrigal-hears-everything.test.ts.

## 🩺 Root Cause
- **Culprit:** card data 004/071 and 012/009: reveal-hand without visibility "controller" (reveal-hand-effect.ts:43 makes it private only with that flag).
- **Why:** the cards were written as a public reveal, and their tests locked in revealed: true.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-18 2026-12-18 stack 0d034abf7: audit repro r5-look-hand 2 FIXED; card tests assert window visibleTo [player_one], no revealed meta, spectator board empty
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-18 on 6de59de1 with card data reverted: Diablo and Dolores tests fail (2); with fix 10/0
- **Fails if:** a "reveals their hand" card becomes private, or a previously green test fails

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: fivem ink/app 3e2836781: audit repro r5-look-hand Diablo + Dolores known-fail (window visibleTo "all", meta revealed true); upstream same code (2026-12-18)
- [x] Step 2: Apply the fix
  > evidence: c611a6a29: visibility "controller" on 004/071 Diablo and 012/009 Dolores; tests rewritten to assert the private look (4 files +20/-5) (2026-12-18)
- [x] Step 3: Verify suite is green
  > evidence: fix branch engine 1371/2 cards 10537/36 vs upstream 1371/2 10537/36: 0 new; tsc 0; verifier CONFIRMED (2026-12-18)

## 🎯 Target Scope & Boundaries
- **Core objective:** reveal-hand is private only with visibility "controller"; Madam Mim - Nosy Neighbor sets it, Diablo and Dolores do not, and their tests lock in revealed: true. Check how the app shows it to spectators.
- **Out of scope:** other cards or rules than named here unless the same root cause covers them (list those in a ruling); the app; anything sent upstream without the owner's OK.
- **Found by:** the 2026-12-09 engine audit (CHORE-37), evidence in `.roadmap/notes/audit-2026-12-09/README.md`.

## 🏗️ Architectural Blueprint
- **Files:** cards 004/071, 012/009; `reveal-hand-effect.ts:43-49` (engine paths under `submodules/lorcana/packages/lorcana/lorcana-engine/src/`, cards under `lorcana-cards/src/cards/`)
- **Repro (fails on 78dab91a0, controls pass):** `.roadmap/notes/audit-2026-12-09/repro/resolver/r5-look-hand.test.ts`
- **Downstream impact:** the app's games and bots on the next pin; the audit regression suite flips this item's repro to passing.

## ✅ Acceptance
- **Passes when:** only the controller can see the hand; the existing tests are corrected
- **Passes when:** the repro test fails before the fix and passes after, on `fix/lorcana-look-at-hand-private` cut from upstream main
- **Passes when:** focused tests and `check-types` are green, and the full card and engine suites on hp show no new failure against the stack baseline (cards 7 environment-only, engine 1)
- **Fails if:** any other card changes behaviour without being listed in a ruling, or a public export the app imports changes shape

## 🚶 Step-by-Step Checklist
- [x] Step 1: Re-run the repro on the current stack and confirm it still fails for the stated reason -> target: hp run, ruling
  > evidence: fivem stack 3e2836781: r5-look-hand 2 known-fail confirmed (visibleTo "all"); ruling recorded (2026-12-18)
- [x] Step 2: Find the root cause and census every card sharing it -> target: ruling on this item
  > evidence: census: 20 reveal-hand cards; 3 say "look at" (Diablo, Dolores Hears Everything, Madam Mim already private); 17 say "reveals their hand" stay public; no other look-at-hand effect type; ruling recorded (2026-12-18)
- [x] Step 3: Fix on `fix/lorcana-look-at-hand-private`; move the repro into the card's or engine's own test file -> target: engine/card files
  > evidence: fix/lorcana-look-at-hand-private c611a6a29 (pushed); Diablo and Dolores tests fail with card data reverted (2 fail), pass with fix (10/0 incl. Mim) (2026-12-18)
- [x] Step 4: Full card + engine suites and check-types on hp; record before/after counts -> target: suite run
  > evidence: fix branch engine 1371/2 cards 10537/36 (0 new vs upstream); stack 0d034abf7 engine 1519/1 cards 10978/7 (0 new vs 3e2836781); tsc 0 x3; repro 5 fixed 0 regression; fuzz 1200 winners (2026-12-18)
- [x] Step 5: Cherry-pick (-x) onto the app stack and add to the next app handoff note -> target: `.roadmap/notes/`
  > evidence: ink/app 3e2836781 -> 0d034abf7 (fast-forward, pushed); handoff .roadmap/notes/2026-12-17-v0.1.3-pin-candidate.md (2026-12-18)

## ⚖️ Rulings

- **Ruling (2026-12-18, engineer):** Root cause is card data: Diablo - Maleficent's Spy (004/071) and Dolores Madrigal - Hears Everything (012/009) used reveal-hand without visibility "controller"; fixed on the cards, no engine change. Census: 20 reveal-hand cards, 3 say "look at" (Mim already private), 17 say "reveals their hand" and stay public. Nothing in the engine reads meta.revealed for these cards; the bot plans from authoritative state.
