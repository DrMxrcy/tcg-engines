---
id: 365
title: Lorcana: the unused command checks in security.ts do not do what they say
type: bug
version: 0.8.7
status: done
created: 2026-12-24
---

# 🐛 Plan 365: Lorcana: the unused command checks in security.ts do not do what they say
> Type: bug · Target: v0.8.7

## 🔍 Symptom & Reproduction
- **Observed:** Plan 325, review finding 26, reproduced: allowedMoveNames is never checked, a "__proto__" key sets the prototype of the cleaned copy, and the rate limiter keeps every player it has seen (5,000 of 5,000). Nothing uses these classes; decide whether to remove or repair them.
- **Expected:** No security check in the engine that looks like it protects and does not.
- **Repro steps:** SecurityManager with allowedMoveNames accepts any move; nothing in the engine, simulator or app creates one.

## 🩺 Root Cause
- **Culprit:** core/runtime/security.ts.
- **Why:** Written for a server that never used it, so its faults were never seen. Removed rather than repaired: the server has its own check (clientForbidden) and the app its own limits.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-24 security.ts, its exports and its two doc entries removed; grep over the Lorcana and simulator packages and the app finds no user
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 no test possible for removed code: type checks of engine, cards and server-adapter 0 errors and all suites pass without it
- **Fails if:** a package or the app imports one of the removed names

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: no test possible for removed code: type checks of engine, cards and server-adapter 0 errors and all suites pass without it (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: security.ts, its exports and its two doc entries removed; grep over the Lorcana and simulator packages and the app finds no user (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: fivem, e24512b44: engine 2084 pass, cards 12308, server-adapter 60, interaction 61, types 78, simulator 1623 (one process per file), 0 fail; types 0 errors on every commit; fuzz 180 games all with a winner, 0 issues, 0 refused moves; independent review by a verifier (sonnet), plus self-review (2026-12-24)

## ⚖️ Rulings

- **Ruling (2026-12-24, agent):** Removed instead of repaired: nothing in the engine, the simulator or the app used these checks, and unused checks that do not work give false safety.
- **Ruling (2026-12-25, owner):** The owner approves the rulings above (2026-12-25). They are choices of the engine, not card rules, so there is no official answer to compare them with.
