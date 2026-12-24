---
id: 258
title: Shared code: review the packages Lorcana depends on and fix the proven bugs
type: chore
version: 0.8.3
status: planned
created: 2026-12-24
---

# Plan 258: Shared code: review the packages Lorcana depends on and fix the proven bugs
> Type: chore · Target: v0.8.3

## 🎯 Target Scope & Boundaries
- **Core objective:**
- **Out of scope:**

## 🏗️ Architectural Blueprint
- **Files to create:**
- **Files to modify:**
- **Schema/interface changes:**
- **Downstream impact:**

## ✅ Acceptance
- **Passes when:** <observable behavior a reviewer can verify without reading the diff>
- **Passes when:** <test/command that must be green>
- **Fails if:** <regression or out-of-scope change that blocks sign-off>

## 🚶 Step-by-Step Checklist
- [ ] Step 1:  -> target:
- [ ] Step 2:  -> target:

## ⚖️ Rulings

- **Ruling (2026-12-24, agent):** 2026-12-24, independent review of the shared packages at ink/app a9f70f0f2 (reproduced unless marked traced). None is on the app's live path. agn = submodules/agnostic-simulator/packages, lor = submodules/lorcana/packages. Fix here (Lorcana reaches the code, or Lorcana's own copy): (1) MEDIUM agn/gateway-client/src/manager.ts:189,:301,:413,:597 and agn/protocol/src/viewer-scope.ts:10: a device clock over 45 minutes fast makes the client refresh and reconnect without end, 60 minutes or more never connects. (3) agn/simulator-runtime/src/replay-library.ts:162,:202: one corrupt old replay makes listing replays fail every time. (5) lor/shared/src/game-engine/move-logs.ts:139-165,:273: an array mixing public and private items loses a public item. (6) lor/shared/src/game-engine/move-logs.ts:224: a malformed private field is shown to everyone. (7, traced) lorcana-server-adapter/src/adapter.ts:60 through agn/game-page-contract/src/deck-document.ts:680: no upper limit on deck quantities; do it with BUG-241. (9) agn/gateway-client/src/manager.ts:948: releasing a handle twice closes a socket still in use. (10) cards/catalog.ts in both shared packages: has("constructor") is true; the same mistake in lorcana-cards/src/utils/deck-list-resolver.ts:160 throws on the deck line "1 constructor". Decide at build time (no Lorcana caller found; the fix must not change other games): (2) MEDIUM agn/game-page-contract/src/replay-materializer.ts:62-89: a replay patch with a __proto__ path writes to every object; Cyberpunk imports user replay files. (4) agn/shared/src/game-engine/move-logs.ts:259: shallow merge drops public fields, already fixed in lor/shared. (8, traced) agn/simulator-runtime/src/replay-library.ts:412,:449: imported archives are unpacked before their real size is checked. Not read: bot-core logic, card-model, simulator-testing, tools/replay-cli, most of simulator-runtime, most protocol and game-page-contract schemas, card image modules. Shared tests were not reviewed for tests that cannot fail.
