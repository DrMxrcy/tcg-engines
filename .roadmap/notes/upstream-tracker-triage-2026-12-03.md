# Upstream tracker triage, 2026-12-03 (read-only)

Source: `gh issue list` and `gh pr list` on TheCardGoat/tcg-engines (open, plus recent history). Nothing was posted.

## Open issues (8)

| # | Title | Game | Roadmap |
|---|---|---|---|
| 238 | Lorcana engine: Dodge! asks for Ward and Evasive separately; damage moves offer the wrong side... | Lorcana | item 16 (fixed on fork, PR DrMxrcy/tcg-engines#1), tracked by item 15 |
| 235 | Automated scry planner reads the bottom of the deck | Lorcana | item 2 (fixed on fork, febf86cc6); follow-up item 19 |
| 225 | setBasePowerFrom does not schedule expiry for multi-turn durations | One Piece | out of scope |
| 224 | One Piece engine lacks a literal base-power assignment action | One Piece | out of scope |
| 223 | validateCardAbility provides no behavioral validation (One Piece harness) | One Piece | out of scope; same shape as the Lorcana promo test gap in item 28 |
| 219 | One Piece: OP15/OP16/OP17 definitions planned? | One Piece | out of scope |
| 218 | One Piece: first player adds 2 DON!! on their first turn | One Piece | out of scope |
| 217 | packages/engine: 1972 per-card test files under src/cards/ never executed | One Piece | out of scope |

No other open issue is labelled or titled Lorcana (no labels are in use).

## Open PRs (4) and the recent merged ones

| # | Title | State | Roadmap |
|---|---|---|---|
| 237 | feat(lorcana): match rule options for Pack Rush | open, ours | item 18, tracked by item 15 |
| 236 | fix(lorcana): Jafar - Lamp Thief puts one looked-at card on top and the other on the bottom | open, ours | item 17, tracked by item 15 |
| 234 | Public sync 2026-W43 (head 98974cc1, 1832 files) | open, unmerged | item 13 |
| 233 | Public sync 2026-W42 (head 792c3875, 998 files) | open, unmerged | item 13 |
| 239 | ai-runner greedy default bot | closed, unmerged | not Lorcana |

Merged since W41 (6de59de1, merged 2026-10-09): none. Upstream has merged nothing since the W41 sync; W42 and W43 syncs have sat open since 2026-10-12 and 2026-10-19.

## Method note

PR diffs for #233 and #234 exceed the GitHub diff API limit of 300 files, so item 13 reads them from a scratch clone.
