# Full pin handoff for the app: d908535f0 (v0.8.9) -> c51dac4fb (engine v0.8.12)

> **Newer note:** `2027-01-01-app-pin-handoff-full-d908535f0-to-0.9.0-ce9371a62.md` covers the move to v0.9.0. This one stays right for a move to v0.8.12 (`c51dac4fb`).

Date: 2027-01-01. From the engine roadmap to illumineer.ink. No app file was changed.

**This note is enough on its own** for the move from the app's pin today. It replaces the notes for v0.8.11, the rebased v0.8.11 and v0.8.12. Where they differ, this one is right.

| | |
|---|---|
| New pin | `c51dac4fbd9a81467edb57efaa3c0697a81d13d1` |
| Old pin | `d908535f0ff1bfbd00e02b3061c0c4973e1ee3b7` |
| Repository, branch | `DrMxrcy/tcg-engines` (unchanged), `ink/app` |
| Dependencies | no `package.json`, lockfile or patch change |
| New cards | none; 27 card files changed, promos and enchanted printings included |

- Pin exactly this commit, not the newest commit of `ink/app`: the branch goes on to v0.9.0, which is not released.
- The new pin is **not a descendant** of the old one. Upstream reset its public history on 2026-12-31 and our work was rebased. The app fetches by commit with depth 1, so this needs no change. A fetch of this commit from GitHub was tested on 2027-01-01.

## 1. Do this with the pin move

Follow "Moving the pin" in the app's `RULES.md`. Games in play end with no result, as with every pin move. Take a new suite baseline: there are zero known failures, and the number of tests goes up.

## 2. Two choices the app does not offer yet

Neither locks a game, and neither is worse than on the pin today. Both can follow in an item of their own. The engine part was run on c51dac4fb; the app part is from reading its code.

1. **Enter exerted, for a revealed character (410).** Kristoff's Lute or Dash Parr - Super Fast reveals a character with Bodyguard, or Merida - Wisp Conjurer.
   - The engine now opens one more `target-selection`. Paid with ink, its only candidate is the revealed card itself, still in the deck zone. With Shift the candidates are the characters to shift onto.
   - The engine's planner lists an answer, and that answer finishes the play: the character enters **ready**. So the player sees one more prompt and is never asked about exerted.
   - To offer it: when `playCardEntryModeCandidateIds` is not empty, list the answer a second time with `enterPlayExerted: true` in the `resolveEffect` params, for example `{ targets: [cardId], enterPlayExerted: true }`. `decisionCandidateToMove` in `decision-state.ts` does not pass that field on today. It can also go with the choice of how to pay, and then the extra prompt does not open.
   - `playCardEntryModeCandidateIds` can name a card that is not in `cardCandidateIds` (Shift).
2. **Play nothing, for Retro Evolution Device and Bibbidi Bobbidi Boo (396).** The prompt has `canDeclineSelection: true`, but the planner lists only the plays, and `isOpenMay` in `decision-answers.ts` does not see a "may" there. So the player still has to play a character. To offer it: when `canDeclineSelection` is true, add `{ targets: [] }` or `{ resolveOptional: false }`. The prompt was run for Retro Evolution Device only.

## 3. Check in the app

- **Replays:** a move list recorded on an older engine stops matching at the extra prompt of 410. The app does not replay games of another pin.
- **Maleficent & Diablo:** the question for the alternate cost mixes cards from play and discard. It was not checked on any screen.
- **Kristoff's Lute and Dash Parr:** the question how to pay can have five options.
- **Bot results:** the bot answers more prompts than before. Do not compare win rates across this move.

## 4. What behaves differently

**v0.8.10**
- The bot has an answer in cases where it had none: Mystical Tree, Alma Madrigal, Tuk Tuk, Transport Pod, and discards of more than 8 cards.
- A guess at the cards on a deck is no longer refused when `dispatch` gets `{ sentByPlayer: true }`: the card is played without it. Without that option nothing changes.
- Targets sent while playing a character, item or location are ignored, not refused.

**v0.8.11**
- Resist applies before damage shields. Damage that Resist lowers to 0 still counts as dealt. Hades - Ruthless Tyrant no longer draws when the damage is prevented or replaced.
- John Smith - Undaunted Protector is the source of moved damage when he can be.
- Kristoff's Lute and Dash Parr: the revealed card can be paid with ink, Shift, singing or its printed alternate cost, and is discarded when it is not played.
- Do You Want to Build A Snowman?: NO! is always an answer.
- Vaiana - Adventurer of Land and Sea counts as Moana, by name and in a deck.
- Merida - Wisp Conjurer and the three Lords: only the player's own choice to enter exerted earns the reward.
- A keyword gained for a time ends for good while the card has it anyway.
- A replaced banish still pays the cost of Retro Evolution Device.
- **Deck check:** The Glass Slipper needs exactly 2 copies or none, in Coconut too. Stored decks with 1 copy become invalid.
- Baymax - Amped Up replaces one ink drop of a gain.
- Looking at more cards than the deck holds no longer locks the game.
- The bot lists its moves much faster on a crowded board.

**v0.8.12**
- A character shifted by an effect, such as Mickey Mouse - Trumpeter, enters exerted when its player chooses it.
- Challenge with Beast - Selfless Protector in play: the preview shows no damage and no shield for the character he protects, and does not say that Beast takes the damage. The log has a `damagePut` line for Beast.
- Beast no longer takes damage aimed at a location.

## 5. Interfaces

- Added, all optional: `choseExerted` on the card-played event; `playMethod` values `sing` and `alternate`; the fields `byChoice`, `paysCost`, `sequential` and `anyAnswer` in card definitions; `minimum` in the deck check.
- Removed: simulator fixtures, test routes and engine docs with player reports. A search of the app's code and scripts found no use of them, nor of `lorcana-simulator`.

## 6. Results (fivem, on c51dac4fb)

| Suite | d908535f0 | c51dac4fb |
|---|---|---|
| Engine | 2123 pass, 0 fail | 2132 pass, 0 fail |
| Cards | 12354 pass, 0 fail | 12516 pass, 0 fail |
| Server adapter | 60 pass | 60 pass |
| Types package | 78 pass | 79 pass |
| Simulator | 1623 pass on v0.8.10 and v0.8.11 | 1619 pass, 0 fail (5 tests of deleted fixtures are gone) |

- The app counts the card suite in its own way (12238 in its baseline), so compare the app's numbers only with the app's.
- Type checks of the types, engine and cards packages have 0 errors.
- 140 bot games end the same as on v0.8.11, with no issues. 1,200 random games with real cards during v0.8.12, no faults.
- **Not run:** the app's own suites, and any browser test.

## 7. After the move

Tell the engine roadmap when the new pin is live and no environment builds `d908535f0` any more, a rollback included. Only then are `app-pin/d908535f0` and the last branches with old history deleted from the fork (plan 415). They still hold player reports in public.

Known, not fixed: 418, who gets credit for a banish when Beast dies to moved damage. It is older than v0.8.12 and planned for v0.9.0.
