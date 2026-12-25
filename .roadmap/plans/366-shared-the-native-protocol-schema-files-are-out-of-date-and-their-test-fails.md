---
id: 366
title: Shared: the native protocol schema files are out of date and their test fails
type: bug
version: 0.8.7
status: done
created: 2026-12-24
---

# 🐛 Plan 366: Shared: the native protocol schema files are out of date and their test fails
> Type: bug · Target: v0.8.7

## 🔍 Symptom & Reproduction
- **Observed:** Found while building plan 324, the same before and after it: agnostic-simulator/packages/protocol src/native.test.ts "accepts portable examples and keeps generated schemas current" fails, because fixtures/native/*.schema.json do not match the source. scripts/export-native-schema.ts writes them again; check first which side is right.
- **Expected:** The schemas in fixtures/native are what native.ts gives.
- **Repro steps:** vp test run in packages/protocol: 'keeps generated schemas current' fails.

## 🩺 Root Cause
- **Culprit:** packages/protocol/fixtures/native/server.schema.json.
- **Why:** The public sync 2026-W41 added animation fields (reveal, cinematic, scene, source card) to the message schema without running the export script. The code is right: README.native.md says the fixtures are generated.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-24 protocol: 118 pass, 0 fail after bun run scripts/export-native-schema.ts and the formatter
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 'keeps generated schemas current' fails before (117 pass, 1 fail), passes after
- **Fails if:** the example messages no longer match

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: 'keeps generated schemas current' fails before (117 pass, 1 fail), passes after (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: protocol: 118 pass, 0 fail after bun run scripts/export-native-schema.ts and the formatter (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: fivem: simulator-runtime 55 pass, simulator-ui 395, protocol 118, 0 fail, 0 type errors; review of 367 by an independent verifier, 366 and 368 self-review only (2026-12-24)
