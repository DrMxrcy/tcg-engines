---
id: 101
title: Lorcana: Mirabel - Curious Child's reveal opens no reveal window, so the opponent never sees the revealed song
type: bug
version: 0.2.0
status: done
created: 2026-12-18
foundIn: 96
bugsFound: 106, 110
---

# 🐛 Plan 101: Lorcana: Mirabel - Curious Child's reveal opens no reveal window, so the opponent never sees the revealed song
> Type: bug · Target: v0.1.2

## 🔍 Symptom & Reproduction
- **Observed:** Executor and verifier on BUG-96: composed reveal (composed-effect-resolver.ts ~3301) with no target leaves reveals.active empty after Mirabel resolves (resolveOptional true, targets [song]); lore is still gained but the song is never shown to the opponent or spectators.
- **Expected:** after Mirabel - Curious Child's "you may reveal a song card in your hand to gain 1 lore" resolves with a song chosen, a public reveal window shows that song to every player, and it expires like the other public reveals (revealWindowExpiry, stateID + 4).
- **Repro steps:** quest with Mirabel, accept, choose a song; the opponent's board still shows the song's definitionId as undefined (`lorcana-cards/src/cards/008/characters/010-mirabel-madrigal-curious-child.test.ts`).

## 🩺 Root Cause
- **Culprit:** the bare composed `reveal` in `composed-effect-resolver.ts` read only the current selection targets.
- **Why:** Mirabel's preceding select-target step stores the song as a context target, so the reveal saw `[]` and never called `zones.reveal`. Fix: when there are no current targets, fall back to context targets still in their owner's hand, and open the window with `revealWindowExpiry`; the previous-target form (Rapunzel - Outgoing Artist, +1) is unchanged.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-19 Mirabel test: after the reveal both boards show the song's definitionId; hidden again after the window expires; declining reveals nothing
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-19 verifier ran the Mirabel test with composed-effect-resolver.ts from 6de59de1c: fails 'Expected "mirabel-test-song", Received undefined'; passes with the fix
- **Fails if:** private looks or Rapunzel's previous-target reveal change, a stale or non-hand card is revealed, or the engine/card suites or fuzz regress against the stack baseline.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: Mirabel reveal-window test failing before the fix (opponent definitionId undefined) (2026-12-19)
- [x] Step 2: Apply the fix
  > evidence: 00f02d508 + bc3b95976: context-target fallback (hand-only guard) + revealWindowExpiry; resolver tests 52/0; Mirabel + Rapunzel 15/0 (2026-12-19)
- [x] Step 3: Verify suite is green
  > evidence: fix/lorcana-mirabel-reveal-window bc3b95976 (2 commits from 6de59de1c): engine 2 fail = upstream, cards 35 unique = upstream, 0 new; tsc clean; fmt+lint clean. Stack ink/app df5c656fb: stk lorcana-engine: 1556 pass 1 fail, stk lorcana-cards: 11023 pass 7 fail, 0 new; tsc 3/3; repro 0 regression; fuzz 2000x1200 1200/1200 winners. Verifier (sonnet) CONFIRMED; MED (no resolver test) + 2 LOW fixed in bc3b95976. (2026-12-19)
