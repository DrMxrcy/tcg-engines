# Handoff to the Format Coconut research tab (from the engine research session, 2026-12-19)

Read with this folder's notes (`coconut-research-official.md`, `coconut-engine-design.md`, `coconut-card-audit.md`). Below is only what those notes do not already have. Internal: third-party repos are named here for the researcher, never in upstream PRs, public changelogs or app copy; nothing was copied (several have no license).

## 1. Scope decision needed first
- Coconut is out of scope by owner decision (2026-11), recorded in CHORE-26 (`.roadmap/plans/026-...md`, ruling 2026-12-03). The owner showed interest again on 2026-12-19. Before any plan, the owner must reverse or narrow that ruling with `roadmap.py ruling <new id> --by owner --approval`. Suggested split if yes: (a) engine multiplayer foundations that also help 2-player correctness, (b) Coconut format rules (25 lore, singleton plus one 4-of, command-zone Coconut card), (c) the Coconut card list.

## 2. New data sources
- **LorcanaJSON Coconut file** (https://lorcanajson.org, section "[Format Coconut] downloads"; MIT data project). Same shape as `allCards.json` ("metadata" + "cards"). Cards have no `id` (beta); `number` is unique within the Coconut list. Coconut-only fields: `associatedId` / `associatedName` (the base card this Coconut card allows 4 copies of; everything else is singleton). Updated outside main releases, with its own changelog; the file may disappear if the beta ends.
- **LorcanaJSON main file** marks Coconut bans: a card banned in Coconut has a `FormatCoconut` entry in its legality dictionary (`allowed`, `bannedSinceDate`, `allowedUntilDate`). Cross-check with the official Bend to My Will ban (2026-11-03) already in `coconut-research-official.md` §2c.
- **Card art and text revisions (tkwidmer/lorcana-pro-tools, `.claude/skills/add-coconut-card/SKILL.md`)**: their workflow treats a designer's public Google Drive folder as the canonical source. It has a print sheet with every front, plus an "Individual Coconuts" subfolder that gets new cards first, one PNG per card named by duels.ink number. New cards come in roughly weekly waves, and text revisions land in that folder before anywhere else. Treat it as unofficial until matched against the official app catalog (§1b of the official notes). Their notes warn that hardcoded card counts in tests and docs break silently when a wave adds cards; plan the engine's Coconut list so its count is derived, not hardcoded.

## 3. Prior art on simulation (read-only)
- **funkmetalbass/lorcana-deck_design** (Python, no license): simulates Coconut as 4 players to 25 lore (`run.py coconut --decks ...`) and 3-4 player pods to 20 lore, with four sample Coconut decks under `my_decks/` and `test/decks/coconut-*`. Useful as a sanity reference for game length and for the decision logic a multiplayer bot needs (whom to challenge or target). Its per-card manifest of rules assumptions is being compared with our engine under CHORE-126; Coconut or multiplayer items found there will be copied into this folder.

## 4. Engine facts from today's research that touch Coconut
- CR 2.3.0 6.7.6.1 (simultaneous multi-part effects go part by part in turn order, active player first) matters more with 4 seats. Thomas O'Malley - Savvy Vagabond's reveal loop iterates seat order, not active-first (CHORE-113 step 5).
- "EACH_OPPONENT"/"OPPONENTS" collapse to the first opponent in the shared target language (your design §3.1). Keep it a Coconut-gated fix unless a 2-player card shows the same defect.
- BUG-124: `lorcana-types/src/decks/validate-deck.ts` format list stops at set 13 and has stale Core bans. Coconut legality (singleton, one 4-of via `associatedId`, its own ban list, set legality "all printed cards" per unofficial sources) would be a new `LorcanaFormat` there; the existing `cardCopyLimit` and `deckConstructionRules` hooks are the place.
- The bot (`automation/planner.ts`) assumes one opponent in several spots (challenge target scoring, lore race). A multiplayer bot is part of scope (a) or (b), not free.

## 5. Repos to look at (all checked 2026-12-19; read-only unless the license allows reuse)

Coconut-specific, most useful first:
- **XenoX/LorcaHub** (https://github.com/XenoX/LorcaHub, AGPL-3.0: read only, never copy into the MIT engine). Has a working Coconut deck validator with tests: `backend/src/services/deck/CoconutValidator.ts` + `.test.ts`, constants in `backend/src/constants/coconut.ts`, `backend/src/scripts/detectCoconutDecks.ts`, a Coconut deck migration (2026-12-04). Best reference for the deck-legality rules (singleton, the one 4-of, which cards may be the Coconut card).
- **tkwidmer/lorcana-pro-tools** (https://github.com/tkwidmer/lorcana-pro-tools, no license: read only). `docs/agents/coconut.md`, `.claude/skills/add-coconut-card/SKILL.md` (Drive source, weekly waves, text revisions, duels.ink numbering, hardcoded-count traps), card images under `public/coconut-cards/`. Uses LorcanaJSON.
- **funkmetalbass/lorcana-deck_design** (https://github.com/funkmetalbass/lorcana-deck_design, no license: read only). Coconut and pod simulation: `lorcana/coconut.py`, `lorcana/coconuts.json` (its Coconut card data), `lorcana/pod.py`, `lorcana/analysis/pod.py`, `lorcana/cli/multiplayer.py`; sample decks `my_decks/coconut_*.txt`, `test/decks/coconut-mine/`, `test/decks/coconut-sparring/`.
- **LorcanaJSON/LorcanaJSON** (https://github.com/LorcanaJSON/LorcanaJSON, MIT; data at https://lorcanajson.org). Coconut generator and corrections: `OutputGeneration/FormatCoconutCardDataGenerator.py`, `util/FormatCoconutCard.py`, `OutputGeneration/data/outputDataCorrections/formatCoconutCorrections_en.json` (text fixes they apply), `OutputGeneration/data/historicData/formatCoconutHistoricData_en.json` (earlier Coconut wordings: the revision history the official notes' §1c is missing).

General Lorcana, useful context for Coconut work:
- **bjorvack/lorcana-deck-builder** (https://github.com/bjorvack/lorcana-deck-builder, no license). Deck-legality spec with copy-limit exceptions and text-driven deck rules (`openspec/changes/archive/2026-11-19-build-lorcana-deck-builder/specs/deck-rules/spec.md`). It vendors upstream's lorcana-cards package under `scripts/training/vendor/`, so its card data is our upstream's.
- **bjorvack/lorcana-web** (https://github.com/bjorvack/lorcana-web, no license). Client for a private Rust engine; two-player only, but its engine facade (awaiting / viewFor / enumerate / submit) and CR 2.3.0 visibility rules are a clean model for seat views with 4 players.
- **IcaroBichir/lorcana-mcp** (https://github.com/IcaroBichir/lorcana-mcp, MIT). `lorcana_mcp/gamelog.py` parses duels.ink game logs (two-player); a starting point if Coconut games are ever replayed from logs.
- **AlexandreRivet/lorcana-tools** (https://github.com/AlexandreRivet/lorcana-tools, no license). duels.ink meta collector; only Core BO1/BO3 queues today, no Coconut queue data.

Checked, nothing for Coconut: AlexPluch/lorcana-site, pfral/set-champ-finder, thenotoriousJeremy/bindarr, HuXu77/Lorai (its only "coconut" hit is the Consider the Coconut card), ngroover/lorcana, bertcafecito/disney-lorcana-datahub.

## 6. Asks back to the engine roadmap
- If the owner approves Coconut: hand back a prioritized list of plan titles (one concern each) with the official source for each rule, so they can be filed with `roadmap.py new` into a new version after v0.4.0.
