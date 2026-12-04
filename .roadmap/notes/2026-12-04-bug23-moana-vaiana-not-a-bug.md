# BUG-23 closed as not a bug: P2-026 Moana and Vaiana are two official English printings

Date: 2026-12-04. Removed roadmap item BUG-23 ("two definitions of the P2-026 promo plus a dead legacy file").

## Evidence
Ravensburger's official English card data (upstream `lorcana-cards/data/inputs/ravensburger-input.json`) lists two distinct printings, both `26/P2 EN 7`:

| culture_invariant_id | name | image | flavor text |
|---|---|---|---|
| 1433 | Moana - Adventurer of Land and Sea | `images/en/promo2/26_c1dc33….jpg` | "Moana receives a call from the ancestors ..." |
| 1663 | Vaiana - Adventurer of Land and Sea | `images/en/promo2/26vaiana_3b8106….jpg` | "Vaiana receives a call from the ancestors ..." |

Both share `deck_building_id: "moana-vaiana"` with the set 7 base (156/204, id 1589). The Vaiana card is a real English printing (own art and flavor text), not a localized duplicate, so upstream's two engine files (`p2-026-moana-...-promo.ts` id sUn and `p2-026-vaiana-...-promo.ts` id HtH) are correct. HtH is also wired through the generated identity data (canonical-cards.json, cards.aux.kv.json, cards.legacy-short-id-aliases.json), so deleting it would break id resolution.

`007/characters/moanaAdventurerOfLandAndSea.ts` is a fully commented-out legacy file whose export is itself commented out (`characters.ts:168`); it is dead text like many upstream legacy blocks, not a second definition. Not worth a one-file upstream PR.

## For the app (read-only finding)
- `scripts/lib/lorcana-card-transform.ts` `dedupeCardsById` treats `7-26-P2` (Moana 1433 / Vaiana 1663) as one printing under two names and drops Vaiana (lowest id wins; `scripts/__tests__/ingest-cards.test.ts` "still collides the one true upstream duplicate"). Per Ravensburger's data they are two printings with different art, so the app loses the Vaiana printing. An app decision.

## Open rules question (parked as an idea)
- Does a card named "Vaiana" count as "Moana" for name effects ("named Moana") and the 4-copy deck limit? Ravensburger's shared deck_building_id suggests one card for deck building; the engine names them differently.
