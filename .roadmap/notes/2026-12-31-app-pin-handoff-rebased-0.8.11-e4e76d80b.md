# Pin handoff for the app: engine v0.8.11 on the new history, e4e76d80b

Date: 2026-12-31. From the engine roadmap to illumineer.ink (plan 412). No app file was changed.

**Not yet: the owner decided on 2026-12-31 that the app moves its pin after engine v0.8.12 or v0.9.0.** That release gets its own handoff note; this one is the record of the rebase. If the app must move earlier, pin this commit and not 383f05f83. Upstream reset its public history on 2026-12-31 (`6470c6fc2`) to remove player report data, and asked forks to delete or rebase the older history.

- **Commit:** `e4e76d80bb805d3b72eb64f481cb775f31ef7b9b`, branch `ink/app-reset` on the fork `DrMxrcy/tcg-engines`.
- **Replaces:** `383f05f83` (v0.8.11, never pushed). The app's pin today, `d908535f0`, is in the old history.
- **After the move:** tell the engine roadmap. The old branches on the fork, which still hold the report data, are deleted only then. Until then the old pin keeps working.

## What changes in behaviour

The same as v0.8.11. Read `2026-12-31-app-pin-handoff-0.8.10-to-0.8.11-383f05f83.md` for the changes and for what to check in the app. The engine source differs from 383f05f83 only in comments, type annotations and imports.

## What is gone

- 29 files with player reports, among them simulator fixtures (`triage-2026-05-*`, bugs 14, 65 and 66, `cinderella-unintentional-icon`), with their routes, registry entries, 5 route tests and one e2e file. Check whether the app names one of them.

## Results (fivem, on e4e76d80b, failures in brackets)

- Engine 2132 (0), cards 12494 (0), server adapter 60 (0), interaction 61 (0), types 79 (0): the same as v0.8.11.
- Simulator 1618 (0) in 386 files; v0.8.11 has 1623, the 5 fewer are the route tests above.
- Type checks of the types, engine and cards packages: 0 errors. 383f05f83 had 2 in card tests; its handoff said 0.
- Bot games: 100 with 2 players and 40 with 4 (Pod) give the same end, winner, turns and actions as 383f05f83, with no issues.
- Audit repro tests: 232 pass, 8 fail, the same 8 as on 383f05f83.
- Random games with real cards: 600 without a fault, on the commit before the last one, which changes only tests.
- The app's own suites were not run on this commit.
