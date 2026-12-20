# Rules research for engine handoff 3 (2026-12-19)

Read-only research. Nothing posted, no code changed. Labels: **official** (CR 2.3.0, Ravensburger release notes/FAQ on disneylorcana.com), **staff** (named Ravensburger staff on Discord), **community**. No staff (Discord) sources were reachable; every staff slot below is "none found". Card text is from LorcanaJSON (https://lorcanajson.org/files/current/en/allCards.json, formatVersion 2.4.1, generated 2026-11-08, MIT). CR = `.claude/skills/lorcana-research/references/comprehensive-rules-2.3.0.txt` (effective 2026-10-16).

Hyperia City release notes: https://disneylorcana.com/en/news/2026/10/disney-lorcana-tcg-set-release-notes-hyperia-city/ (HC notes below). The page text was read from raw HTML.

## 1. "Choose a" ruling; Touch the Sky; Elinor

**Finding: no official ruling names Touch the Sky or Elinor.** The HC notes, the CR 2.3.0 change list (2.3.0 and the 2026-04-30 Wilds Unknown list) and Lorcast card pages (no rulings listed) have nothing on either card. I could not find the "new 'choose a' ruling" the handoff cites; it is probably from the other client's community, so treat it as **community, unverified**. The CR and official notes do give the principle:

- official, CR 1.2.3: "If an effect tells a player to do something, the player does as much as possible even if some part of that effect can't be done."
- official, CR 1.7.7: "If no legal choices exist, then the effect resolves with no effect. If there are other effects to resolve that don't involve the choice, then the player does as much as they can in resolving all effects."
- official, CR 6.1.3 ("All choices for effects are made as the effect resolves"), 6.7.3 (legality of choices; 6.7.3.2 an illegal choice means requirements aren't met).
- official, CR 6.1.5.1: a sequence is cut only when it is a sequential effect, "[A] to [B]" or "[A]. If you do, [B]", and [A] can't be fully performed. Touch the Sky ("Move..., Then, draw...") and Elinor ("deal 1 damage to chosen opposing character, gain 1 lore, and draw a card") are neither form, so they are not sequential effects: the later parts still happen.
- official, CR 6.2.5 ("Both effects are linked ... each effect is independent of the other") is for separate sentences in a trigger. Elinor is one list, so it is covered by 1.2.3/1.7.7.
- official, HC notes, Ancestral Guitar Q&A: gaining Singer is moot for a character that already has it, "the effect still does as much as it can, so the +2 cost part applies".
- official, HC notes, Minnie Mouse - Urban Visionary Q&A: declining one "may" means only that part is skipped, "you'd do as much as you can for the rest".
- official, HC notes, Rapunzel - Outgoing Artist: "choose another" can't be satisfied when she is the only character. This shows a choice with no legal target simply doesn't happen. It says nothing about what follows.
- official, HC "Moving Characters": "choices made for moving are now inherent to the rule itself ... Choices are also made even if the move won't happen." So the location choice in Touch the Sky is still made even if the move fails (for example, no character of yours), and a chosen location exists.

**Verdicts (CR-derived, no card-specific ruling):**
- Elinor with no opposing characters: condition is met, the damage part has no legal choice and does nothing, **lore +1 and draw 1 still happen**. Strong, CR 1.2.3 + 1.7.7. Elinor cards: text "deal 1 damage to chosen opposing character, gain 1 lore, and draw a card" (set 12 #86).
- Touch the Sky, no location in play: CR 1.7.7 makes the move choice resolve with no effect, and "Then, draw cards equal to that location's lore" still resolves. With no location chosen, "that location" has no referent, so the draw amount is **0 (nothing drawn)**. This is my reading, **not an official ruling**; no source states the count. Flag as inconclusive-on-count.
- Touch the Sky, location in play but no character of yours can move there: per HC "Moving Characters" the location is still chosen, so the draw would equal that location's lore. This is an inference from that note; it was not confirmed for Touch the Sky.
- Touch the Sky, a character moves: draw = that location's lore (existing test).
- An engine `sequence` that aborts after a no-target first step is wrong for these two cards (the audit class: any non-sequential "A. Then, B." and "A, B, and C" list).
- Text of Touch the Sky (set 12 #199/#240): "Move a character of yours to a location for free. Then, draw cards equal to that location's ◊." Song, cost 2.

## 2. Powerline - World's Greatest Rock Star plays When You Need Help, Just Call for free with its condition false

Texts (LorcanaJSON): Powerline (set 9 #110): "MASH-UP Once during your turn, whenever this character sings a song, look at the top 4 cards of your deck. You may reveal a song card with cost 9 or less and play it for free. Put the rest on the bottom of your deck in any order." When You Need Help, Just Call (set 12 #32, song, cost 3): "If an opponent has more characters in play than you, you may play a character with cost 4 or less for free."

- official, CR 6.1.7: free play ignores costs. It does not skip text. The song is played normally (4.3.3.2: the action enters play and its effect resolves immediately, then it goes to the discard).
- official, CR 6.1.16.2/6.2.4 ("[Condition], [Effect]" conditional effects): the condition is checked as the effect resolves. If it is false, the effect doesn't apply, "resolves with no effect". The song is still played legally, no character is played, and the song is discarded. The song is a legal reveal-and-play target, since the condition is not a play restriction.
- official, HC notes, Clawhauser - Safety Officer Q&A: "You must have played another character that turn in order to play Clawhauser by any means". That is for a printed play restriction, "you can't play this unless...". It shows that restrictions on playing a card survive free plays, and it is the opposite case from a conditional effect inside an action.
- Verdict: **condition false means no character play; the player does not get to skip the check.** Strong (CR), no card-specific ruling. staff: none found. community: the other client's report that the condition was skipped is a bug on their side as well.

## 3. Hero Work

Text (set 12 #132): "Your characters get +1 ¤ this turn. Your Hero characters gain "Whenever this character challenges another character, each opponent loses 1 lore and you gain 1 lore" this turn."

- official, CR 6.4.2.2: applied static abilities generated by resolved effects "affect only cards in play at the time the effect resolved ... These kinds of effects normally apply an ability or modifier to the affected cards on resolution." Example: Kida - Protector of Atlantis, "all characters get -3 ¤ until the start of your next turn": a character played later is not affected.
- official, CR 6.4.2.1 (continuous static abilities from resolved effects affect later-played cards): its example is Restoring Atlantis, "Your characters can't be challenged until...", a rule-type restriction. Hero Work's +1 strength and its granted triggered ability are stat modifiers and ability grants, matching 6.4.2.2.
- Verdict: **characters played after Hero Work resolves do not get the +1 strength or the lore ability.** Medium-strong: the CR distinguishes by example and wording, not by an explicit list. No card-specific ruling found. community: none checked. The engine's `modify-stat` on `YOUR_CHARACTERS` should snapshot the in-play characters at resolution; the `grant-ability` with `selector: all` needs the same snapshot.
- Hero keyword check: "Hero characters" is evaluated at resolution as well.

## 4. Toulouse - Rough and Tumble expiry

Text (set 14 #182/#221): "UNBECOMING BEHAVIOR When you play this character, opponents can't play actions until the start of your next turn."

- official, CR 3.2.1.3 (Ready step): "Effects that end at 'the start of your turn' or at 'the start of your next turn' end." 6.1.13.3 ("Until"): applies as soon as generated, ends at the stated moment. The CR text of Ready step order: 3.2.1.1 ready cards, 3.2.1.2 "during your turn" effects start, 3.2.1.3 "until the start of your next turn" effects end, 3.2.1.4 start-of-turn triggers added to the bag.
- "Your" = the controller of Toulouse (1.4.3.1). Played on its controller's own turn (the normal case): opponents can't play actions during the whole opponent turn that follows, and the restriction ends in the Ready step of the controller's next turn. That means opponent actions are blocked for the opponent's next turn only.
- Played during an opponent's turn (via an effect): "your next turn" is the controller's next turn, which is the very next turn. The restriction lasts for the rest of that opponent turn and ends in the Ready step of the controller's next turn.
- Note: "opponents" are the opponents at resolution (6.4.2.1 continuous: the restriction is a player rule). A multiplayer leaver: HC Flippant Taunt Q&A and CR near line 1809 say effects keep their duration after the creator leaves the game (official).
- Verdict: ends in the Ready step (3.2.1.3) of the controller's next turn, never at the end of a turn and never on the controller's following turn. staff: none found.

## 5. Stone by Day

Text (LorcanaJSON): "STONE BY DAY If you have 3 or more cards in your hand, this character can't ready." Cards (18 prints): Broadway - Sturdy and Strong (set 10 #190; Bodyguard, 5 cost 4/6/2), Demona - Imperious Spellcaster (set 14 #56; 3 cost 4/3/1; "IMPETUS IMPROVISUS Choose and discard a card — Chosen Gargoyle character gains Rush and Evasive until the start of your next turn."), plus Demona - Betrayer of the Clan, Demona - Scourge of the Wyvern Clan, Bronx - Ferocious Beast, Goliath (x3 versions), Brooklyn (x2), Hudson, Lexington (x2), Elisa Maza - Transformed Gargoyle, Angela - Night Warrior.

- official, HC notes "Stone by Day Returns": "Whether you're planning to ready a Gargoyle character at the start of your turn or through an effect, this static ability can stop you in your tracks." (Quote from the page text.) It covers both the Ready step and ready effects.
- official, HC notes: with 3 cards in hand and a ready effect that costs/discards you down to 2 first: "When the effect resolves, you only have 2 cards in your hand, so Stone by Day doesn't apply." The count is checked when the ready would happen.
- official, CR 3.2.1.1: the Ready step readies "all their cards in play and in their inkwell", before the Draw step (3.2.3). So the Ready step hand count excludes the draw for the turn (derived from CR step order; no ruling states it).
- Bodyguard entering exerted (CR 8.3.2) is not a bug: Stone by Day only stops a ready. It does nothing on entry. The report that it "readied after entering exerted" means it readied in a later Ready step with fewer than 3 cards in hand, or through an effect when the condition was false. Test both: hand >= 3 at the Ready step stays exerted; hand <= 2 readies; ready effect with hand >= 3 does nothing; ready effect that first reduces hand below 3 readies.
- Verdict: the static ability blocks readying in the Ready step and from ready effects (checked at resolution). staff: none found.

## 6. Metamorphosis and Anna - Soothing Sister

Texts: Metamorphosis (set 12 #31, action, cost 3): "Shift a character from your discard for free." (No keyword filter in the printed text.) Anna - Soothing Sister (set 11 #50 / #227): "UNUSUAL TRANSFORMATION If a card left a player's discard this turn, this card gains Shift 0 ◊." (#50 prints "this card"; #227 prints "this character".) "WARM HEART Whenever this character quests, you may gain lore equal to the ◊ of a character card in your discard. If you do, put that card on the bottom of your deck."

- Anna has no printed Shift. She **gains Shift 0** only while a card has left a player's discard this turn (a conditional static ability, CR 6.1.16.2, "If [Condition], [Effect]").
- official, CR 6.1.12: abilities apply outside play only when the text says so ("Read the entire ability"). #50 says "this card gains Shift 0", which refers to the card wherever it is, so the grant plausibly works in the discard. #227 says "this character", which reads as in-play only. Printed versions disagree; no ruling reconciles them. **Flag as unresolved.**
- Metamorphosis itself: playing a song/action does not remove a card from the discard. Cards that leave the discard are the trigger. Metamorphosis can target any character in the discard that has Shift (or, for Anna, one that currently gains it).
- Verdict: Anna qualifies for Metamorphosis only when the grant applies, meaning a card left a player's discard this turn and the engine evaluates her "gains Shift 0" while she sits in the discard. The engine's `has-keyword Shift` filter must include granted Shift for cards in the discard. Whether the grant works there is a CR 6.1.12 reading, not a ruling. Metamorphosis's shift is "for free": CR 6.1.7 says a "for free" play can't use a Shift alternate cost, but Metamorphosis explicitly says "Shift ... for free", which is the effect's own instruction (derived; no ruling).
- official, CR 2.3.0 change list: 8.10.8 added the Shift variants (Duo, Combo, Temporary, Potato, Classification, Universal), not relevant here.

## 7. Leviathan, Shere Khan - Khan Industries CEO, Gazelle

**Leviathan** (set 12 #125/#233, "The Leviathan - Guardian of Atlantis", cost 10, 10/10, lore 3): "IT'S A MACHINE! When you play this character, if 2 or more cards were put into your discard this turn, you may banish any number of chosen opposing characters with total ¤ 10 or less." Note it is a **total** strength cap across all chosen characters, not a per-target cap. An 11-strength target can never be chosen (11 > 10); the engine should apply the cap to the running total. Also: "Leviathan's Lair - Dangerous Ground" (set 12 #136) is a location with a different ability.
- official, CR 6.1.3.1 requirement vs limiter: "total ¤ 10 or less" is a limiter on the selection. 6.7.3.3: a selection that violates the limiter is illegal.

**Shere Khan - Khan Industries CEO exists**: set 14 (Hyperia City) #195, cost 4, 4/2, lore 1: "NEW INCENTIVE When you play this character, chosen character can challenge ready characters this turn. CORNER THE MARKET Once during your turn, whenever one of your other characters banishes another character in a challenge, get 1 ink drop. (You may remove an ink drop to pay 1 ⬡.)" (LorcanaJSON, snapshot 2026-11-08.) The app pin missing it is likely a card-data gap in the engine; check the pin.
- Bodyguard: official CR 8.3.3: "If an opponent would choose one of your characters to challenge, they must choose this character or another character with Bodyguard if able." A **ready** Bodyguard can be challenged by a character that "can challenge ready characters" (the normal CR 4.6.4.2 requirement is an exerted target, which NEW INCENTIVE lifts). The limiter then forces a Bodyguard choice if able. So, per CR, a forced challenge onto a ready Bodyguard is **correct**, not a bug (Bodyguard "if able" counts a ready Bodyguard as able once ready targets are legal). No card-specific ruling found.
- Other Shere Khans (for the "is this the card?" question): Menacing Predator (set 2 #126, 9 #104), Infamous Tiger (7 #92), Fearsome Tiger (10 #88), Keen-Eyed Hunter (10 #108, empty text), Fierce and Furious (10 #128), Opportunistic Tycoon (14 #81), Ruthless Entrepreneur (14 #83/#231).

**Gazelle cards (LorcanaJSON, 5 characters named Gazelle or relevant):**
| Card | Set # | Cost | S/W/L | Text |
|---|---|---|---|---|
| Gazelle - Pop Star | 5 #11 | 3 | 2/3/2 | Singer 5 |
| Gazelle - Angel with Horns | 6 #88 | 2 | 1/2/1 | YOU CAN REALLY MOVE When you play this character, chosen character gains Evasive until the start of your next turn. |
| Gazelle - Ballad Singer | 10 #25 | 5 | 3/8/1 | Singer 7. CROWD FAVORITE When you play this character, you may put a song card from your discard on the top of your deck. |
| Gazelle - Pop Diva | 14 #4 | 2 | 3/3/1 | Singer 4 only (printed "Singer 4 (This character counts as cost 4 to sing songs.)") |
| Chief Bogo - Gazelle Fan (related) | 6 #11 | 4 | 4/4/1 | YOU LIKE GAZELLE TOO? While you have a character named Gazelle in play, this character gains Singer 6. |

Item 4 of the handoff: Pop Diva (14 #4) is correctly **only Singer 4**; the song-on-top-of-deck ability belongs to **Gazelle - Ballad Singer (10 #25, CROWD FAVORITE)**. The report is about that card, not Pop Diva. Check the engine file for Ballad Singer (Singer 7 and the optional put-on-top). Snapshot date is 2026-11-08, so a Gazelle card in a later set would be missing.

## Source summary
- official: CR 2.3.0 (1.2.3, 1.7.7, 3.2.1.x, 6.1.3, 6.1.5, 6.1.7, 6.1.12, 6.1.13, 6.1.16, 6.2.4/6.2.5, 6.4.2.x, 6.7.3, 8.3); HC release notes (Stone by Day, Moving Characters, Rapunzel, Ancestral Guitar, Minnie Mouse, Clawhauser, Flippant Taunt).
- staff: none found (official Discord not reachable through public pages).
- community: only the handoff's own "choose a" claim. Third-party summaries (duels.ink, lorcana.gg) gave nothing new.
