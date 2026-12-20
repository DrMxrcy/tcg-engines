# App handoff 3: verdicts (2026-12-20)

Engine: ink/app 48ce9fff0 (= 655d331b8 + regression tests). Tests on branch test/lorcana-app-handoff-3. Rules research: rules-research.md. Findings: findings/.

| # | Card | Verdict | Test |
|---|---|---|---|
| 1 | Touch the Sky | no bug: draw resolves, 0 cards with no location (CR 1.2.3, 1.7.7; not sequential per 6.1.5). No official "choose a" ruling found. | 012/actions/199-touch-the-sky-no-move.test.ts |
| 2 | Elinor - Renowned Diplomat | no bug: empty or Ward-only opposing board still gains 1 lore and draws (CR 1.7.7) | 012/characters/086-elinor-renowned-diplomat-ward.test.ts |
| 3 | When You Need Help, Just Call via Powerline | no bug: condition checked on the free play | 012/actions/032-when-you-need-help-just-call-powerline.test.ts |
| 4 | Gazelle | no bug: Pop Diva is Singer 4 only; the song-on-top card is Gazelle - Ballad Singer (implemented, tested). Angel with Horns ability name is cosmetic (BUG-135) | none |
| 5 | Hero Work | no bug: later characters get nothing (CR 6.4.2.2) | 012/actions/132-hero-work-later-character.test.ts |
| 6 | Toulouse - Rough and Tumble | 2-player: no bug (ends at the controller's next turn). 3-player: bug, only one opponent restricted, BUG-162 (v0.5.0) | 014/characters/182-toulouse-rough-and-tumble-expiry.test.ts |
| 7 | Everything Else Is Obsolete | no bug: inking a middle/bottom card keeps the rest in order | 014/actions/163-everything-else-is-obsolete-ink-position.test.ts |
| 8 | Broadway / Demona (Stone by Day) | no bug: stays exerted with 3+ in hand at Ready step and against ready effects | 010/characters/190-...-stone-by-day.test.ts, 014/characters/056-...-ready-effect.test.ts |
| 9 | Metamorphosis + Anna - Soothing Sister | reported case: no bug. Reverse bug found: Anna shifts even when no card left a discard, BUG-161 (v0.4.0) | 012/actions/031-metamorphosis-anna-soothing-sister.test.ts |
| 10 | Conditional Resist | no bug on Toby Turtle and Rhino; the TODO stub is not on that path | 008/characters/190-..., 008/characters/030-... |
| 11a | The Leviathan | no bug: total strength 10 enforced; ability text says "cost" (cosmetic, BUG-135) | 012/characters/125-...-single-target.test.ts |
| 11b | Shere Khan - Khan Industries CEO | card exists (014/characters/195); a ready Bodyguard must be challenged first, correct per CR 8.3.3 | 014/characters/195-...-bodyguard.test.ts |
| 12 | Bot Support + removal | idea parked (incubator), may fold into FEAT-128 | none |
| extra | Marching Off to Battle, Luisa - Confident Climber | no bug (own-banish test added; Luisa already covered) | 011/actions/129-...-own-banish.test.ts |

For the app: nothing here needs an overlay entry. BUG-161 is a real rules bug (a free Shift the card shouldn't allow); BUG-162 only matters with 3+ players.
