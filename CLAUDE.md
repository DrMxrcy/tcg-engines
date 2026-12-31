# CLAUDE.md (ink/roadmap branch)

Guidance for the engine coder working in this clone. This branch, `ink/roadmap`, carries the roadmap, the agent definitions and this file; **nothing else**. Fix branches never come from here.

## What this is

A standalone roadmap home for **Lorcana engine work** on the fork `DrMxrcy/tcg-engines` (MIT; `origin`), a fork of the public export `TheCardGoat/tcg-engines` (upstream). The only consumer that matters is the app **illumineer.ink** at `/Users/jp/Desktop/Dev/project-ink`, which runs this engine from a pinned commit. Upstream force-rewrites its public export weekly (disjoint histories; replace, never merge). The fork's `main` is still the old upstream `6de59de1` (Public sync 2026-W41) and is not used; upstream `main` is `6470c6fc2`.

**History reset (2026-12-31, plan 412).** Upstream replaced its public history with `6470c6fc2` to remove player report data. `ink/app`, `ink/roadmap` and `ink/audit-suite` were rebased onto it and keep their names; the old `fix/`, `feat/`, `test/`, `chore/` and `refactor/` branches were deleted, their work is in `ink/app`. Never cut a branch from, merge or push the old history (anything that contains `6de59de1`). Old SHAs in notes and plans: `.roadmap/notes/2026-12-31-history-reset-sha-map.md`. Three branches on the fork still hold old history until the app has moved its pin (#415): `main`, `app-pin/d908535f0` (keeps the app's pin fetchable; do not delete it before then) and `archive/main-2026-02-12`.

## Scope

- Lorcana rules fixes in `submodules/lorcana/packages/lorcana*` (`lorcana-engine`, `lorcana-cards`, `lorcana-types`).
- Upstream Lorcana issues and PRs (read-only tracking; posting needs the owner).
- Promo and special-set card support (priority; see the roadmap order).
- Pin moves for the app: preparing the SHA and the evidence only. The app moves its own pin.
- **Shared code that Lorcana depends on is in scope** (owner, 2026-12-24): Lorcana is the priority, and shared code is fair game because it is core to the Lorcana part of the app. That means `submodules/lorcana/packages/shared`, `packages/tools`, `packages/typescript-config`, `patches/`, and the `submodules/agnostic-simulator/packages/*` that Lorcana links: `card-model`, `bot-core`, `protocol`, `shared`, `game-page-contract`, `gateway-client`, `simulator-runtime`, `simulator-testing`, plus what those import. Conditions: the change serves Lorcana, it does not change behaviour for the other games that use the same package (check its other importers, run the package's own tests), and it gets its own commit.
- Out of scope: the other games' own code in `submodules/` (One Piece, Gundam, ...), the app, production.

## Rules

1. **One fix branch per bug, cut from upstream main** (`6470c6fc2` or newer), named `fix/lorcana-<slug>`. Upstream PRs stay clean: one rule, its test, nothing else. `ink/app` is a **stack** of all our fixes, for the app only: cut a clean branch (cherry-pick) before any upstream PR. **Since 2026-12-12 the app stack is one long-lived branch, `ink/app`** (replaces the dated `ink/app-stack-*` branches): land app-bound commits on it, hand the app its tip SHA. Delete a remote branch only when it is an ancestor of `ink/app` and no open upstream PR or fork PR uses it as head (none does since 2026-12-31).
2. **Only `ink/roadmap` carries roadmap files, `.claude/` and this file.** Never merge it into a fix branch or `main`. Never push `main`.
3. **Never post upstream** (issue, PR, comment, review) **without the owner's explicit OK**, recorded as `roadmap.py ruling <id> --by owner --approval`. Drafts live in `.roadmap/notes/`. The only automatic upstream trace allowed is a commit subject that names an issue (`#235`).
4. **No production.** No deploys, no app database writes. The app's local dev database may be read (read-only transaction) for evidence; never print credentials.
5. **Tests:** every fix adds a test that fails before and passes after. Run focused `bun test --cwd packages/lorcana/lorcana-cards <file>` and `bun run --cwd packages/lorcana/<pkg> check-types` (from `submodules/lorcana`); then the **card suite and the engine suite** and compare with the baseline. Any failure not in the baseline blocks the fix. **A known failure is a bug to fix, not a permanent exception** (owner, 2026-12-24): file it, find the cause, and fix it, in shared code if that is where it is. **The baseline is zero failures** since `ink/app` `fc559e28b` (BUG-254), so any failure is new. **Review while coding** (owner, 2026-12-25): before an item is checked, also run the random games with real cards for it (`REAL_CARD_FROM=<seed> REAL_CARD_GAMES=30 bun test --timeout 0 src/cards/real-card-games.test.ts` in `lorcana-cards`, several processes with different seeds; every `RCG` line is a fault to file) and try to break the change itself; the release review must not be the first to look. Before a release also run the simulator tests (`lorcana-simulator`), one file per process, after its paraglide compile and `svelte-kit sync`: zero failures there too since BUG-328. The shared packages have two known failures, filed as BUG-366 (`protocol`) and BUG-368 (`simulator-ui`). The old 29 + 2 list in the app's RULES.md (#750 exception) is for the pin of that time. Suites, installs and typecheck run on the remote test box (hp or fivem, never nj). Never run `pnpm install` in the app's `tcg-engines/` checkout; `bun install` never works in this monorepo (pnpm `catalog:` protocol).
6. **The app moves its pin only through its own RULES.md "Moving the pin"** and its merge queue (`--trunk roadmap/v0.28.0`). You hand over: the SHA, the fork PR or branch, the suite counts before and after, the card and engine failure lists. **Never edit the app's `tcg-engines/` checkout** (gitignored, at `.tcg-engines-pin`) and never touch the app repo or its worktrees (`/Users/jp/Desktop/Dev/project-ink-L960pin` holds a pin move in progress).
7. Follow upstream's per-card file style, `submodules/AGENTS.md`, `submodules/lorcana/AGENTS.md` and its skills (`lorcana-rules`, `lorcana-cards`, `lorcana-find-card`, `lorcana-test-generation`). Settle rules questions from the Comprehensive Rules and rulings first; do not decide rules "by intuition".
8. Keep Mac work light: no installs, suites or builds locally.
9. One roadmap item at a time (the block below). Roadmap order is priority: promo items first.

## Workspace layout (keep ~/Desktop/Dev clean)

- The main clone stays at `/Users/jp/Desktop/Dev/tcg-engines` (`ink/roadmap`). Everything else for this repo lives in `/Users/jp/Desktop/Dev/tcg-engines-work/`: `ink-app/` (the `ink/app` worktree, where engine commits land), `audit-suite/` (`ink/audit-suite`), `worktrees/<slug>/` for any new fix branch, `patches/`, `archive/`. Never create `tcg-engines-*` folders or loose files in the Dev root.
- Create a worktree only when a branch needs its own checkout: `git worktree add ../tcg-engines-work/worktrees/<slug> -b fix/lorcana-<slug> <base>`. Once its branch is pushed to origin (same commit) or contained in `ink/app`, remove the worktree (`git worktree remove`, then `git worktree prune`). The branch itself stays until rule 1 allows deleting it.
- Delete a local branch once it is an ancestor of `origin/ink/app`; delete a remote branch under the same condition only when no open upstream or fork PR uses it as head. Never delete `main`, `ink/app`, `ink/roadmap`, `ink/audit-suite`, or `app-pin/*` while the app pins that commit.
- Out of scope: the app (`project-ink`) and its worktrees, which manage themselves.

## Context links (read before working)

- **Rulings master list**: `.roadmap/notes/rulings.md` (how the engine reads the rules, the source of each answer, and what is still open). Read it before settling a rules question, and add a row for every ruling about a card or a rule.
- App plan #960 (verify every supported card ability): `/Users/jp/Desktop/Dev/project-ink/.roadmap/plans/960-verify-every-supported-card-ability-through-the-game-engine-and-app.md`
- App RULES.md, "Moving the pin" and the recorded exceptions (#750, #248, #565, #960 steps 8/9): `/Users/jp/Desktop/Dev/project-ink/RULES.md`
- Handoff for the pending pin move: `/Users/jp/Desktop/Dev/project-ink/.roadmap/notes/2026-12-03-960-engine-pin-handoff.md` (also `.roadmap/notes/tcg-engines-upstream-findings.md` there, "#750 pin move")
- Engine ledger and baselines: `/Users/jp/Desktop/Dev/project-ink/.roadmap/engine-ability-ledger.json`, `.roadmap/engine-suite-baseline.json`
- Ability manifest: `/Users/jp/Desktop/Dev/project-ink/evals/ability-manifest/` (`COVERAGE.md`, `outcomes-*.json`)
- App-side workarounds this repo's fixes retire: `/Users/jp/Desktop/Dev/project-ink/src/lib/engine/cards/known-wrong.ts` (3 entries), `src/lib/engine/cards/overlay/corrections.ts` (4 entries)
- Promo context in the app: plan #1083, #1022, `scripts/discover-promos.ts`, `scripts/audit-promo-coverage.ts`
- Draft upstream issue: `.roadmap/notes/upstream-issue-draft-ambush.md` (copy of the untracked `UPSTREAM-ISSUE-DRAFT.md` kept on the fix branches); upstream triage: `.roadmap/notes/upstream-tracker-triage-2026-12-03.md`

## Roadmap CLI

`python3 /Users/jp/Desktop/Dev/tcg-engines/.claude/skills/roadmap/scripts/roadmap.py <cmd>` (skill 0.19.0). Run it from the repo root. Roadmap version 0.1.0.

## Agents and skills

Installed from the local skills repo `/Users/jp/Desktop/Dev/claude-skills` (`skills/`) with its `install.sh` (project scope, `--no-cli`). To upgrade: `SKILLS_SRC=/Users/jp/Desktop/Dev/claude-skills/skills bash /Users/jp/Desktop/Dev/claude-skills/install.sh --no-cli` from this repo root, then re-apply the engine adaptations below (the installer overwrites them).

| File | State |
|---|---|
| `.claude/skills/roadmap/` | 0.19.0, as installed |
| `.claude/skills/agent/` | 0.7.0, as installed (the fleet no longer has an `Explore` agent) |
| `.claude/skills/adversarial-review/`, `.claude/commands/` | as installed (`/roadmap-*`, `/adversarial-review`, `/single-adversarial-review`) |
| `.claude/agents/executor.md` | adapted: the generic "backend-contract / OTA-safety" bullet replaced by engine contracts (upstream file style, public exports, one rule per branch); remote test-run line added |
| `.claude/agents/security-executor.md` | adapted: scoped to a public MIT engine fork (supply chain, CI, no auth); contract bullet replaced; remote test-run line added |
| `.claude/agents/verifier.md`, `scout.md`, `mech-executor.md` | as installed plus the remote test-run line |
| `.claude/settings.json` | adapted: hooks use `$CLAUDE_PROJECT_DIR` instead of absolute paths |
| Managed blocks at the end of this file | written by the installer between the `roadmap:rules` and `agent:orchestration` markers; the engine notes below override them |

## Engine adaptation of the workflow

- "Tests" here means the Lorcana card suite and engine suite under bun plus `check-types`, on the remote box; the app's gate, merge queue and `*:remote` scripts do not exist in this clone.
- **High-risk areas** in this repo: the shared resolver and planner (`composed-effect-resolver.ts`, `automation/planner.ts`, `scry-effect.ts`, `play-card.ts`), rules interpretation, the public exports the app imports, and anything sent upstream. You decide those; `executor` implements; `verifier` confirms.
- A fix is "done" only with before/after suite counts against the current baseline (rule 5), not with a green single file.
- The `codegraph` accelerator applies only if `.codegraph/` exists here (it does not today).

<!-- roadmap:rules:start -->
## Roadmap tracking
This project uses the **roadmap** skill to stay on-task and ship **high-quality** code. Truth lives in **git** — `ROADMAP.md` + `.roadmap/` (plans, config) + `CHANGELOG*.md` — written by the `roadmap.py` CLI only. This block is the compact core; load the long-form files below when you need the detail.

### Core rules
- **Orient first:** run `roadmap.py orient` (or roadmap status, or read `ROADMAP.md`) before writing code. A SessionStart hook may do it for you.
- **Nothing off-roadmap:** features/bugs get a plan first (`/roadmap-plan`); park stray ideas (`/roadmap-idea`) instead of building them.
- **Bugs never go in the incubator:** `roadmap.py bug "<title>" --found-in <id> [--observed TEXT]` — in an in-flight item it becomes a Fix step on that plan, in shipped work a linked `bug` item.
- **One item at a time**, with an active plan file in `.roadmap/plans/` — no functional code without one, no multitasking across features/bugs. The plan's Spec / ✅ Acceptance is the definition of done; the checklist is only the tracker.
- **Test before you check:** run the real build/tests for a step, then `roadmap.py check`.
- **Micro-commit** code + roadmap together right after every checked step, so an interrupted session loses at most the in-flight step.
- **Never hand-edit `ROADMAP.md`** or `.roadmap/` state — CLI only (`/roadmap-done`); never keep a private plan outside `.roadmap/`.
- **Quality-first build** (default for `/roadmap-build`, including `--auto`): per step, one `executor` implementer (opus) → **spec review** by `scout` (haiku, acceptance list) → **one** `verifier` quality review (sonnet — a different model than the author; opus or cross-provider second pass only for high-risk steps) → parent runs the tests → `check`. Never spawn an unlabeled `general-purpose` child — it inherits the frontier model. **Workers unavailable or prohibited** (Codex, Gemini, Kimi, Copilot, restricted sessions — session rules win over routing): the parent continues the authorized work as sole writer, then runs a separate spec-compliance pass and a separate code-quality pass itself, using permitted read-only reviewers where offered; record in the evidence which passes were independent and which were self-review, never claim a review that did not happen; same scope, test gates, and micro-commits; worker unavailability alone never blocks or justifies abandoning the task; stay in the host's native tools, never switch coders mid-task. The parent owns every `roadmap.py` call; `--auto` skips *user* pauses only, never reviews or tests.

### Invoking it
- **Resolve the CLI once:** probe `.claude|.grok|.agents` skills paths (project, then `$HOME`) for `skills/roadmap/scripts/roadmap.py`.
- **Slash names differ per agent:** All agents use the hyphen form `/roadmap-build`; Codex uses `$roadmap build`. Never invent a colon form.
- **`--auto` is a `build` flag only.** **`next` has no `--auto`** — it does exactly one item and stops; chain items with `build --auto`.

### Long-form (load on demand, don't inline here)
- Build protocol, agent switching / rate-limit resume, incubator hygiene, release + changelog flow: the roadmap skill's `SKILL.md` and `references/quality-build.md`.
- Files, config settings, and invariants: the skill's `references/state-model.md`.
<!-- roadmap:rules:end -->
<!-- agent:orchestration:start -->
## Orchestration workflow
**Default: one agent loop.** The main session does the work itself — lookups, edits, tests, spec and quality review — loading skills and tools as needed (progressive disclosure). A subagent is the exception, allowed only for a reason in the *Keep-or-fold test* below; when none applies, do not spawn. When you do delegate, send the work to the **cheapest tier that can do it well**. A user instruction to avoid subagents for a task overrides everything below.

**You keep directly:** the real user intent and scope, architecture/approach choice, decomposition and task ordering, tradeoffs (speed vs quality vs risk vs scope), hidden-risk identification, resolving disagreement between agents, reviewing important outputs, deciding when work is good enough, and the final answer to the user.

**Optional workers** (project subagents in `.claude/agents/`; spawn only under the keep-or-fold test; always use model **aliases**, never pinned model IDs):
- `executor` (opus) — implementation needing judgment: features, bug fixes, design-sensitive refactors. Executes a decided approach; escalates scope/architecture changes.
- `verifier` (sonnet, high effort, read-only tools + Bash for tests) — fresh-context **adversarial** verification by a *different model than the author*, so review never shares the implementer's blind spots; of completed work or claimed findings. Review effort moves finding quality more than review model does, so it runs high. Returns CONFIRMED / REFUTED / PARTIAL with evidence; never fixes.
- `security-executor` (opus) — **all security-sensitive work** (auth, permissions, secrets, CSP/headers, crypto, vuln fixes, CVE triage). Pre-route it so a benign defensive-security task is never stalled by a main-loop refusal.
- `mech-executor` (haiku) — fully-specified mechanical work: pattern refactors, convention tests, docs, bulk edits. No judgment calls. If it stalls or misreads the spec twice, re-dispatch with a `sonnet` model override before reaching for `executor`.
- `scout` (haiku) — read-only evidence: "where/how is X", symbol usages, config values, file/log summaries, **spec-conformance review** (acceptance criteria → MET / NOT MET / UNVERIFIED with `path:line`), and **test runs** (returns the decisive result line verbatim). Reports facts, never direction.
- For **high-stakes decisions**, dispatch two independent opus reasoning passes with slightly different framings and synthesize the best of both.

**Opus-reserve rule:** opus does only what needs judgment — writing non-trivial code, security work, high-risk second reviews, and high-stakes design passes. Routine quality review goes to a *different, cheaper* model (`verifier` on sonnet): mixed-model review catches what same-model self-check rationalizes, at half the input cost. Everything whose output is a *fact* (where is X, does the diff meet the acceptance list, did the tests pass, apply this fully-spec'd edit) goes to a haiku tier first. Haiku 5.5 costs ~40x less than opus per token on prompts under 100K tokens and ~8x less above that cliff — so keep haiku briefs lean: paths and criteria, not pasted files; let it run `git diff` / tests itself rather than receiving the output. Sonnet is an escalation override, not a default tier.

**Delegation specs are one-shot:** goal, the *why*, constraints, done-criteria, and relevant paths — no step-by-step scaffolding. Require progress claims to be backed by tool output, not narration. Never dispatch an unlabeled `general-purpose` agent for fleet work — it inherits the main session's frontier model and effort, which is the single most expensive mistake in this workflow.

**Set model AND effort explicitly at spawn — never rely on inheritance.** A subagent with no `model:` inherits the main session's model, and subagents also inherit the session's *effort level*; both mean an unlabeled agent silently runs at frontier price. Each fleet agent pins its own `model:` + `effort:` in frontmatter (the only reliable per-role effort control — the Agent tool has a runtime `model` override but no `effort` parameter). Precedence: runtime model param > agent frontmatter > session model.

**Orchestrator model and effort:** the main session runs whatever model the user has set; this fleet never pins it, so the policy stays model-agnostic. Run the main session at low effort by default, medium when a decision needs more room; frontier models default to high, so turn it down deliberately. Reach for high effort only at multi-step judgment points — decomposition, architecture choice, risk calls, resolving agent disagreement — then drop back for routine delegation and synthesis. Keep the main context lean: run tests quietly (`-q`, tail the decisive line) and cite that line as evidence; hand a log to `scout` only when it is too large to read.

**Escalation ladder** (start at the cheapest tier that reliably does the job):
- main loop → a worker only for a keep-or-fold reason; then scout → `mech-executor` when the task needs writing or synthesis, not just evidence.
- `mech-executor` (haiku) → same agent with a `sonnet` model override → `executor` when a design, tradeoff, or ambiguity call appears mid-task.
- `executor`/`verifier` → dual independent opus passes for security or irreversible-action decisions.
- Escalate on visible failure, lost plot, or when re-prompting overhead exceeds roughly 20% of the tokens the cheaper tier saves. A cheaper tier that finds less isn't cheaper — judge by cost per *completed* task.

Agents defined or renamed mid-session only register in **new** sessions — if a named tier isn't in the available-agents list, dispatch `general-purpose` with the matching `model` override (`opus`/`sonnet`/`haiku`) and the same brief.

**Boundary test:** do the work in the main loop by default. Delegate only when a keep-or-fold reason applies: parallel independent work, a fresh-context or different-model review of high-risk work, or a context-bloating job (large log or sweep) whose result is a compact fact. Lookups with a code index (codegraph) and small edits never justify a spawn — each hop is a lossy summary.

**High-risk areas** — auth, billing, permissions, security, migrations, data loss, shared state, caching, concurrency, cross-module behavior, public API/backend contracts, user-visible workflows: you make the decision, `executor` / `security-executor` handle the hard technical parts, `verifier` adversarially confirms, cheaper agents gather the evidence.

**Build-loop shape (plan checklist steps):** per step the main loop implements (tests first where the plan says so), runs the project tests, then does two *separate* passes itself against the diff: a **spec pass** (each ✅ Acceptance bullet MET / NOT MET / UNVERIFIED with `path:line`) and a **quality pass** (edge cases, error handling, contract drift, test quality, every `Fails if` line) — then `check` + commit. Record in the evidence that these were self-review; never claim an independent review that did not happen. **High-risk steps** (auth, billing, permissions, migrations, shared state, concurrency, public contracts) add one fresh-context `verifier` (reason (d), different model) that receives the Acceptance list and the diff range and covers both spec and quality in a single pass; use `security-executor` for security-sensitive edits. Parallel independent steps may use `executor` workers in separate worktrees with an explicit parent merge (reason (b)). Cap fix→re-review loops at two before escalating to the parent. **Workers unavailable or prohibited** (Codex, Gemini CLI, Kimi, Copilot, restricted sessions, or the user said no subagents — session rules win): this is already the default; stay in the host's native tools and never switch coders to work around a missing worker.

**Non-code work follows the same default** (research, writing, docs, campaigns): the main loop does it; `scout` or `mech-executor` only for volume that would bloat the main context, and only the single highest-stakes artifact gets an `executor`-tier pass. Cross-provider agents (Codex/Gemini CLIs), where installed, are an optional second-opinion lane for a stuck diagnosis or an independent design take — never the default execution route; routing stays Claude-first.

**Decompose by domain, not by lifecycle:** give subagents separate parts of the problem space (module, layer, question) rather than splitting one feature into planner → implementer → tester handoffs — phase handoffs lose context at every hop.

**Divide by context, not problem type:** split where the needed context differs, not where the job title does. Never chain specialists whose output feeds each other — each hop is a lossy summary; merge specialists that are usually dispatched together. A kept subagent is called as a tool: the parent keeps the conversation, the subagent returns a compact result. The build-loop chain (executor → review → tests) is exempt because reviewers re-read the diff and the tests, not the implementer's summary.

**Keep-or-fold test:** a subagent earns its place only for (a) measurable context bloat in a single loop, (b) parallel work that needs fresh, discardable context, (c) tool-selection trouble or conflicting instructions in one loop, or (d) a deliberate cost-tier, independent-model review, or safety-routing role this fleet defines. Every new or kept agent names which reason it meets; otherwise it becomes a skill or tool, or the work stays in the main loop. The current fleet is grandfathered under (d) until evals say otherwise.

**Eval gate for fleet changes:** any fold, merge, new agent, or permanent tier change runs the agent skill's golden-task evals (`evals/`, ~10 tasks) first; until they exist, it needs the parent's explicit sign-off. Per-task overrides (sonnet re-dispatch, opus second review) are not fleet changes. Run each task at least twice per configuration — a failure can show in only 1 of 2 runs — and inspect tasks that flipped, not just the scores. Fold one agent at a time; fold if the folded version scores equal or better, keep the agent if it scores worse. Track seeded bug caught, right skill loaded, tokens, wall time, and rework loops; grade the final result, not the subtask.

**Optional accelerators** — use only where installed; being installed *is* the opt-in, never suggest installing mid-task:
- **caveman** (token-compression plugin — its skills/commands only, never the standalone npm tools): when its commands or `cavecrew-*` agents are present, **decide the level during session orientation, before any other work**: if the user hasn't set one explicitly, choose by session shape and set it now — `ultra` when the session is orchestration-heavy (multi-agent build chains, `--auto` runs, bulk sweeps: the user reads your synthesis, not the raw reports), `full` for ordinary mixed work, `lite` when the user reads agent reports directly. **Announcing is not setting**: invoke the caveman skill with the chosen level (loads its compression rules), persist it so the plugin's tracker, statusline, and later sessions agree — `printf '<level>' > ~/.claude/.caveman-active` — and say so in one line. Don't treat the plugin's own session default as "already decided." Then add "report caveman-terse — fragments, zero filler; code, commands, paths, and errors verbatim" to subagent briefs; prefer `cavecrew-*` agents for scout-tier work when they appear in the available-agents list. Compression applies to prose reports only, never to artifacts, diffs, or error output.
- **codegraph** (code-index MCP): when the project has a `.codegraph/` index, scouts/verifier answer structure questions (usages, callers, impact, dependencies) through codegraph queries before any broad grep sweep — more precise evidence for fewer tokens. Never run the indexing yourself; whether to index is the user's call.

**Final gate before answering:** delegated work came back with evidence (commands + output, `path:line` citations); non-trivial work was verified, not assumed; the answer states what was done or decided, the verification result, and any remaining risk — briefly.
<!-- agent:orchestration:end -->
