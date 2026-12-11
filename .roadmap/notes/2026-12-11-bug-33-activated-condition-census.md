# BUG-33 census: activated abilities with a condition (2026-12-11)

Source: verifier run over `getAllCards()` on upstream 6de59de1 + fix eb4a92fc2 (hp). 3374 cards, 329 activated abilities.

## Moved into the effect (13 cards, "{cost} — If …" printed text)

Each ability-level `condition` became `{type: "conditional", condition, then}`, so the ability can be activated with the condition false (costs paid, no effect; CR 4.4.3.4, 6.7.2.1). Listed in the commit eb4a92fc2 (Absorbing Bloom, Discarded Armor, Super Suit, Beast's Mirror, Peg, Yzma (+Enchanted), Chief, and the rest of the 13).

## Kept as activation restrictions (4)

| Card | Why it stays a restriction |
|---|---|
| Maui's Fish Hook (chG-2, the free variant) | restriction on when it can be used |
| Pride Lands - Jungle Oasis | "While …" static gate |
| Monstro shortcut | needs a granted ability |
| Heihei | `at-location`, no cost |

Aladdin - Barreling Through is a granted ability, not a card-level activated ability, so it is outside the census.

## App note

The default bot strategy has no "would do nothing" filter: with the condition false the bot may activate one of these for no effect (spending ink, or exerting Peg/Yzma/Chief). The same already happens for existing conditional-effect activated abilities (Pluto - Clever Cluefinder, Sleepy's Flute).
