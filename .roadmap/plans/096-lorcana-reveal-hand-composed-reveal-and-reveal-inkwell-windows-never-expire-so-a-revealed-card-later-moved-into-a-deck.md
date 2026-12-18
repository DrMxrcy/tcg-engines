---
id: 96
title: Lorcana: reveal-hand, composed reveal and reveal-inkwell windows never expire, so a revealed card later moved into a deck stays visible
type: bug
version: 0.1.2
status: done
created: 2026-12-18
foundIn: 94
bugsFound: 101
---

# 🐛 Plan 96: Lorcana: reveal-hand, composed reveal and reveal-inkwell windows never expire, so a revealed card later moved into a deck stays visible
> Type: bug · Target: v0.1.2

## 🔍 Symptom & Reproduction
- **Observed:** Verifier on BUG-94: reveal-hand-effect.ts:44 ('all', no expiry; pass-turn clears only cards still in hand), composed-effect-resolver.ts:3301 reveal effect ('all', no expiry unless previous-target) and reveal-inkwell-effect.ts:48 (owner-only, no expiry) keep permanent windows; if the card is then moved into a deck, project-board shows it as deckTop/deckBottom. Also: search-deck has no committed stack test for the expiry, and the hand-bound hide-at-window-end behaviour has no test.
- **Expected:** A revealed or looked-at hand is visible during and right after the effect, then hidden again; a revealed card later put into a deck never shows as deckTop/deckBottom to other players.
- **Repro steps:** Nothing to Hide reveals player two's hand; on the next turn, or after one of those cards is put on top of the deck, player one's and the spectator's board still show it on upstream 6de59de1c.

## 🩺 Root Cause
- **Culprit:** `lorcana-engine/src/runtime-moves/resolution/action-effects/reveal-hand-effect.ts` (`zones.reveal` with no expiry).
- **Why:** `expireReveals` keeps windows with no expiry and pass-turn clears only the passing player's own hand, so an opponent's revealed hand stays visible across turns and into the deck. Fix: reveal-hand uses `revealWindowExpiry` (stateID + 4, as scry and BUG-94). The composed `reveal` (only Mirabel - Curious Child reaches the no-expiry branch, and it opens no window) and reveal-inkwell (owner-only, cleared at pass-turn, no inkwell-to-deck card) cannot leak today and are unchanged.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-18 Nothing to Hide: revealed hand visible right after, hidden on the next turn; a revealed card put on top of the deck has deckTop undefined for player one and the spectator; Timon probe keeps the hand visible through its pending choice
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-18 reveal-hand-effect.ts reverted: 2 new tests fail (not.toContain / deckTop t000015); with fix 4/4
- **Fails if:** a hand reveal or controller-only look disappears while its own follow-up choice is still open, BUG-70/BUG-94 tests change, or the suites/fuzz regress.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: Nothing to Hide tests fail on upstream reveal-hand (2 pass / 2 fail) (2026-12-18)
- [x] Step 2: Apply the fix
  > evidence: 6da85fb0d: reveal-hand passes revealWindowExpiry(ctx); 16/0 focused (Nothing to Hide, Mim, Diablo, Dolores) (2026-12-18)
- [x] Step 3: Verify suite is green
  > evidence: fix 6da85fb0d (branch fix/lorcana-hand-reveal-windows-expire, from 6de59de1c): engine 1425 run/2 fail, cards 10617 run/36 fail, 0 new vs upstream; tsc 3/3 ok. Stack ink/app ff2197441: engine 1525/1, cards 11011/7, 0 new vs 6c28013d0; tsc 3/3; repro 0 regression; fuzz 2000x1200 1200/1200 winners GATE PASS. Verifier (sonnet) CONFIRMED. (2026-12-18)

## ⚖️ Rulings

- **Ruling (2026-12-18, engine-coder):** Hand reveals and controller-only looks last the span scry and BUG-94 use (stateID + 4), then the hand is hidden again; composed reveal and reveal-inkwell cannot leak today and stay unchanged.
