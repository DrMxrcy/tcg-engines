---
id: 12
title: Lorcana: Iago, Rapunzel and Gazelle gain-keyword/restriction durations are wrong (set1-80, set8-101, set6-88)
type: bug
version: 0.1.0
status: done
created: 2026-12-03
---

# 🐛 Plan 12: Lorcana: Iago, Rapunzel and Gazelle gain-keyword/restriction durations are wrong (set1-80, set8-101, set6-88)
> Type: bug · Target: v0.1.0

## 🔍 Symptom & Reproduction
- **Observed:** three upstream abilities carry the wrong duration:
  - Iago - Loud-Mouthed Parrot (set1-80): printed "Chosen character gains Reckless during their next turn"; upstream `"until-start-of-next-turn"` (Reckless now through the turn it is used in).
  - Rapunzel - High Climber (set8-101, enchanted 8-214): printed "can't quest during their next turn"; upstream `"until-start-of-next-turn"`.
  - Gazelle - Angel with Horns (set6-88): printed "gains Evasive until the start of your next turn"; upstream has no duration, so Evasive ends with the turn.
- **Expected:** `"their-next-turn"` for Iago and Rapunzel (upstream models the same words that way on Night Howler Rage 5-95 and Chaca - Junior Chipmunk 8-88); `"until-start-of-next-turn"` for Gazelle.
- **Repro steps:** app overlay corrections `set1-80`, `set8-101`, `set6-88`; #960 timing ledgers `outcomes-timing-4.json` and `outcomes-timing-5.json`; `timing-rules.test.ts` in the app.

## 🩺 Root Cause
- **Culprit:** upstream `001/characters/080-iago-loud-mouthed-parrot.ts`, `008/characters/101-rapunzel-high-climber.ts`, `006/characters/088-gazelle-angel-with-horns.ts`.
- **Why:** card scripts disagree with the printed text; one-field fixes each.

## ✅ Acceptance
- **Passes when:** the repro above gives the printed-card outcome on a fix branch cut from upstream main (6de59de1 or newer)
  > accepted: 2026-12-03 fix/lorcana-iago-reckless-duration bc56a8d38, fix/lorcana-rapunzel-cant-quest-duration 99c38b92f, fix/lorcana-gazelle-evasive-duration 9349fdccf: printed timings hold: Iago Reckless only in the chosen character's player's next turn; Rapunzel cant-quest only in the opponent's next turn; Gazelle Evasive through the opponent's turn, gone at your next turn
- **Passes when:** the new regression test fails on unfixed code and passes on the fix
  > accepted: 2026-12-03 5 new/changed tests fail on 6de59de1c (6 pass 5 fail), pass on fixes (11 pass 0 fail)
- **Passes when:** Lorcana card suite and engine suite (bun) show no new failure beyond the 29 card and 2 engine failures already named in the app's RULES.md (#750 exception)
  > accepted: 2026-12-03 all three fixes applied together: cards 10541 pass / 36 fail, engine 1371 / 2 = baseline; 0 new failures
- **Fails if:** a previously green card test or engine test goes red, or the change touches more than the one rule

- **Retire:** drop the app's three corrections once pinned.
  > accepted: 2026-12-03 deferred to the app (owns pin and corrections.ts); handoff note 2026-12-04-bug12-durations-app-handoff.md
## Context (app side)
- Consumer: illumineer.ink, /Users/jp/Desktop/Dev/project-ink. Pin file `.tcg-engines-pin`, source `.tcg-engines-repo`; RULES.md "Moving the pin".
- Plan #960 (verify every supported card ability), `.roadmap/plans/960-*.md`; handoff `.roadmap/notes/2026-12-03-960-engine-pin-handoff.md`.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test -> target: the three card test files (one branch per card is fine)
  > evidence: regression tests on 6de59de1c without fixes: 6 pass 5 fail (Iago x2, Rapunzel 101 + 214 Enchanted, Gazelle), hp bun. Branches: fix/lorcana-iago-reckless-duration bc56a8d38, fix/lorcana-rapunzel-cant-quest-duration 99c38b92f, fix/lorcana-gazelle-evasive-duration 9349fdccf (2026-12-03)
- [x] Step 2: Apply the fix on a branch cut from upstream main -> target: the three card scripts
  > evidence: fix/lorcana-iago-reckless-duration bc56a8d38, fix/lorcana-rapunzel-cant-quest-duration 99c38b92f, fix/lorcana-gazelle-evasive-duration 9349fdccf: Iago and Rapunzel (101 + 214) duration "their-next-turn", Gazelle "until-start-of-next-turn". hp: 11 pass 0 fail; cards check-types 0; vp lint/fmt clean; each applies to stack febf86cc6. Review: self spec + quality pass (one-field data fixes; engine their-next-turn keyed on target owner, effect-registry.ts resolveEffectWindow); no independent reviewer. Rapunzel's first WRAPPED UP test encoded the wrong duration and was updated. (2026-12-03)
- [x] Step 3: Verify: Lorcana card suite and engine suite (bun) show no failure beyond the 29 + 2 already named
  > evidence: hp bun suites with all three fixes: cards 10541 pass / 36 fail, engine 1371 / 2 = baseline; comm: 0 new, 0 gone. (2026-12-03)
