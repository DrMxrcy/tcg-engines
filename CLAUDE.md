# CLAUDE.md (ink/roadmap branch)

Guidance for the engine coder working in this clone. This branch, `ink/roadmap`, carries the roadmap, the agent definitions and this file; **nothing else**. Fix branches never come from here.

## What this is

A standalone roadmap home for **Lorcana engine work** on the fork `DrMxrcy/tcg-engines` (MIT; `origin`), a fork of the public export `TheCardGoat/tcg-engines` (upstream). The only consumer that matters is the app **illumineer.ink** at `/Users/jp/Desktop/Dev/project-ink`, which runs this engine from a pinned commit. Upstream force-rewrites its public export weekly (disjoint histories; replace, never merge). The fork's `main` equals upstream `6de59de1` (Public sync 2026-W41).

## Scope

- Lorcana rules fixes in `submodules/lorcana/packages/lorcana*` (`lorcana-engine`, `lorcana-cards`, `lorcana-types`).
- Upstream Lorcana issues and PRs (read-only tracking; posting needs the owner).
- Promo and special-set card support (priority; see the roadmap order).
- Pin moves for the app: preparing the SHA and the evidence only. The app moves its own pin.
- Out of scope: other games in `submodules/` (One Piece, Gundam, ...), the app, production.

## Rules

1. **One fix branch per bug, cut from upstream main** (`6de59de1` or newer), named `fix/lorcana-<slug>`. Upstream PRs stay clean: one rule, its test, nothing else. Today's fork pin `febf86cc6` is a **stack** (`6de59de1` + #236 + #237 + #238 fixes + Ambush + scry): fix branches already in it are stacked on it, so cut a clean branch (cherry-pick) before any upstream PR. The stack branch is for the app only.
2. **Only `ink/roadmap` carries roadmap files, `.claude/` and this file.** Never merge it into a fix branch or `main`. Never push `main`.
3. **Never post upstream** (issue, PR, comment, review) **without the owner's explicit OK**, recorded as `roadmap.py ruling <id> --by owner --approval`. Drafts live in `.roadmap/notes/`. The only automatic upstream trace allowed is a commit subject that names an issue (`#235`).
4. **No production.** No deploys, no app database writes. The app's local dev database may be read (read-only transaction) for evidence; never print credentials.
5. **Tests:** every fix adds a test that fails before and passes after. Run focused `bun test --cwd packages/lorcana/lorcana-cards <file>` and `bun run --cwd packages/lorcana/<pkg> check-types` (from `submodules/lorcana`); then the **card suite and the engine suite** and compare with the baseline: **29 card + 2 engine failures**, named in the app's RULES.md "Moving the pin" (#750 exception). A 30th card failure or a 3rd engine failure blocks the fix. Suites, installs and typecheck run on the remote test box (hp or fivem, never nj). Never run `pnpm install` in the app's `tcg-engines/` checkout; `bun install` never works in this monorepo (pnpm `catalog:` protocol).
6. **The app moves its pin only through its own RULES.md "Moving the pin"** and its merge queue (`--trunk roadmap/v0.28.0`). You hand over: the SHA, the fork PR or branch, the suite counts before and after, the card and engine failure lists. **Never edit the app's `tcg-engines/` checkout** (gitignored, at `.tcg-engines-pin`) and never touch the app repo or its worktrees (`/Users/jp/Desktop/Dev/project-ink-L960pin` holds a pin move in progress).
7. Follow upstream's per-card file style, `submodules/AGENTS.md`, `submodules/lorcana/AGENTS.md` and its skills (`lorcana-rules`, `lorcana-cards`, `lorcana-find-card`, `lorcana-test-generation`). Settle rules questions from the Comprehensive Rules and rulings first; do not decide rules "by intuition".
8. Keep Mac work light: no installs, suites or builds locally.
9. One roadmap item at a time (the block below). Roadmap order is priority: promo items first.

## Context links (read before working)

- App plan #960 (verify every supported card ability): `/Users/jp/Desktop/Dev/project-ink/.roadmap/plans/960-verify-every-supported-card-ability-through-the-game-engine-and-app.md`
- App RULES.md, "Moving the pin" and the recorded exceptions (#750, #248, #565, #960 steps 8/9): `/Users/jp/Desktop/Dev/project-ink/RULES.md`
- Handoff for the pending pin move: `/Users/jp/Desktop/Dev/project-ink/.roadmap/notes/2026-12-03-960-engine-pin-handoff.md` (also `.roadmap/notes/tcg-engines-upstream-findings.md` there, "#750 pin move")
- Engine ledger and baselines: `/Users/jp/Desktop/Dev/project-ink/.roadmap/engine-ability-ledger.json`, `.roadmap/engine-suite-baseline.json`
- Ability manifest: `/Users/jp/Desktop/Dev/project-ink/evals/ability-manifest/` (`COVERAGE.md`, `outcomes-*.json`)
- App-side workarounds this repo's fixes retire: `/Users/jp/Desktop/Dev/project-ink/src/lib/engine/cards/known-wrong.ts` (3 entries), `src/lib/engine/cards/overlay/corrections.ts` (4 entries)
- Promo context in the app: plan #1083, #1022, `scripts/discover-promos.ts`, `scripts/audit-promo-coverage.ts`
- Draft upstream issue: `.roadmap/notes/upstream-issue-draft-ambush.md` (copy of the untracked `UPSTREAM-ISSUE-DRAFT.md` kept on the fix branches); upstream triage: `.roadmap/notes/upstream-tracker-triage-2026-12-03.md`

## Roadmap CLI

`python3 /Users/jp/Desktop/Dev/tcg-engines-work/.claude/skills/roadmap/scripts/roadmap.py <cmd>` (copied from the app's skill, version 0.19.0; re-copy to upgrade). Run it from the repo root. Current version 0.1.0.

## Agents and skills copied from the app

Source: `/Users/jp/Desktop/Dev/project-ink/.claude/`.

| File | State |
|---|---|
| `.claude/agents/executor.md` | adapted: the app's "backend-contract / OTA-safety" bullet replaced by engine contracts (upstream file style, public exports, one rule per branch); test-run line replaced |
| `.claude/agents/security-executor.md` | adapted: scoped to a public MIT engine fork (supply chain, CI, no auth); contract bullet and test-run line replaced |
| `.claude/agents/verifier.md`, `scout.md`, `mech-executor.md`, `Explore.md` | copied as-is except the test-run line (`*:remote` scripts do not exist here) |
| `.claude/skills/roadmap/` | copied as-is (0.19.0), `__pycache__` excluded |
| `.claude/skills/agent/` | copied as-is (0.5.1) |
| `.claude/settings.json` | adapted: hooks use `$CLAUDE_PROJECT_DIR` instead of the app's absolute paths |
| Orchestration workflow below | copied from the app's CLAUDE.md, then adapted by the engine notes that follow it |

Not copied: app-only material (deploy and openship notes, the app's commands, RBAC and database rules).

## Orchestration workflow

You (the main session) are the **senior decision-maker** — your value is judgment, not labor. Keep your own context lean; delegate any work whose result can be checked from evidence to the **cheapest tier that can do it well**.

**You keep directly:** the real user intent and scope, architecture/approach choice, decomposition and task ordering, tradeoffs (speed vs quality vs risk vs scope), hidden-risk identification, resolving disagreement between agents, reviewing important outputs, deciding when work is good enough, and the final answer to the user.

**Delegation tiers** (project subagents in `.claude/agents/`; always use model **aliases**, never pinned model IDs):

- `executor` (opus) — implementation needing judgment: features, bug fixes, design-sensitive refactors. Executes a decided approach; escalates scope/architecture changes.
- `verifier` (sonnet) — fresh-context **adversarial** verification by a _different model than the author_, so review never shares the implementer's blind spots; of completed work or claimed findings. Returns CONFIRMED / REFUTED / PARTIAL with evidence; never fixes.
- `security-executor` (opus) — **all security-sensitive work** (auth, permissions, secrets, CSP/headers, crypto, vuln fixes, CVE triage). Pre-route it so a benign defensive-security task is never stalled by a main-loop refusal.
- `mech-executor` (haiku) — fully-specified mechanical work: pattern refactors, convention tests, docs, bulk edits. No judgment calls. If it stalls or misreads the spec twice, re-dispatch with a `sonnet` model override before reaching for `executor`.
- `scout` (haiku) — read-only evidence: "where/how is X", symbol usages, config values, file/log summaries, **spec-conformance review** (acceptance criteria → MET / NOT MET / UNVERIFIED with `path:line`), and **test runs** (returns the decisive result line verbatim). Reports facts, never direction.
- `Explore` (haiku) — project override of the built-in Explore agent (which otherwise inherits the expensive main model); broad read-only codebase exploration.
- For **high-stakes decisions**, dispatch two independent opus reasoning passes with slightly different framings and synthesize the best of both.

**Opus-reserve rule:** opus does only what needs judgment — writing non-trivial code, security work, high-risk second reviews, and high-stakes design passes. Routine quality review goes to a _different, cheaper_ model (`verifier` on sonnet): mixed-model review catches what same-model self-check rationalizes, at half the input cost. Everything whose output is a _fact_ (where is X, does the diff meet the acceptance list, did the tests pass, apply this fully-spec'd edit) goes to a haiku tier first. Haiku 5.5 costs ~40x less than opus per token on prompts under 100K tokens and ~8x less above that cliff — so keep haiku briefs lean: paths and criteria, not pasted files; let it run `git diff` / tests itself rather than receiving the output. Sonnet is an escalation override, not a default tier.

**Delegation specs are one-shot:** goal, the _why_, constraints, done-criteria, and relevant paths — no step-by-step scaffolding. Require progress claims to be backed by tool output, not narration. Never dispatch an unlabeled `general-purpose` agent for fleet work — it inherits the main session's frontier model and effort, which is the single most expensive mistake in this workflow.

**Set model AND effort explicitly at spawn — never rely on inheritance.** A subagent with no `model:` inherits the main session's model, and subagents also inherit the session's _effort level_; both mean an unlabeled agent silently runs at frontier price. Each fleet agent pins its own `model:` + `effort:` in frontmatter (the only reliable per-role effort control — the Agent tool has a runtime `model` override but no `effort` parameter). Precedence: runtime model param > agent frontmatter > session model.

**Orchestrator effort posture:** run the main session at low/medium effort by default; frontier models default to high, so turn it down deliberately. Reach for high effort only at multi-step judgment points — decomposition, architecture choice, risk calls, resolving agent disagreement — then drop back for routine delegation and synthesis. Keep the main context lean: delegate test runs and log reads to `scout` and cite its quoted result line as evidence instead of streaming the full output into your own context.

**Escalation ladder** (start at the cheapest tier that reliably does the job):

- scout/Explore → `mech-executor` when the task needs writing or synthesis, not just evidence.
- `mech-executor` (haiku) → same agent with a `sonnet` model override → `executor` when a design, tradeoff, or ambiguity call appears mid-task.
- `executor`/`verifier` → dual independent opus passes for security or irreversible-action decisions.
- Escalate on visible failure, lost plot, or when re-prompting overhead exceeds roughly 20% of the tokens the cheaper tier saves. A cheaper tier that finds less isn't cheaper — judge by cost per _completed_ task.

Agents defined or renamed mid-session only register in **new** sessions — if a named tier isn't in the available-agents list, dispatch `general-purpose` with the matching `model` override (`opus`/`sonnet`/`haiku`) and the same brief.

**Boundary test:** if a task is mostly searching, reading, editing, testing, or verifying → it belongs to another agent. Do the work directly only when delegating would cost more than the task itself, or when the task requires senior judgment (intent, design, tradeoffs, risk, disagreement, final approval).

**High-risk areas** — auth, billing, permissions, security, migrations, data loss, shared state, caching, concurrency, cross-module behavior, public API/backend contracts, user-visible workflows: you make the decision, `executor` / `security-executor` handle the hard technical parts, `verifier` adversarially confirms, cheaper agents gather the evidence.

**Build-loop shape (plan checklist steps):** per checklist step, `executor` implements and runs the tests itself → `scout` does the spec-conformance pass against the ✅ Acceptance list → `verifier` does one adversarial quality pass → parent (or `scout`) runs the real tests → `check` + commit. Skip the research spawn when the plan already names the files. Add a second pass only for high-risk steps — `verifier` with an `opus` model override, or a cross-provider reviewer (Codex/Gemini CLI) where installed, for maximum blind-spot diversity; cap fix→re-review loops at two before escalating to the parent. **Workers unavailable or prohibited** (Codex, Gemini CLI, Kimi, Copilot, restricted sessions — session rules win over this routing): the parent continues the authorized work as sole writer, runs the spec-compliance and code-quality reviews as two separate passes itself (permitted read-only reviewers where offered), records which passes were independent versus self-review with findings and evidence, never claims a review that did not happen, and stays in the host's native tools — never switch coders or load another coder's agent definitions to work around a missing worker.

**Non-code work routes the same way** (research, writing, docs, campaigns): `scout` classifies and gathers sources, `mech-executor` drafts at volume from your brief, and only the single highest-stakes artifact — the piece that sets the angle for everything else — gets an `executor`-tier rewrite. Cross-provider agents (Codex/Gemini CLIs), where installed, are an optional second-opinion lane for a stuck diagnosis or an independent design take — never the default execution route; routing stays Claude-first.

**Decompose by domain, not by lifecycle:** give subagents separate parts of the problem space (module, layer, question) rather than splitting one feature into planner → implementer → tester handoffs — phase handoffs lose context at every hop.

**Optional accelerators** — use only where installed; being installed _is_ the opt-in, never suggest installing mid-task:

- **caveman** (token-compression plugin — its skills/commands only, never the standalone npm tools): when its commands or `cavecrew-*` agents are present, **decide the level during session orientation, before any other work**: if the user hasn't set one explicitly, choose by session shape and set it now — `ultra` when the session is orchestration-heavy (multi-agent build chains, `--auto` runs, bulk sweeps: the user reads your synthesis, not the raw reports), `full` for ordinary mixed work, `lite` when the user reads agent reports directly. **Announcing is not setting**: invoke the caveman skill with the chosen level (loads its compression rules), persist it so the plugin's tracker, statusline, and later sessions agree — `printf '<level>' > ~/.claude/.caveman-active` — and say so in one line. Don't treat the plugin's own session default as "already decided." Then add "report caveman-terse — fragments, zero filler; code, commands, paths, and errors verbatim" to subagent briefs; prefer `cavecrew-*` agents for scout-tier work when they appear in the available-agents list. Compression applies to prose reports only, never to artifacts, diffs, or error output.
- **codegraph** (code-index MCP): when the project has a `.codegraph/` index, scouts/Explore/verifier answer structure questions (usages, callers, impact, dependencies) through codegraph queries before any broad grep sweep — more precise evidence for fewer tokens. Never run the indexing yourself; whether to index is the user's call.

**Final gate before answering:** delegated work came back with evidence (commands + output, `path:line` citations); non-trivial work was verified, not assumed; the answer states what was done or decided, the verification result, and any remaining risk — briefly.

<!-- agent:orchestration:end -->

<!-- roadmap:rules:start -->

### Engine adaptation of the workflow

- "Tests" here means the Lorcana card suite and engine suite under bun plus `check-types`, on the remote box; the app's gate, merge queue and `*:remote` scripts do not exist in this clone.
- **High-risk areas** in this repo: the shared resolver and planner (`composed-effect-resolver.ts`, `automation/planner.ts`, `scry-effect.ts`, `play-card.ts`), rules interpretation, the public exports the app imports, and anything sent upstream. You decide those; `executor` implements; `verifier` confirms.
- A fix is "done" only with before/after suite counts against the 29 + 2 baseline, not with a green single file.
- The `codegraph` and `caveman` accelerators apply only if installed and only if `.codegraph/` exists here (it does not today).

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
