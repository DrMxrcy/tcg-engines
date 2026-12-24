---
id: 265
title: Lorcana: checks that cannot fail or never run (i18n, custom events, frozen lockfile)
type: bug
version: 0.8.4
status: done
created: 2026-12-24
---

# 🐛 Plan 265: Lorcana: checks that cannot fail or never run (i18n, custom events, frozen lockfile)
> Type: bug · Target: v0.8.4

## 🔍 Symptom & Reproduction
- **Observed:** Found by the plan 249 review, .roadmap/notes/review-2026-12-22/v0.8.3-uncovered-parts.md. "Checks that do not check": exit code commented out, i18n:check failing on fr, de, it and pt-br {playerId}, a script for a missing file, unpinned pnpm dlx, unfrozen CI install, workspace overrides not applied.
- **Expected:** Each check can fail, runs with the tests or in CI, and passes today.
- **Repro steps:** `bun run i18n:check` failed for all six languages and nobody saw it; `check-custom-event-usage.ts` found a problem and still exited 0.

## 🩺 Root Cause
- **Culprit:** `src/i18n/check-custom-event-usage.ts` (exit commented out), `src/i18n/log-translation-contract.ts` (required a placeholder even where every language leaves it out), `package.json` (unpinned `pnpm dlx`, a script for a missing file), `ci-lorcana.yml` (`--no-frozen-lockfile`).
- **Why:** Nothing ran the checks, so they rotted. The workspace overrides were a false alarm: the lockfile does apply them.

## ✅ Acceptance
- **Passes when:** both checks run inside `bun test`, exit non-zero on a problem, and pass
  > accepted: 2026-12-24 i18n:check exits 0 and both checks run in bun test; pnpm 10.33.0 --frozen-lockfile accepts both workspaces
- **Passes when:** the translation contract test fails on the old check, and a planted custom event makes the other fail
  > accepted: 2026-12-24 Old contract: 2 of 3 i18n tests fail. Planted CUSTOM event: 1 fail
- **Fails if:** a frozen install is refused for lorcana or agnostic-simulator

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: i18n:check listed 12 problems; custom event check printed a file and exited 0 (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: bdfd8a32b: checks fixed and run by tests, CI installs frozen, dead script removed (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: Self-reviewed. engine 1920 pass, 0 fail; cards 12232 pass, 0 fail; adapter 54 pass, 0 fail; types, lint and format clean (fivem, 7470e0dac) (2026-12-24)
