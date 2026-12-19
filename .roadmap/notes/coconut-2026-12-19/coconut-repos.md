# Coconut repo research (evidence only; every item is a REPO ASSUMPTION, none official)
Fetched 2026-12-19 via gh api / curl. Raw copies: /private/tmp/claude-501/s/499472963678/scratchpad/raw/
Official rules text (as mirrored in pro-tools, src/lib/rules/content/formatCoconutRules/2026-06-26.js, https://github.com/tkwidmer/lorcana-pro-tools/blob/HEAD/src/lib/rules/content/formatCoconutRules/2026-06-26.js):
- 1.3 "[Format Coconut] uses the normal multiplayer Disney Lorcana rules with one important exception:\n\n• The first player to reach 25 lore or more wins the game."
Rules PDF linked by LorcanaJSON site: https://files.disneylorcana.com/FormatCoconut_Rules.pdf (not fetched).

## Q1 Once-per-game tracking
- LorcanaJSON: text only, no tracking. FormatCoconutCardDataGenerator.py classifies by regex: `re.match(r"(Once(\sper\sgame)?\sduring\syour|At\sthe\sstart\sof\syour\sfirst)\sturn,\s(for\seach[^,]+,\s)?you\smay", abilityText)` -> type "activated". https://github.com/LorcanaJSON/LorcanaJSON/blob/HEAD/OutputGeneration/FormatCoconutCardDataGenerator.py
  Current published text (https://lorcanajson.org/files/current/en/formatCoconutCards.json, v2.4.1, 2026-12-05): only Snow White (nr 9) still "Once per game during your turn, you may reveal your hand. ..." Mufasa (nr 7) and Robin Hood (nr 14) HAD "Once per game" and lost it in revisions (Mufasa now "Once during your turn, you may pay 5 ⬡ ..."). Others are "Once during your turn" (per-turn, not per-game).
- pro-tools: text only (src/lib/coconutCards.js:64) 'Once per game during your turn, you may reveal your hand. If you have a Snow White and 7 or more Seven Dwarfs ... this Coconut gains "Your characters get +2 ◇."' No enforcement (deck-builder only).
- LorcaHub: no game state; constants/coconut.ts holds only deck definitions. Nothing on once-per-game.
- deck_design: coconuts.json paraphrases ("Once per game on your turn, deal 1 damage to each opposing character." for Robin Hood; text_status "paraphrase"); hook is null for all but Tinker Bell. lorcana/coconut.py has only one implemented hook (after_damage for Tinker Bell, "never retriggers itself": source_kind="coconut"). No once-per-game state implemented. (Docstring: "The Coconut itself is not a card in the deck. It is a digital-only card that gives its player a static effect for the whole game".)
  https://github.com/funkmetalbass/lorcana-deck_design/blob/HEAD/lorcana/coconut.py
Note: Snow White text in LorcanaJSON/pro-tools is a "gains static" form: Coconut itself gains "Your characters get +2 ◊" (state change on the Coconut). Old text: "your characters get +2 ◊ for the rest of the game."

## Q2 Simultaneous 25 lore
- Official (via pro-tools mirror): "The first player to reach 25 lore or more wins the game." No tie text.
- deck_design lorcana/game/core.py (gain_lore): first-come wins, no simultaneity handling:
  `self.players[p].lore += n ... if self.players[p].lore >= self.lore_to_win + schema.extra_lore_needed(self, p) and self.winner is None: self.winner = p`
  test: dd test/test_coconut.py `check("25 lore wins", g.winner == 1)`. Repo assumption: whoever's gain_lore is processed first wins.
  https://github.com/funkmetalbass/lorcana-deck_design/blob/HEAD/lorcana/game/core.py
- LorcanaJSON, LorcaHub, pro-tools: nothing (LorcaHub only i18n 'played to 25 lore', 'Normal multiplayer Disney Lorcana rules, best with 3 or 4 players.').

## Q3 Two players choosing same Coconut
- No repo found that blocks or allows it explicitly. Not found in LorcaHub (CoconutValidator is per-deck; one coconutKey per deck), pro-tools (deck builder per user; docs/agents/coconut.md), LorcanaJSON (data only).
- deck_design: `Game(..., coconuts=...)` takes "one Coconut dict (see coconut.py) or None per seat" (core.py:34) — a list per seat, no uniqueness check seen in files read (cli/games.py, pod.py analysis not read: UNVERIFIED).
- Rules mirror says only "each deck built around a favorite character". Conclusion: no evidence either way.

## Q4 Nick Wilde Coconut
Current LorcanaJSON nr 8 (published v2.4.1): "(You can have up to 4 copies of Nick Wilde - Wily\nFox in your deck.) || You can have up to 4 copies of an item card\nnamed Pawpsicle in your deck. || Once during your turn, you may banish 4 of your\nitems. If you do, gain 4 lore."
- Fewer than 4: none of the repos models the activation (no engine). Text "you may banish 4 of your items" — repo assumption: exactly 4 (nothing says "up to"). Only LorcanaJSON/pro-tools quote it verbatim.
- deck_design paraphrase (coconuts.json): "You may run up to 4 Pawpsicle. Once per turn, banish 4 of your items to gain 4 lore." (text_status paraphrase: "paraphrased by gamertagmythras.com (Aug 22, 2026); verify against the app")
- Text revision history: NONE. Not in formatCoconutHistoricData_en.json (keys 4,7,9,10,13,14,17,22,23,29 only); not in LorcanaJSON changelog (https://lorcanajson.org/changelogCoconut_en.html). Pawpsicle copy-limit modelled in LorcaHub (coconut.ts: `extraFourCopyNames: ['Pawpsicle']`), pro-tools (`extraCopy: { name: 'Pawpsicle', maxCopies: 4 }`), deck_design (`"copy_limits": {"Nick Wilde - Wily Fox": 4, "Pawpsicle": 4}`).

## Q5 Sisu "opposing"
Current LorcanaJSON nr 16: "(You can have up to 4 copies of Sisu - Emboldened\nWarrior in your deck.) || All characters with more ¤ than each opposing\ncharacter can quest the turn they're played." (¤ = strength glyph; in corrections file ¤ is fixed to ⬡ only for nr 6.)
- No repo resolves "opposing relative to whom". Text only. Literal reading (repo assumption, mine, not from repos): "All characters" are not restricted to Coconut owner; "opposing character" is relative to the character in question, i.e. the characters controlled by other players than that character's controller. No repo implements it (deck_design has a test deck test_sisu_ruby_amethyst.txt only; coconuts.json: hook null, paraphrase: "Any character with more Strength than each opposing character can quest the turn it's played.").
- pro-tools: "All characters with more strength than each opposing character can quest the turn they're played."
- Note: "all characters" has no "your", so the text might apply to every player's characters (repo ambiguity unresolved).
- Revision history: none (not in historic data). Changelog 2026-09-18: only "Simplify quotemark in text of Sisu ... (nr 16)".

## Coconut text revision history (LorcanaJSON historicData; "usedUntil" = date old text last used; changelog date in brackets)
Source old: https://github.com/LorcanaJSON/LorcanaJSON/blob/HEAD/OutputGeneration/data/historicData/formatCoconutHistoricData_en.json ; new: https://lorcanajson.org/files/current/en/formatCoconutCards.json ; dates: https://lorcanajson.org/changelogCoconut_en.html
(All old texts include the first reminder ability "(You can have up to 4 copies of X in your deck.)" — omitted.)
1. Stitch - Rock Star (nr 4) usedUntil 2026-08-14 [changelog 2026-08-15]
 OLD: "Once during your turn, you may play a character with cost 2 or less from your hand for free. If you have a character named Stitch in play, you may play a character with cost 2 or less from your discard for free instead."
 NEW: "Once during your turn, you may play a character with cost 2 or less for free. If that character was named Lilo or Stitch, chosen character gets +1 ◊ this turn."
2. Mufasa - Ruler of Pride Rock (nr 7) usedUntil 2026-08-06 [2026-08-07]
 OLD: "Once per game during your turn, you may pay 5 ⬡ to put the top 3 cards of your deck into your inkwell facedown and exerted."
 NEW: "Once during your turn, you may pay 5 ⬡ to put the top 2 cards of your deck into your inkwell facedown and exerted."
3. Snow White - Merry as the Morning (nr 9) usedUntil 2026-09-25 [2026-09-25 "slightly rephrased for clarity"]
 OLD: "Once per game during your turn, you may reveal your hand. If you have a Snow White and 7 or more Seven Dwarfs character cards with different names among the cards in your hand, in your discard, and in play, your characters get +2 ◊ for the rest of the game."
 NEW: "Once per game during your turn, you may reveal your hand. If you have a Snow White and 7 or more Seven Dwarfs character cards with different names among the cards in your hand, in your discard, and in play, this [Coconut] gains "Your characters get +2 ◊.""
4. Donald Duck - Fred Honeywell (nr 10) usedUntil 2026-08-14 [2026-08-15]
 OLD: "You pay 1 ⬡ less to use Boost abilities."
 NEW: "You pay 1 ⬡ less to use Boost abilities and to play characters or locations with Boost."
5. John Silver - Greedy Treasure Seeker (nr 13) usedUntil 2026-11-28 [2026-12-05]
 OLD: "Each of your locations gains Resist +1 for each character there."
 NEW: "Once during your turn, whenever a character quests while at a location, you may discard your hand. If you do, draw cards equal to that character's ◊."
6. Robin Hood - Sneaky Sleuth (nr 14) usedUntil 2026-08-06 [2026-08-07]
 OLD: "Once per game during your turn, you may deal 1 damage to each opposing character."
 NEW: "At the start of your first turn, you may play an item card named Robin's Bow from your collection for free." + "Whenever you play a character named Robin Hood, deal 1 damage to chosen opposing character or location."
7. Pocahontas - Peacekeeper (nr 17) usedUntil 2026-11-28 [2026-12-05]
 OLD: "Once during your turn, you may choose a character. Until the start of your next turn, they get +1 ◊ and can't challenge and must quest if able."
 NEW: "At the end of your turn, if none of your characters challenged this turn and 1 or more quested this turn, chosen opposing character gains Adventurous until the start of your next turn and you gain 1 lore. (They can't challenge and must quest each turn if able.)"
8. The Madrigal Family - Every Generation (nr 22) usedUntil 2026-09-25 [2026-09-25 rephrased]
 OLD: "During your turn, whenever you remove 1 or more damage from one of your characters, you may ready them. They can't quest or challenge for the rest of this turn."
 NEW: "During your turn, whenever you remove 1 or more damage from one of your characters, you may ready them. If you do, they can't quest or challenge for the rest of this turn."
9. Aladdin & Genie - Mischievous Pals (nr 23) usedUntil 2026-11-28 [2026-12-05; subtitle gets quotemarks]
 OLD: "Whenever you draw a card during your turn, if it's the third card you drew this turn, gain 2 lore."
 NEW: "During your turn, whenever you draw a card, if it's the third card you drew this turn, gain 1 lore. If you have a character named Aladdin and a character named Genie in play, gain 2 lore instead."
10. Judy Hopps - Uncovering Clues (nr 29) usedUntil 2026-11-28 [2026-12-05; card added 2026-10-10]
 OLD: "Whenever one of your Detective characters quests, you may pay 2 ⬡ to put the top card of your deck into your inkwell facedown and exerted."
 NEW: "Whenever you play a Detective character, you may look at the top card of your deck. Put it on either the top or the bottom of your deck."
Other changelog events: initial release 2026-08-02; Maui - Half-Shark (nr 30) added 2026-11-08; 7 duo cards (19-25) added 2026-09-18; nrs 26-28 added 2026-10-10 (Pete - Bad Guy, The Black Cauldron, Merida - Wisp Conjurer).
Corrections file (OutputGeneration/data/outputDataCorrections/formatCoconutCorrections_en.json) holds OCR typo fixes only (nr 2,6,13,18,23,25), no rules changes.
pro-tools SKILL.md corroborates: "a past wave quietly rewrote five abilities (Mufasa's "top 3" became "top 2", Robin Hood's was replaced outright)" and warns "Reject a face stamped "FOR BETA TEST ONLY"... that's an older revision". Text transcribed OCR from card art (LorcanaJSON) / art (pro-tools) — unofficial.
Caveat: deck_design coconuts.json texts are STALE (paraphrases from Aug 2026), e.g. Mufasa "top 3", Robin Hood "deal 1 damage to each opposing character".

## Other deck-rule assumptions (context)
- LorcaHub CoconutValidator.ts: >=60 main-deck cards, <=3 inks incl. Coconut ink, 4 copies of associated card (+extra), 1 of others; bans ['Bend to My Will'] "(since 2026-11-03)". Source cited: https://disneylorcana.com/en/news/2026/08/format-coconut/ and .../2026/11/update-to-core-constructed-format-and-format-coconut/. (AGPL — read only.)
- deck_design coconuts.json _meta: lore_to_win 25, min_deck_size 60, max_inks 3, default_copy_limit 1, banned ["Bend to My Will"].
