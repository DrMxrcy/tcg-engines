---
id: 258
title: Shared code: review the packages Lorcana depends on and fix the proven bugs
type: chore
version: 0.8.3
status: done
created: 2026-12-24
---

# Plan 258: Shared code: review the packages Lorcana depends on and fix the proven bugs
> Type: chore · Target: v0.8.3

## 🎯 Target Scope & Boundaries
- **Core objective:** Fix the bugs an independent review proved in the shared packages Lorcana depends on.
- **Out of scope:** The other games' own code, and any change to how they behave.

## 🏗️ Architectural Blueprint
- **Files to create:** none
- **Files to modify:** in agnostic-simulator/packages: gateway-client/src/manager.ts, game-page-contract/src/replay-materializer.ts, simulator-runtime/src/replay-library.ts, shared/src/game-engine/move-logs.ts, shared/src/cards/catalog.ts; in lorcana/packages: the same two shared files, deck-list-resolver.ts, lorcana-server-adapter/src/adapter.ts
- **Schema/interface changes:** none
- **Downstream impact:** a replay whose patch names `__proto__` is refused; a player who can see a private list item now gets the whole list in its order

## ✅ Acceptance
- **Passes when:** each finding in the ruling below is fixed with a test that fails on the old code, or has a ruling that says why not
  > accepted: 2026-12-24 Every numbered finding has a test that fails on the old code (gateway 2, runtime 2, contract 1, shared logs and catalog in both packages, deck list, adapter), or the ruling of 2026-12-24 for (1) an hour or more and (7)
- **Passes when:** the test suites and type checks of every changed package pass on fivem
  > accepted: 2026-12-24 fivem: gateway-client 53, simulator-runtime 39, game-page-contract 103, agnostic shared 189, lorcana shared 108 tests, 0 fail; type check clean in the four agnostic packages. fivem, ink/app 3d2f35f09: engine 1907 pass 0 fail, cards 12093 pass 0 fail, adapter 54 pass 0 fail, types 0 errors, format and lint clean
- **Fails if:** a test of another game's package that passed before now fails

## 🚶 Step-by-Step Checklist
- [x] Step 1: Gateway client: no refresh loop on a fast clock, release a handle once -> target: gateway-client/src/manager.ts
  > evidence: manager.test.ts: the fast-clock and double-release tests fail on the old code; 53 pass 0 fail (d10b15705) (2026-12-24)
- [x] Step 2: Replays: no prototype writes, bounded unpacking, one corrupt save does not hide the rest -> target: replay-materializer.ts, replay-library.ts
  > evidence: replay tests: 3 fail on the old code; simulator-runtime 39 and game-page-contract 103 pass 0 fail (db5bc6baa, 89d3aa302) (2026-12-24)
- [x] Step 3: Logs and catalogs in both shared packages, and the two Lorcana look-ups by name -> target: move-logs.ts, catalog.ts, deck-list-resolver.ts, adapter.ts
  > evidence: move-logs, catalog, deck-list-resolver and adapter tests fail on the old code; 189, 108 and 12093 pass 0 fail (a9a116b68, 2d56f0105) (2026-12-24)

## ⚖️ Rulings

- **Ruling (2026-12-24, agent):** 2026-12-24, independent review of the shared packages at ink/app a9f70f0f2 (reproduced unless marked traced). None is on the app's live path. agn = submodules/agnostic-simulator/packages, lor = submodules/lorcana/packages. Fix here (Lorcana reaches the code, or Lorcana's own copy): (1) MEDIUM agn/gateway-client/src/manager.ts:189,:301,:413,:597 and agn/protocol/src/viewer-scope.ts:10: a device clock over 45 minutes fast makes the client refresh and reconnect without end, 60 minutes or more never connects. (3) agn/simulator-runtime/src/replay-library.ts:162,:202: one corrupt old replay makes listing replays fail every time. (5) lor/shared/src/game-engine/move-logs.ts:139-165,:273: an array mixing public and private items loses a public item. (6) lor/shared/src/game-engine/move-logs.ts:224: a malformed private field is shown to everyone. (7, traced) lorcana-server-adapter/src/adapter.ts:60 through agn/game-page-contract/src/deck-document.ts:680: no upper limit on deck quantities; do it with BUG-241. (9) agn/gateway-client/src/manager.ts:948: releasing a handle twice closes a socket still in use. (10) cards/catalog.ts in both shared packages: has("constructor") is true; the same mistake in lorcana-cards/src/utils/deck-list-resolver.ts:160 throws on the deck line "1 constructor". Decide at build time (no Lorcana caller found; the fix must not change other games): (2) MEDIUM agn/game-page-contract/src/replay-materializer.ts:62-89: a replay patch with a __proto__ path writes to every object; Cyberpunk imports user replay files. (4) agn/shared/src/game-engine/move-logs.ts:259: shallow merge drops public fields, already fixed in lor/shared. (8, traced) agn/simulator-runtime/src/replay-library.ts:412,:449: imported archives are unpacked before their real size is checked. Not read: bot-core logic, card-model, simulator-testing, tools/replay-cli, most of simulator-runtime, most protocol and game-page-contract schemas, card image modules. Shared tests were not reviewed for tests that cannot fail.
- **Ruling (2026-12-24, agent):** (1) A renewal now waits at least 60 seconds after the last one, so a fast device clock renews once a minute instead of looping. A clock an hour or more fast still sees every scope as expired: the client has no server time to compare with, so that needs a protocol change and is not done here. (7) Deck quantities are bounded already: fromDeckToCardInstances refuses more than 1,296 cards. (8) MAX_REPLAY_BYTES now also bounds what gzip and zip data expand to.
