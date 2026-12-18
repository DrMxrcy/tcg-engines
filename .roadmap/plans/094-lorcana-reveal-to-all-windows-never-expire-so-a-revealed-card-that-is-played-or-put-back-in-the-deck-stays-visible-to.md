---
id: 94
title: Lorcana: reveal-to-all windows never expire, so a revealed card that is played or put back in the deck stays visible to the opponent (search-deck, reveal-top-card, reveal-and-route, reveal-until-match)
type: bug
version: 0.1.3
status: done
created: 2026-12-18
foundIn: 69
bugsFound: 96
---

# 🐛 Plan 94: Lorcana: reveal-to-all windows never expire, so a revealed card that is played or put back in the deck stays visible to the opponent (search-deck, reveal-top-card, reveal-and-route, reveal-until-match)
> Type: bug · Target: v0.1.2

## 🔍 Symptom & Reproduction
- **Observed:** Verifier on BUG-69: zones.reveal(..., 'all') without stateID never expires (expireReveals keeps undefined expiry); only pass-turn clears windows on cards in the previous player's hand/inkwell. A revealed card played or shuffled/placed in the deck keeps an all-visible window; project-board.ts shows deck top/bottom to anyone the window covers. scry-effect.ts uses a stateID expiry. Pre-existing for reveal-top-card, reveal-and-route, reveal-until-match; now also search-deck.
- **Expected:** A reveal is visible to all during and right after the effect; once the card is back in a hidden zone (deck, any position) and the window has run its span, the opponent's projected board no longer shows its identity.
- **Repro steps:** Colors of the Wind (reveal-top-card), Big Book of Hunny (reveal-and-route), Fred - Giant-Sized (reveal-until-match), Thomas O'Malley - Savvy Vagabond (highest-cost): after the effect plus three further commands the opponent's `getBoard` still shows the revealed card's definitionId as deckTop/deckBottom on upstream 6de59de1c. On the stack the search-deck reveal (BUG-69) leaks the same way.

## 🩺 Root Cause
- **Culprit:** `zones.reveal(ids, "all")` calls without a stateID in reveal-top-card, reveal-and-route, reveal-until-match, reveal-tops-highest-cost-to-hand and search-deck; `zone-operations.ts` `expireReveals` keeps windows with no expiry forever.
- **Why:** Only pass-turn clears windows, and only for the previous player's hand and inkwell, so a deck card keeps its all-visible window and `project-board.ts` shows it as deckTop/deckBottom. Fix: `action-effects/reveal-window-expiry.ts` gives these reveals the span scry already uses (`stateID + 4`). Side effect: a revealed card put into a hand now hides from the opponent when the window ends rather than at pass-turn, as scry already does.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-18 Colors of the Wind, Big Book of Hunny, Fred - Giant-Sized, Thomas O'Malley: opponent's board shows the card right after the effect and no longer after 3 further commands; stack search-deck covered by a temporary Minnie Drum Major probe
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-18 with the 5 effect files at 6de59de1c the 4 new tests fail (toBeUndefined received the definitionId); with fix 18/0
- **Fails if:** a reveal is hidden while the effect still resolves or in the state right after it, scry/Daisy Duck/Kristoff's Lute reveal tests change, the engine/card suites gain a failure against the upstream or stack baselines, or the fuzz gains a concede.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: 4 reveal-window tests fail on upstream 6de59de1c (14 pass / 4 fail) (2026-12-18)
- [x] Step 2: Apply the fix
  > evidence: 1bb2b959a: reveal-window-expiry.ts (stateID + 4) at 5 reveal call sites; 4 card files 18/0, Daisy Duck and Kristoff's Lute unchanged (2026-12-18)
- [x] Step 3: Verify suite is green
  > evidence: fix 1bb2b959a (branch fix/lorcana-reveal-windows-expire, from 6de59de1c): engine 1371/2, cards 10541/36, 0 new vs upstream; tsc 3/3 ok. Stack ink/app c56be0f56: engine 1525/1, cards 10994/7, 0 new vs 591e5a1f4; tsc 3/3; repro 0 regression; fuzz 2000x1200 1200/1200 winners GATE PASS. Verifier (sonnet) CONFIRMED. (2026-12-18)

## ⚖️ Rulings

- **Ruling (2026-12-18, engine-coder):** Public deck reveals (reveal-top-card, reveal-and-route, reveal-until-match, highest-cost-to-hand, search-deck) last the same span scry uses (stateID + 4): visible during and right after the effect, hidden once it ends. A revealed card put into hand hides at window end, not pass-turn, as scry already does.
