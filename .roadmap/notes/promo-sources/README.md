# Promo source snapshots (2026-12-04)

Reference copies of three public promo lists, taken for FEAT-25 (promo printings with no engine file). Factual card lists only (set, number, name); each file is a snapshot and goes stale.

| File | Source | Rows | Notes |
|---|---|---|---|
| `dlpromos-2026-12-04.tsv` | https://dlpromos.ink/browse | 291 printings | Most complete. Sets C1, C2, C3, CC1, CC2, D23, DIS, P1-P5, PD1, RPH, and 7 "204" alternate printings. Columns `engine_file` / `base_in_engine` are this repo's comparison (engine at 6de59de1c). |
| `mushureport-2026-12-04.tsv` | https://wiki.mushureport.com/wiki/Promos_Card_List | 166 | Year 1-3, Challenge Y1/Y3, D23 Expo 2024, EPCOT, unnumbered. Gives the event each promo came from. Cloudflare blocks plain HTTP; taken through a browser. |
| (not saved) | duels.ink/cards promo filter, TCGplayer "Disney Lorcana Promo Cards" | - | Suggested alternates; dlpromos already covers every set they list. TCGplayer is a marketplace behind bot protection; duels.ink is a client-side app. |
| `lorcanaplayer-promos-2026-12-04.tsv` | https://lorcanaplayer.com/lorcana-card-list/ | partial | Promo sections only; tables show at most 30 rows each, so incomplete. Cross-check only. |

## Comparison with the engine (dlpromos)
- 291 promo printings; 181 have an engine promo file (matched by set prefix and collector number); **110 do not**.
- Of the 110, **106** are reprints of a card the engine already defines (rules resolve by Name - Version today; only the printing is missing).
- **4 are cards the engine does not have at all**: C3 28a/28b/29 Hades - Dark Usurper, D23 0 Oswald - Unpredictable Rabbit. New rules text: out of FEAT-25's scope; a separate feature if wanted.
- Numbering: the engine's c1-001..004 (Dragon Fire, Let It Go, Cinderella, Rapunzel) match dlpromos C1 1-4; dlpromos also lists C1 0 and 5 (Mickey Mouse - Brave Little Tailor), missing in the engine.
- Missing by set: C1 2, C2 11, C3 17, CC2 6, D23 1, DIS 22, P1 9, P2 9, P3 4, P4 4, P5 1, PD1 10, RPH 7, 204-alternates 7.
