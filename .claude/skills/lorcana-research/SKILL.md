---
name: lorcana-research
description: Settle a Lorcana rules question or check printed card text before an engine fix. Use when a plan needs a ruling (keyword interactions, timing, "counts as", durations), when card data in lorcana-cards may disagree with the printed card, or when checking errata over time. Points to the current Comprehensive Rules copy kept here, the official release notes, and card-data sources.
---

# Lorcana research

The upstream `lorcana-rules` skill (`submodules/lorcana/.agents/skills/lorcana-rules`) carries an **older** Comprehensive Rules copy. It lacks rules added since, for example 8.11.2 and 8.11.3 (Singer plus "+N cost to sing"). Check the copy here first.

## Rules questions

1. Search `references/comprehensive-rules-2.3.0.txt` (CR 2.3.0, effective 2026-10-16, text extracted from the official PDF at `files.disneylorcana.com/CRUpdate_EN_Oct-2026.pdf`; note the file name breaks the `Comprehensive-Rules_<v>-EN.pdf` pattern): `rg -n -i -C6 "<term>" .claude/skills/lorcana-research/references/comprehensive-rules-2.3.0.txt`.
2. Check for a newer CR before relying on it. The official PDFs live on `files.disneylorcana.com` (for example `Comprehensive-Rules_2.2.0-EN.pdf`). A web search for "Disney Lorcana Comprehensive Rules" shows the latest version number. If a newer one exists, download it to the scratchpad, run `pdftotext -layout`, and replace the file here (keep the version in the file name).
3. Set release notes carry the card-specific Q&A rulings and list CR changes: `files.disneylorcana.com/<Set-Name>_SetReleaseNotes_EN.pdf` (for example `Wilds-Unknown_SetReleaseNotes_EN.pdf`, `Winterspell_SetReleaseNotes_EN.pdf`, `Fabled_SetReleaseNotes_EN.pdf`). Older ones are in the upstream skill's `references/`.
4. Record the answer on the plan with `roadmap.py ruling <id> --text "..."`, quoting the rule number and text, the CR version and the URL. Never decide a rule by intuition (CLAUDE.md rule 7).

## Card text and data

- Engine data: `submodules/lorcana/packages/lorcana/lorcana-cards/src/cards/<set>/<type>/<nnn>-<slug>.ts` and `src/data/*.json`.
- Lorcast API (live): `https://api.lorcast.com/v0/cards/search?q=<query>` and `/v0/sets/<code>/cards`. Fields: `text`, `cost`, `keywords`, `classifications`, `move_cost`, `strength`, `willpower`, `lore`, `set.code`, `collector_number`, `rarity` (promos included, e.g. set "DIS" EPCOT Festival of the Arts).
- Dated snapshots: `github.com/bertcafecito/disney-lorcana-datahub` (MIT), `data/raw/lorcast/<YYYY-MM-01>/sets/set_<id>.json` monthly since 2025-05, with `sets.json` mapping set ids to codes. Use it to see when a card's text changed (errata) by comparing two dates. Fetch one file at a time with `gh api repos/bertcafecito/disney-lorcana-datahub/contents/<path> -H "Accept: application/vnd.github.raw"`; do not clone (the repo is about 120 MB).
- Neither source has rulings. Card data is evidence of printed text only.

## Rules of use

- Downloads go to the scratchpad, never into the repo, except the extracted CR text kept here.
- Outside requests carry no user or project details.
