# Pin candidate handoff: <title> (template)

Copy this file for each pin candidate handed to project-ink. The app moves its pin only through its RULES.md "Moving the pin"; this repo never edits the app or its `tcg-engines/` checkout.

## Candidate

- **Full SHA:** `<40-char sha>`
- **Fork branch:** `DrMxrcy/tcg-engines` `<branch>`. Parent: `<previous pin sha>`.
- **Items in it:** <roadmap ids and one line each>
- **Upstream:** <nothing sent | issue/PR numbers posted with the owner's recorded OK>

## Suites (hp, docker node:24, bun 1.4.5)

| Suite | Previous pin | Candidate |
|---|---|---|
| Cards | <pass> / <fail> | <pass> / <fail> |
| Engine | <pass> / <fail> | <pass> / <fail> |
| check-types (engine) | 0 | <n> |

- Card failures (by name): <list; any not on the baseline list blocks the handoff>
- Engine failures (by name): <list>

## Audit regression gate (CHORE-38, branch `ink/audit-suite`)

```bash
bash ~/ink-audit-suite/audit-suite/run.sh repro ~/ink-engine-audit
bash ~/ink-audit-suite/audit-suite/run.sh fuzz  ~/ink-engine-audit 2000 1200 4
```

- **Repro:** paste the `repro:` summary line. List the `FIXED <item>` lines; they should match the items in this candidate. Paste any `REGRESSION` lines; a regression blocks the handoff.
- **Fuzz:** paste the `fuzz:`, `ends:`, `issues:` and `same game as baseline` lines and the `GATE:` line. `GATE: FAIL` blocks the handoff. List the `changed seed` and `diverged seed` lines and give a one-line reason each.

## For the app

- APIs added or changed: <signatures, or "none">
- App workarounds this retires: <known-wrong.ts / corrections.ts entries, or "none">
- Caveats: <open bugs the app still has to work around>
