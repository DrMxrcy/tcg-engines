---
id: 9
title: Lorcana: Gigi - Best in Snow lost her printed Alert keyword (set11-189)
type: bug
version: 0.1.0
status: done
created: 2026-12-03
---

# 🐛 Plan 9: Lorcana: Gigi - Best in Snow lost her printed Alert keyword (set11-189)
> Type: bug · Target: v0.1.0

## 🔍 Symptom & Reproduction
- **Observed:** Gigi - Best in Snow (set11-189) prints Alert but her abilities hold only SO PRETTY, so she cannot challenge as if she had Evasive.
- **Expected:** the Alert keyword ability is present.
- **Repro steps:** read `011/characters/189-gigi-best-in-snow.ts`: text lists Alert, abilities lack it. App known-wrong entry `set11-189`.

## 🩺 Root Cause
- **Culprit:** upstream `011/characters/189-gigi-best-in-snow.ts`; the alert ability was dropped between e3200bad and 6de59de1 with no `missingImplementation` flag (the other five Alert removals in that sweep carry the flag).
- **Why:** unknown (export regression). Check whether the Alert keyword is modelled at all on other cards before restoring it.

## ✅ Acceptance
- **Passes when:** the repro above gives the printed-card outcome on a fix branch cut from upstream main (6de59de1 or newer)
  > accepted: 2026-12-03 05c82201e on 6de59de1c: definition now lists Alert; she challenges an exerted Evasive character (test)
- **Passes when:** the new regression test fails on unfixed code and passes on the fix
  > accepted: 2026-12-03 regression test fails unfixed (5 pass 1 fail), passes fixed (6 pass 0 fail)
- **Passes when:** Lorcana card suite and engine suite (bun) show no new failure beyond the 29 card and 2 engine failures already named in the app's RULES.md (#750 exception)
  > accepted: 2026-12-03 cards 10540/36, engine 1371/2; 0 new failures vs baseline lists
- **Fails if:** a previously green card test or engine test goes red, or the change touches more than the one rule

- **Retire:** delete the `set11-189` known-wrong entry in the app once pinned.
  > accepted: 2026-12-03 deferred to the app (owns pin and known-wrong.ts); handoff note 2026-12-04-bug9-gigi-alert-app-handoff.md. Note: gameplay was already correct, so the app may retire the entry now by owner decision.
## Context (app side)
- Consumer: illumineer.ink, /Users/jp/Desktop/Dev/project-ink. Pin file `.tcg-engines-pin`, source `.tcg-engines-repo`; RULES.md "Moving the pin".
- Plan #960 (verify every supported card ability), `.roadmap/plans/960-*.md`; handoff `.roadmap/notes/2026-12-03-960-engine-pin-handoff.md`.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test -> target: 011/characters/189-gigi-best-in-snow.test.ts
  > evidence: fix/lorcana-gigi-alert 05c82201e: regression test "lists Alert among her keyword abilities" fails on 6de59de1c (5 pass 1 fail, hp bun). Finding: gameplay already worked unfixed (probe: projected keywords ["Alert"], challenge of exerted Evasive succeeds) via printed-title fallback in card-utils.ts; bug is definition data only. (2026-12-03)
- [x] Step 2: Apply the fix on a branch cut from upstream main -> target: 011/characters/189-gigi-best-in-snow.ts
  > evidence: 05c82201e: alert helper added to abilities; Gigi tests 6 pass 0 fail; cards check-types exit 0; vp fmt/lint clean (hp). Review: self spec + quality pass only (one-line data change, no shared code); no independent reviewer. (2026-12-03)
- [x] Step 3: Verify: Lorcana card suite and engine suite (bun) show no failure beyond the 29 + 2 already named
  > evidence: hp bun suites on 05c82201e: cards 10540 pass / 36 fail, engine 1371 / 2 = baseline; comm vs baseline: 0 new, 0 gone. (2026-12-03)
