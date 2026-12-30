# Engine (`tcg-engines`) — Ecosystem Research & Implementation Handoff (2026-12-27)

> **For Claude Code:** Read `CLAUDE.md` and run `roadmap.py orient` before editing code. Keep all Lorcana work under `submodules/lorcana/packages/lorcana/` (and shared simulator tooling where appropriate). Do not touch unrelated game submodules.
> **Code Reuse Clearance:** The owner has private approval to inspect and reuse code, algorithms, and patterns from the referenced GitHub repositories below. Fetch reference files directly with `gh api repos/<owner>/<repo>/contents/<path>` or shallow-clone into `/tmp` for inspection.

## Purpose and Current Baseline

This handoff captures high-leverage bot, simulation, performance, bundling, and rules-hardening upgrades audited across 21 Lorcana GitHub repositories on 2026-12-27, grounded against `tcg-engines` (`ink/roadmap` at `v0.8.10`, while `project-ink` is pinned at `v0.8.9`).

Sibling handoffs live in:
- **Project Ink (`project-ink`):** `/Users/jp/Desktop/Dev/project-ink/docs/handoffs/2026-12-27-ecosystem-handoff.md`
- **Mobile App (`illumineer-companion` -> `illumineer.ink`):** `/Users/jp/Desktop/Dev/illumineer-companion/docs/handoffs/2026-12-27-ecosystem-handoff.md`

### Current Strengths
- 3,458 modelled cards across Sets 1–14 + promos (`12,238` passing card tests, `2,123` passing engine tests).
- Authoritative snapshots, deterministic `seedrandom` replay, Pod (3–4p) & Coconut validation, `createLorcanaMatchTemplate`, `fast-rollout.ts`, `game-telemetry.ts`, and root-level `ismcts-policy.ts`.

### Key Gaps Addressed Below
1. Crowded-board move enumeration stalls (`#386`, 5–10s on 14–30 character boards) and 14 open `v0.8.11` rules bugs (`#386`–`#399`).
2. Default bot (`planner.ts`) is greedy 1-ply; `ismcts-policy.ts` is flat root-only with `random`/`first` playouts; missing Shift/combo protection (`#251`).
3. No official browser/Web Worker bundle target or SHA-256 downstream contract gate.
4. No parallel `worker_threads` batch gauntlet with statistical early stopping or JSONL decision-telemetry tuning loop.
5. 104 unmodelled cards are all Illumineer's Quest (`Q1`–`Q3`).

---

## Priority 1 — Close `v0.8.11` & Fix Crowded-Board Latency (`#386`)

- **Reference Repos & Files:**
  - `castledorian/lorcana-optimizer`: `js/engine/ai.js` (whole-turn `stateKey` duplicate pruning)
  - `ppoppe/lorcana`: `packages/engine/src/resolver.ts`, `packages/sim/src/worker.ts` (flat `structuredClone` rollout state hitting ~90 games/s on 8 threads)
- **What to Build / Reuse:**
  - Close `#386`–`#399` in `v0.8.11` (crowded-board enumeration, Resist-to-0 / damage-prevention ordering, moved-damage source tracking, `Vaiana` Moana equivalence, timed vs. static keyword expiration, `The Glass Slipper` deck-limit validation) and prepare a clean pin bump for `project-ink` past `v0.8.9`.
  - Add **whole-turn `stateKey` transposition/duplicate pruning** inside move enumeration and search so functionally equivalent target permutations or singer subsets collapse before cloning `mutative` drafts.
  - Benchmark `mutative` draft cloning vs. a flat cloneable snapshot path inside `fast-rollout.ts` to raise rollout throughput and relax the hard truncation caps in `lorcana-engine/src/automation/types.ts` (`targetPool: 8`, `targetCombinationsPerFamily: 16`, `singerCombinations: 16`).

---

## Priority 2 — Upgrade Bot & ISMCTS Strength

### 2.1 Value-Guided Multi-Ply ISMCTS with Half-Turn Discounting
- **Reference Repos & Files:**
  - `funkmetalbass/lorcana-deck_design`: `lorcana/mcts.py`, `lorcana/eval_features.py`, `lorcana/eval_weights.json`
  - `bjorvack/lorcana-deck-builder`: `scripts/training/arena/is-mcts.ts` (already wraps `@tcg/lorcana-engine` directly via `createLorcanaServerGame` + `loadState`!)
  - `bjorvack/rust-lorcana-core`: `crates/lorcana-nn/src/lib.rs` (variable-action masked softmax if training neural bots later)
- **What to Build / Reuse:**
  - Upgrade `lorcana-engine/src/automation/ismcts-policy.ts`:
    - **Half-turn discounting:** apply `DISCOUNT = 0.97` per elapsed half-turn (not per tree edge) so bots prefer fast lore races and immediate lethal lines over stalling.
    - **27-feature antisymmetric linear sigmoid evaluator:** implement `score = sigmoid(w · (sideFeatures(state, viewer) - sideFeatures(state, opponent)))` (ported from `eval_features.py` + `eval_weights.json`) to score short 2–4 turn rollouts instead of relying on noisy random playouts.
    - **Epsilon-greedy heuristic rollouts (`ROLLOUT_EPSILON = 0.15`):** replace `random`/`first` rollout actors with a fast heuristic rollout policy plus exploration noise.
    - **Beyond-root UCB1 expansion (`UCB_C = 0.9`):** expand 2–3 plies on determinized hands inside a configurable millisecond budget, borrowing `is-mcts.ts`'s exact `@tcg/lorcana-engine` determinization/cloning pattern.

### 2.2 O(hand × board) Shift & Combo Protection
- **Reference Repo & File:** `funkmetalbass/lorcana-deck_design`: `lorcana/combos.py` (`combo_protected_names`, `combo_mulligan_keeps`)
- **What to Build / Reuse:**
  - Add `lorcana-engine/src/automation/combo-guard.ts` computing local protection in `O(hand × board)` without full-deck combo graphs:
    - Protect Shift bases in hand or play when a matching Floodborn Shift card is in hand.
    - Protect Singers paired with high-impact Songs and named-character synergy partners.
    - Penalize inking, discarding, or suicidally challenging with protected cards (directly resolving `#251` and `project-ink`'s Shift/combo bot idea).
    - Feed `comboMulliganKeeps` into `FastRolloutMulligan`.
  - Close remaining skipped decision shapes in `planner.ts` (`name a card` prompts, ordered non-scry destinations, simultaneous `choiceCount > 1` residuals).

---

## Priority 3 — Official Browser Web Worker Bundle & Contract Gate

- **Reference Repos & Files:**
  - `bjorvack/lorcana-deck-builder`: `scripts/training/arena/build-engine-bundle.ts`, `src/stats/engine-winrate.worker.ts`
  - `bjorvack/lorcana-web`: `engine-pin.json`, `scripts/check-contract.mjs`, `scripts/sync-engine.sh`
  - `bjorvack/rust-lorcana-core`: `crates/lorcana-wasm/src/lib.rs` (`Session` & `FormatSnapshot` SHA-256 contract)
- **What to Build / Reuse:**
  - Add an official browser/Web Worker ESM build target for `@tcg/lorcana-engine` (stripping Node-only utilities) so `project-ink` can run live AI-vs-AI deck winrate simulations in a browser Web Worker (~1s/game) and `illumineer.ink` mobile can import pure `validateDeck` + `FormatSnapshot` offline.
  - Emit a deterministic schema/catalog checksum manifest (`.sha256`) and a `check-contract` script that downstream consumers run in CI whenever updating `.tcg-engines-pin`.

---

## Priority 4 — Batch Gauntlet, Early Stopping, & Play-Telemetry Tuning

- **Reference Repos & Files:**
  - `funkmetalbass/lorcana-deck_design`: `lorcana/analysis/gauntlet.py`, `lorcana/analysis/early_stop.py`, `lorcana/analysis/deckbuild.py`
  - `bjorvack/lorcana-deck-builder`: `scripts/training/arena/sprt.ts`, `map-elites.ts`, `league.ts`
  - `ppoppe/lorcana`: `packages/sim/src/runner.ts`, `packages/sim/src/worker.ts`, `packages/engine/src/logger.ts`
  - `oboeman123/lorcana-meta`: `scripts/lab/mull_lab.js`
  - `castledorian/lorcana-optimizer`: `js/optimizer/meta-deck.js`
  - `tkwidmer/lorcana-pro-tools`: `src/lib/puzzles.js`
- **What to Build / Reuse:**
  - Build a parallel `worker_threads` batch simulation runner (paired seeds, play/draw mirroring, crash-resumable `.jsonl` checkpoints) built on `createLorcanaMatchTemplate` and `createGameTelemetryCollector`.
  - Add **SPRT** (`sprt.ts`) for bot A/B gating in CI and **Bonferroni-corrected early stopping** (`FieldStopper` / `GauntletStopper` + `robust_score` floor penalty) for 1-card cut gauntlets and two-tier greedy-then-MCTS genetic deck evaluation (`deckbuild.py`).
  - Add a **15-ink-pair synthetic round-robin benchmark** (`meta-deck.js`) to catch regressions across every ink combination.
  - Add opt-in **JSONL decision telemetry** (`(turn, loreScore, boardSummary, legalActions, chosenActionIndex, outcome)`) to tune evaluator weights and validate `FastRolloutMulligan` regret against real `project-ink` human game logs (`mull_lab.js`), plus a lightweight **clean-kill / lethal probe** (`puzzles.js`) for bot blunder checks and puzzle generation.

---

## Priority 5 — Rules Architecture Hardening & Co-op Formats

- **Reference Repos & Files:**
  - `bjorvack/rust-lorcana-core`: `docs/design-overview.md`, `crates/lorcana-arena/src/lib.rs`
  - `bjorvack/lorcana-web`: `src/board/visibility.ts`, `docs/board-and-visibility.md`
- **What to Build / Reuse:**
  - **Probe-Based Enumeration Parity Fuzzing:** Clone state per candidate action in property tests to prove `enumeratedLegalMoves === engineAcceptedMoves` by construction.
  - **Object Lifetime Audit:** Enforce strict distinction between physical `CardInstanceId` and single in-play `ObjectInstanceId` across zone changes so duration expiries and damage sources cannot leak across replays (`#390`, `#395`).
  - **CR 2.3.0 Inkwell Knowledge Tiers:** Tag inkwell cards in filtered player views (`public_turn_ink`, `owner_effect_ink`, `witnessed_effect_ink`, `unknown`) so UIs render visibility cleanly without guessing.
  - **Illumineer's Quest (Future):** Model the automated boss turn loop and the 104 remaining unmodelled Quest cards (`Q1: 31, Q2: 35, Q3: 38`).
