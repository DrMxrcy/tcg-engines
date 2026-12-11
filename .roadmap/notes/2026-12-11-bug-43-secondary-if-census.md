# BUG-43 census: triggered abilities with a condition (2026-12-11)

Source: executor census over `allCards` on upstream 6de59de1 (hp), checked by an independent verifier against printed text. 203 triggered abilities carry a condition (196 on `ability.condition`, 7 on `trigger.condition`).

Rule: CR 6.2.4 ("[Trigger Condition], if [Secondary Condition], [Effect]" checks the secondary condition only when the effect resolves; if false the ability resolves with no effect). Trigger-defining durations and filters ("During your turn", "while …", "named Anna") are checked when the event happens (CR 6.1.13.6).

## Fixed on fix/lorcana-secondary-if-condition-at-resolution (58 abilities)

Condition types now checked only at resolution: comparison, resource-count, no-damage, has-named-character, has-character-count, has-character-with-classification, has-another-character, has-item-count, has-location-count, has-location-in-play, has-card-under, put-card-under-self-this-turn, played-card-name (and and/or of these). Yzma - Transformed Kitten's condition moved from trigger.condition to the ability.

Anna - Heir to Arendelle, Robin Hood - Unrivaled Archer, Jiminy Cricket, Magic Broom - Dancing Duster, Hans - Noble Scoundrel, HeiHei (004, 009), Mrs. Potts, Yen Sid, Clarabelle (x2), Dopey, Pacha (x2), Pete - Steamboat Rival, Taffyta, Prince John's Mirror, Kakamora, Bolt, Elsa - Trusted Sister, Jasmine - Inspired Researcher, Razoul, Treasure Guardian, Anna (008-72, 008-157), Antonio's Jaguar, Bernard - Over-Prepared, Chaca, Gadget, Ariel - Ethereal Voice, Gaston, Judy Hopps - On the Case, Lady Tremaine, Robin Hood - Ephemeral Archer, The Twins, Webby, Bambi, Kristoff, Pete - Ghost of Christmas Future, Pleakley, Rapunzel - Ethereal Protector, Alma, Doc, Frozone, Incrediboy, Jessie, Mirage, Pedro, Sleepy, Julieta's Arepas, Super Suit, Randall Boggs, Woody & Buzz, Baymax - Lab Assistant, Merlin - Bauble Expert, Mr. Big, Dug, Mushu - Stealthy Dragon, Yzma - Transformed Kitten. (Ariel - Collector of Oddities, Jukebox and Spyglass Hat were already deferred.)

Bambi (011) and Pete - Ghost of Christmas Future have no printed "if" but a has-card-under guard on an effect that counts the cards under them: zero cards is a no-op either way.

Behaviour change for the app: a false secondary "if" now always enters the bag. It auto-drains when it is the only distinct entry for the acting player; otherwise the player (or bot) resolves a no-op entry (Pacha's second ability, Prince John's Mirror and Julieta's Arepas at turn changes, Yzma on the opponent's turn).

## Unchanged, correct (trigger-defining filters)

Elsa - Ice Surfer, Shenzi, Fergus, Carl, Moana, Thaddeus, the Floodborn Vine cards, Jafar - Striking Illusionist, Diablo, Mickey - Expedition Leader, Merida - Gifted Archer, Ratigan - Nefarious Criminal, Minnie Mouse - Wide-Eyed Diver, Owl Island, the "During your turn" cards, Pete - Born to Cheat, 4*Town, Tiana - Restaurant Owner.

## Still checked at trigger time: known-open (follow-up item)

Printed secondary "if" abilities on condition types also used as trigger filters (target-query, at-location, is-exerted/exerted, turn-metric, used-shift, trigger.condition). About 50 by the executor's census, about 100 by the verifier's wider read. Examples:

- target-query: Stitch - Carefree Surfer (the CR 6.2.4 example), Stitch - Carefree Snowboarder, Lucky, Dolores, Casa Madrigal, Maximus, Fix-It Felix, Flotilla, Skull Rock, Institute of Technology, Simba - Pride Protector, Mystical Tree, Honeymaren, Jock, Yzma - On Edge, Scar - Finally King, Hans - Brazen Manipulator, Coldstone, Scrooge, Meeko, The Frozen Vine, Elinor, Vixey, Pain, Priya, Elisa Maza, Goofy - Knows the Band
- at-location: Vanellope, Beast - Snowfield Troublemaker
- is-exerted / exerted (end of turn): Bernard - Brand-New Agent, Kenai, Ursula - Deal Maker, Hamish Hubert & Harris, Minnie - Urban Visionary, Mickey - Best in Town, John Smith - Snow Tracker, Mr. Smee
- turn-metric (end of turn): Golden Harp, Ratigan - Greedy Genius, Cinderella - Dream Come True, John Smith's Compass, Mother's Necklace, Kashekim, Milo, Rourke, Nick Wilde, Aurora
- trigger.condition: Queen's Sensor Core, Ink Amplifier

Suggested fix (follow-up): per card, move a printed secondary "if" from `ability.condition` into the effect as `{type: "conditional", condition, then}` (the BUG-33 pattern), which the bag already evaluates at resolution; leaves trigger filters untouched with no engine model change.
