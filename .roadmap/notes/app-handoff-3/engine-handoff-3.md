# Handoff 3 to tcg-engines (from illumineer.ink, 2026-12-19)

Pin: `0036b8df8` (lorcana submodule at the same commit).

**Where this comes from.** Another Lorcana client's community bug reports (103 threads, Feb–Dec 2026). That client runs a different engine. We checked every card-rules report against our pin by reading the code; no tests were run, so every verdict below is a suspicion until a test confirms it. Your `bug_reports_triage.md` (2026-05-16) does not cover these cards.

Paths are under `packages/lorcana/`. `cards/` = `lorcana-cards/src/cards/`, `eng/` = `lorcana-engine/src/`.

**Ask for every item:** write the failing card test first. If it passes, keep it as a regression test and report "no bug". If it fails, fix it and ship the fix with the test. For each item, report back: confirmed + fixed / no bug (test added) / inconclusive.

## Priority 1: likely bugs

1. **Touch the Sky: new "choose a" ruling.** `cards/012/actions/199-touch-the-sky.ts` is a `sequence` of `move-to-location` then `draw`. Under the current ruling, the draw resolves even when no character moves (for example, no location in play, or the player declines to move). The only test (`199-touch-the-sky.test.ts:27`) covers the case where a character moves.
   - Test: no location in play → the draw still resolves. Check how many cards it draws; it is tied to the location's lore, so with no location confirm the intended count against the ruling text.
   - Look at: `eng/runtime-moves/resolution/resolve-effect.ts` and the `move-to-location` effect, to see how a `sequence` treats a first step that does nothing.
   - This may be a whole class of cards: any `sequence` whose first step is "choose a <thing>". Audit the others once this one is settled.

2. **Elinor - Renowned Diplomat: no valid damage target.** `cards/012/characters/086-elinor-renowned-diplomat.ts` is `deal-damage` (`CHOSEN_OPPOSING_CHARACTER`) → `gain-lore` → `draw`. Reported: with an empty opposing board, the player should still gain lore and draw.
   - Test: opponent has no characters, and Elinor's condition is met (the report had 3 exerted characters) → lore and draw still happen.
   - Same root as item 1: how a `sequence` continues after a step with no target. A single fix may cover both.

## Priority 2: possible bugs, one test each

3. **Powerline - World's Greatest Rock Star playing When You Need Help, Just Call free from the scry.** `cards/009/characters/110-powerline-worlds-greatest-rock-star.ts` (scry destination `zone: play, cost: free`) and `cards/012/actions/032-when-you-need-help-just-call.ts` (an action-level `condition`: the opponent has more characters). Reported: the condition was skipped on the free play. Test: play it through Powerline with the condition false → no free character play.
4. **Gazelle card data.** `cards/014/characters/004-gazelle-pop-diva.ts` is only `singer(4)`. The report said a Gazelle "Singer" card should put a song on top of the deck. Check every Gazelle definition against its printed text.
5. **Hero Work.** `cards/012/actions/132-hero-work.ts` (`modify-stat` on `YOUR_CHARACTERS` and `grant-ability` with `selector: all`). Reported: lore triggered on characters that were not in play when it resolved. Test: a character played after Hero Work resolves does not get the grant.
6. **Toulouse - Rough and Tumble expiry.** `cards/014/characters/182-toulouse-rough-and-tumble.ts` is `cant-play-actions` on `OPPONENTS`, `until-start-of-next-turn`. Reported: chosen during the opponent's turn, the restriction lasted into the wrong turn. Test: apply it on the opponent's turn, then confirm when it ends. Expiry goes through `eng/rules/effect-registry.ts:105`.
7. **Everything Else Is Obsolete.** `cards/014/actions/163-everything-else-is-obsolete.ts`. Reported: the card not chosen went on top of the deck. Tests (`.test.ts:45-92`) never pick the inkwell card from the middle or bottom of the looked-at cards. Add that case.
8. **Stone by Day (Broadway - Sturdy and Strong, Demona - Imperious Spellcaster).** `cards/010/characters/190-broadway-sturdy-and-strong.ts` and `cards/014/characters/056-demona-imperious-spellcaster.ts`. Reported: they ready with 3+ cards in hand, including after entering play exerted as a bodyguard. Test both the start-of-turn ready (`eng/runtime-moves/moves/turn/pass-turn.ts:236-293`) and ready effects (`ready-effect.ts:52`).
9. **Metamorphosis → Anna - Soothing Sister.** `cards/012/actions/031-metamorphosis.ts` filters `has-keyword Shift`. Reported: Anna can't be targeted even after a card left the discard this turn. Check whether Anna's Shift is visible to that filter.
10. **Conditional or granted Resist.** There is a TODO for conditional Challenger/Resist at `eng/runtime-moves/rules/challenge-rules.ts:976`. Reported: a character with Resist 1 took the full damage. The report names "MMS", which may not be Madam Mim - Snake; that card deals no damage. Cover the TODO with a test either way.
11. **Leviathan target limit / Shere Khan - Khan Industries CEO and bodyguard.** Not read. (a) Leviathan's "10 strength or less" choice offered an 11-strength target. (b) The Shere Khan CEO effect forced a challenge onto a READY bodyguard. We found no Shere Khan CEO card in the pin; is it missing?

## Bot

12. **Support + removal combos.** The Hard bot holds a Support character and a Gaston-style removal card ("deal damage equal to strength") but never quests with Support onto the remover to make the removal lethal. Ask: a planner check in `ai-strategy` for "Support first, then removal". Add it to the ISMCTS idea from handoff 2 if that fits better.

## Checked, no action

- Deckout per CRD 2.0: done (`pass-turn.ts:651-661`, `game-state-check.ts:155-166`).
- Mulligan draws before shuffling back: done (`alter-hand.ts:85-97`).
- One and Only: correct. The card says "all **other** characters with the same name", so with 3 copies, banishing 2 is right.
- Miguel - Street Musician: Singer comes only from `gain-keyword`, so Powerline cannot read it from text.
- Marching Off to Battle: counts `banishedCharactersThisTurn`. Low risk; a test for a banish by challenge would still be cheap.
- Luisa - Confident Climber (4 damage, not banished): `deferLethalBanish` handles it. No test, though.
- Circle of Life + Shift: a normal play from the discard; Shift does not apply.
- Milo Thatch drawing without its condition: we could not tell which Milo the report meant.

## What the app does next

When you report back, the app records each verdict in its coverage manifest. A confirmed fix reaches us only when we move the pin (by replacing it). Anything urgent before then goes in our overlay (`src/lib/engine/cards/overlay/`).
