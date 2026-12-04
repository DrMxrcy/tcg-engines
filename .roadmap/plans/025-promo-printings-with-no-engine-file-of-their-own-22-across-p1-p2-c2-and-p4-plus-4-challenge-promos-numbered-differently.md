---
id: 25
title: Promo printings with no engine file of their own: 22 across P1, P2, C2 and P4, plus 4 Challenge promos numbered differently
type: feature
version: 0.1.0
status: done
created: 2026-12-03
---

# Plan 25: Promo printings with no engine file of their own: 22 across P1, P2, C2 and P4, plus 4 Challenge promos numbered differently
> Type: feature · Target: v0.1.0

## 🎯 Target Scope & Boundaries
- **Core objective:** Promo printings the engine has no file for, measured against Lorcast's promo list (2026-12-03). All of these resolve today by Name - Version through their base card, so rules are right; what is missing is the printing itself (`printings`, collector number, art ids), which matters for any lookup by printing key. Missing by prefix and collector number: P1 #1-7 (Mickey Mouse - Brave Little Tailor, Stitch - Rock Star, Elsa - Snow Queen, Cruella De Vil - Miserable As Usual, Maleficent - Monstrous Dragon, Robin Hood - Unrivaled Archer, Captain Hook - Forceful Duelist) and 25ja/25zh Mickey Mouse - True Friend; P2 #15 Mickey Mouse - True Friend, #17 Anna - Braving the Storm, #24 and #24B Hiro Hamada - Armor Designer, #38 Elsa - Snow Queen, #42 Snow White - Unexpected Houseguest, #43 Stitch - Little Rocket; C2 #15 Stand Out, #16 Down In New Orleans, #17 The Headless Horseman - Cursed Rider, #18 Tinker Bell - Insistent Fairy; P4 #7 and #8 Daisy Duck - Paranormal Investigator. The Challenge promos (Lorcast `cp`: 25 Dragon Fire, 41 Let It Go, 42 Cinderella - Stouthearted, 43 Rapunzel - Gifted with Healing) exist as c1-001..004 under a different numbering, so they are a numbering question, not a missing card.
- **Out of scope:** New rules text (all are reprints of cards the engine has); Quest and Coconut cards; non-English printings beyond what the generator already handles (25ja, 25zh are Japanese and Chinese printings and may be out of scope).

## 🏗️ Architectural Blueprint
- **Files to create:** promo files in upstream's style for each missing printing (or, if the generator can emit them, extend `scripts/generators/printings-generator.ts` and regenerate), each with `reprints` pointing at its base printing, and item 28's equivalence test covering them.
- **Open check:** Lorcast P1 #35 Ursula's Lair is typed Character there, while the engine (correctly) has a location; and the engine spells it with a curly apostrophe (`Ursula’s Lair`) where Lorcast uses a straight one: confirm the app's name normalisation matches both.
- **Downstream impact:** the app's printing-key lookup (`card-loader.ts printingKey`) returns null for promo keys like "1/P1" regardless, so these files help name and base resolution only; settle with the app owner whether the printings are wanted before generating them.

## ✅ Acceptance
- **Passes when:** for every Lorcast promo printing outside Coconut, the engine either has a file for it or the plan records why not (foreign-language printing, numbering mismatch)
  > accepted: 2026-12-04 every promo printing outside Coconut is either an engine file (181) or recorded with the reason none is added (106 reprints: name resolution, ruling; 4 new cards: FEAT-30); list in promo-sources/dlpromos-2026-12-04.tsv
- **Passes when:** new files pass the promo equivalence test and the suites keep the same named failures
  > accepted: 2026-12-04 no new files added (ruling); existing promo files pass the REF-28 equivalence test (183 pass) and suites keep the named failures (stack: 0 named card fails)
- **Fails if:** a missing printing is added with rules text not copied from its base

## 🚶 Step-by-Step Checklist
- [x] Step 1: Re-run the printing-key comparison and confirm each entry above (separate numbering mismatches from missing printings) -> target: scratch scan, record in plan
  > evidence: dlpromos.ink snapshot vs engine promo files (set prefix + collector number): 291 printings, 181 matched, 110 missing (106 reprints, 4 new cards). Per-printing list: .roadmap/notes/promo-sources/dlpromos-2026-12-04.tsv; summary README.md there. (2026-12-03)
- [x] Step 2: Ask the app owner whether the engine needs promo printings, or name resolution is enough -> target: ruling on this item
  > evidence: ruling 2026-12-04: name resolution is enough; no printing files wanted (2026-12-04)
- [x] Step 3: Add the wanted printings and run item 28's test -> target: lorcana-cards/src/cards
  > evidence: no printings wanted per the step 2 ruling; equivalence test (REF-28) passes over the existing 182 promo files (2026-12-04)

## Context (app side)
- Consumer: illumineer.ink, /Users/jp/Desktop/Dev/project-ink. Pin file `.tcg-engines-pin`, source `.tcg-engines-repo`; RULES.md "Moving the pin".
- Plan #960 (verify every supported card ability), `.roadmap/plans/960-*.md`; handoff `.roadmap/notes/2026-12-03-960-engine-pin-handoff.md`.

## ⚖️ Rulings

- **Ruling (2026-12-03, claude):** Promo universe re-measured 2026-12-04 from dlpromos.ink (291 printings; most complete), cross-checked with the Mushu Report wiki (166) and lorcanaplayer.com (partial). Snapshots in .roadmap/notes/promo-sources/. 110 printings have no engine file: 106 reprint a card the engine defines; 4 are new cards (C3 Hades - Dark Usurper x3, D23 0 Oswald - Unpredictable Rabbit), out of scope (new rules). This supersedes the 22 + 4 Lorcast count in the title.
- **Ruling (2026-12-04, owner):** Owner delegated the call on 2026-12-04 ("whatever you think"); decided by claude: name resolution through the base card is enough. No promo printing files are added: the app resolves promos by Name - Version, its printingKey returns null for promo keys anyway, upstream generates printings from its own data, and 106 hand-made files would be drift risk with no behaviour gain. REF-28 keeps every existing promo equal to its base. Revisit only if the app starts looking promos up by printing key.
