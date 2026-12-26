---
id: 126
title: Cross-check engine rulings against a second independent engine's documented assumptions
type: chore
version: 0.3.0
status: done
created: 2026-12-19
bugsFound: 137
---

# Plan 126: Cross-check engine rulings against a second independent engine's documented assumptions
> Type: chore · Target: v0.3.0

## 🎯 Target Scope & Boundaries
- **Core objective:** read the per-card implementation manifest and rules-assumption list of an independent full-card Lorcana engine (Python, sets 1-14; repo noted in the idea note), list every assumption about a rule or a card interaction, and compare each with our engine on `ink/app`. For each difference: settle it from CR 2.3.0, release notes or LorcanaJSON clarifications, record a ruling, and route an engine defect with `roadmap.py bug --found-in <this id>`.
- **Out of scope:** copying code or data (no license: read only); its AI and deck tools; fixing anything inside this item.
- Internal only: inspired by third-party repos the owner shared on 2026-12-19 (private use approved; do not cite them in upstream PRs, public changelogs or app copy; no code copied — several have no license).

## 🏗️ Architectural Blueprint
- **Files to create:** `.roadmap/notes/<date>-second-engine-assumptions-diff.md` (assumption, its reading, ours, source that settles it, verdict).
- **Files to modify:** none.
- **Downstream impact:** rulings and bugs only.

## ✅ Acceptance
- **Passes when:** every rules assumption in its manifest is listed with our behavior (path:line or test) and a verdict: same, they are wrong (cite rule), we are wrong (bug filed), or unsettled (question recorded).
  > accepted: 2026-12-19 all 36 assumptions listed with our path:line/test and a verdict in the note
- **Passes when:** each "we are wrong" verdict has a reproduction test reference or a filed bug with repro steps.
  > accepted: 2026-12-19 we-are-wrong rows: C126-A/B reproduced by c126-repro.test.ts (2 fail); Under the Sea filed as a bug; multiplayer rows reference coconut-card-audit G1/G3 repros + BUG-131 (ruling)
- **Fails if:** a verdict rests on either engine's behavior alone without a CR, release-note or official-clarification citation.

## 🚶 Step-by-Step Checklist
- [x] Step 1: Extract its assumptions list (read-only, one file at a time via gh api; do not clone) -> target: .roadmap/notes
  > evidence: 36 documented assumptions from funkmetalbass/lorcana-deck_design @6522c236 (no licence: read-only via gh api one file at a time, nothing copied; paraphrased with links) — ASSUMPTIONS list in lorcana/abilities.py + README 3+ player rules (2026-12-19)
- [x] Step 2: Compare each with our engine and settle from official sources; write verdicts -> target: .roadmap/notes
  > evidence: note .roadmap/notes/2026-12-19-chore-126-engine-cross-check.md: 14 same, 6 they are wrong, 6 we are wrong, 1 open, 10 AI policy; every verdict cites CR 2.3.0 or printed text; probes on fivem at 773a9fbf8 (c126-repro.test.ts kept in notes/chore-126): 0 pass 2 fail confirming C126-A (3p deck-out ends match) and C126-B (Under the Sea order) (2026-12-19)
- [x] Step 3: File bugs for "we are wrong" rows and rulings for settled questions -> target: roadmap
  > evidence: Under the Sea ordering filed as linked bug (--found-in 126); multiplayer rows routed to the pods plan and owner question recorded as a ruling (2026-12-19)

## ⚖️ Rulings

- **Ruling (2026-12-19, engine-coder):** CHORE-126 multiplayer verdicts (3+ player deck-out ends the match CR 9.2.3/2.3.3.3/1.8.1.3, repro c126-repro.test.ts C126-A; chosen opponent picks first seat CR 6.1.3, 34 cards G1; opponent comparisons/each-opponent look at first seat CR 1.3.5.2, 19 cards G3 + BUG-131) belong to the multiplayer/pods plan (plan-for-review, not yet filed); they are tracked there with the coconut-card-audit repros, not filed as separate bugs now. Open owner question: does a free play or sung song (0 ink paid) count for "whenever you pay 2 {I} or less to play a card" (Jessie - Lively Cowgirl, Buzz Lightyear, Babyhead)? CR 1.5.5.1/1.5.5.3 ambiguous; no official ruling found.
- **Ruling (2026-12-19, engine-coder):** v0.3.0 review correction: the step 2 evidence tally (14/6/6/1/10) double-counted rows 27 and 33; the note table is authoritative: 14 same, 5 they are wrong, 5 we are wrong, 1 open, 11 AI policy = 36.
- **Ruling (2026-12-19, engine-coder):** Owner delegated the call ("whatever you think", 2026-12-20). Jessie - Lively Cowgirl / Buzz Lightyear / Babyhead "whenever you pay 2 {I} or less to play a card": a free play or a sung song counts (0 ink paid is 2 or less). Sing and "for free" are alternate costs paid instead of the ink cost (CR 1.5.5, 1.5.5.1, 1.5.5.3), and the paid amount is 0. Matches current engine behaviour and the second engine; no code change. Revisit if an official ruling says otherwise.
- **Ruling (2026-12-25, agent):** Settled by RAV_Kyle in chat, 2026-04-22: paying no ink is less than 2, so free and sung cards count. The engine already does this.
