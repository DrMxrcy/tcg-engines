---
id: 152
title: Coconut: record the rulings for questions no official source answers
type: chore
version: 0.6.0
status: done
created: 2026-12-19
---

# Plan 152: Coconut: record the rulings for questions no official source answers
> Type: chore · Target: v0.6.0

## 🎯 Target Scope & Boundaries
- **Core objective:** Record one ruling per open question in .roadmap/notes/coconut-2026-12-19/coconut-research-official.md section 5 that is not already settled, so the Coconut items have a fixed spec. Already settled: ties (CR 1.8.4, active player first), duplicates allowed (owner), once-per-game as CR 6.1.13.2 over the whole game (owner), Nick Wilde (CR 6.1.5.1), Sisu "opposing" from the owner (CR 1.3.5.2). Owner delegated the rest ("whatever you think"); defaults proposed: Coconut is outside the game, not a card, not in play, untargetable, removed when its player leaves; concession removes like 9.2.3; Donald Duck - Flustered Sorcerer stays 25 (absolute); Robin's Bow is outside the 60 and fires at the start of that player's first turn; "once during your turn" without a printed activation is usable whenever an activated ability could be (like Boost, CR 8.4.1); all sets legal, only Bend to My Will banned (staff); dual-ink Coconuts count both inks toward the 3-ink cap (community).
- **Out of scope:** engine code.

## 🏗️ Architectural Blueprint
- **Files to create:** none
- **Files to modify:** rulings on the Coconut items.
- **Schema/interface changes:** none
- **Downstream impact:** none

## ✅ Acceptance
- **Passes when:** every section-5 question has a ruling or an official citation, labelled official, staff (Discord) or owner-delegated
  > accepted: 2026-12-21 16 rulings on CHORE-152 cover section-5 Q1-Q15 with labels (official CR / staff / owner-delegated / community); self-review by parent
- **Fails if:** a community-only answer is labelled official.

## 🚶 Step-by-Step Checklist
- [x] Step 1: Write the rulings -> target: roadmap rulings
  > evidence: 16 rulings recorded on CHORE-152 (Q1-Q15 + already-settled), each labelled official CR / staff Discord / owner-delegated / community; Q10 is the only community-based one and is labelled community + owner-delegated. Self-review (parent): every section-5 question in coconut-research-official.md has a ruling; none upgrades a community answer to official. (2026-12-21)
- [x] Step 2: Re-check sources for changes (Discord, LorcanaJSON changelog) right before v0.6.0 builds -> target: notes
  > evidence: 2026-12-21: LorcanaJSON changelog.html latest entry 2026-11-08 (Bend to My Will banned in Format Coconut), nothing newer, so it lags the staff images (2026-11-26 rewrites, 2026-12-18 Scrooge Beta 3); recorded as Q12. Discord staff channels NOT re-read today (needs the owner browser session); last read 2026-12-19 covers posts to 2026-12-18. (2026-12-21)

## 📚 Sources
- Research: .roadmap/notes/coconut-2026-12-19/ (official CR 2.3.0, staff Discord rulings, community findings, card audit, probes); CHORE-126 cross-check note.

## ⚖️ Rulings

- **Ruling (2026-12-19, owner):** 2026-12-20, owner: duplicate Coconuts in one pod are allowed ("this is fine"); once-per-game is tracked however the rules track it (CR 6.1.13.2 over the whole game); the rest of the no-source questions are delegated to the engine coder ("whatever you think"). Lore ties: settled by CR 1.8.4 (active player first), not a ruling.
- **Ruling (2026-12-21, engine):** Q1 zone/status (staff + owner-delegated): a Coconut is not a card and is outside the game; it is never in play, never a card in any zone, cannot be chosen, targeted, negated, copied or removed by card effects; its abilities are always on (Rav_Kyle 2026-08-01) and are not on the linked card.
- **Ruling (2026-12-21, engine):** Q2 player leaves (official CR 9.2.3, owner-delegated reading): a Coconut stops working when its player leaves the game; its effects end with that player's other effects.
- **Ruling (2026-12-21, engine):** Q3 once-per-game (owner): tracked per player and per ability for the whole game, never reset (CR 6.1.13.2); copies independent. "Once during your turn" uses normal once-per-turn tracking.
- **Ruling (2026-12-21, engine):** Q4 Robin Hood Bow (staff RAV_Lukas 2026-08-06 + owner-delegated): the Bow comes from outside the deck and the 60 cards, so it does not count toward deck size or copy limits; the trigger fires at the start of that player's first turn whether or not they started the game.
- **Ruling (2026-12-21, engine):** Q5 Snow White gain (staff RAV_Lukas 2026-09-26 + owner-delegated): "this Coconut gains" grants the ability to the Coconut source for the rest of the game, so it applies to every character of that player, including ones played later; the reveal is used like an activated ability (any time an activated ability could be used).
- **Ruling (2026-12-21, engine):** Q6 Sisu (official CR 1.3.5.2 + glossary; staff Rav_Kyle 2026-07-31): "opposing" is measured from the Coconut's owner, and "all characters" includes opposing characters.
- **Ruling (2026-12-21, engine):** Q7 Donald Duck - Flustered Sorcerer (owner-delegated, card text): "25 lore" is absolute, so in Coconut it changes nothing (25 stays 25).
- **Ruling (2026-12-21, engine):** Q8 simultaneous 25 lore (official CR 1.8.4): results happen in turn order starting from the active player, so the active player wins (same as 20-lore ties).
- **Ruling (2026-12-21, engine):** Q9 concession (owner-delegated, CR 9.2.3 by analogy with the Pete example): a conceding player leaves the game like any other leaving player; the others play on.
- **Ruling (2026-12-21, engine):** Q10 dual-ink Coconut (community practice, owner-delegated): both Coconut inks count toward the 3-ink cap; the deck does not have to contain both inks.
- **Ruling (2026-12-21, engine):** Q11 linked card copies (staff RAV_Lukas 2026-08-14, Scrooge Beta 3 card text): only the Coconut's linked card (character or item, e.g. The Black Cauldron) may have up to 4 copies; every other card is singleton, Pawpsicle included unless it is the linked card (owner-delegated). Nick Wilde with fewer than 4 items gains nothing (official CR 6.1.5.1).
- **Ruling (2026-12-21, engine):** Q12 current version (sources, 2026-12-21): engine Coconut texts follow the latest staff images (Beta 1.1/2/2.1/3, 2026-11-26 rewrites, Scrooge Beta 3 of 2026-12-18); LorcanaJSON changelog latest entry is 2026-11-08, so it lags and is a secondary source only.
- **Ruling (2026-12-21, engine):** Q13 legality (staff RAV_Richelle 2026-07-28 and 2026-11-03): every set is legal, no rotation, Hiram Flaversham is legal; Bend to My Will is the only Coconut ban.
- **Ruling (2026-12-21, engine):** Q14 chosen opponent (official CR 6.1.3, 1.3.5.2): the controller chooses one opponent still in the game while the effect resolves (engine behaviour since v0.5.0).
- **Ruling (2026-12-21, engine):** Q15 "once during your turn" with no printed cost (staff Rav_Kyle 2026-08-01 "any time it can normally be used" + owner-delegated): usable whenever the player could use an activated ability (own turn, main phase, nothing resolving), like Boost (CR 8.4.1).
- **Ruling (2026-12-21, engine):** Already settled before this item: duplicate Coconuts in one pod allowed (owner, 2026-12-20); Nick Wilde partial banish (CR 6.1.5.1); ties (CR 1.8.4). No community-only answer is labelled official above.
- **Ruling (2026-12-21, engine):** Q11 correction (supersedes the Pawpsicle part of Q11; card text): a Coconut may name extra cards allowed at up to 4 copies; Nick Wilde - Wily Fox allows up to 4 copies of an item card named Pawpsicle ("Pawbsicle" in the source text). Every other card stays singleton.
- **Ruling (2026-12-25, agent):** A tie at the lore goal: moderators say the active player wins and there is no draw. The engine already does this.
