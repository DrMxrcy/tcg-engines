# App ability audit on pin 78dab91a0: refused moves and engine bug candidates (2026-12-09)

Source (read-only): `/Users/jp/Desktop/Dev/project-ink/evals/ability-manifest/audit-state.json` (3,827 abilities: 2,114 verified, 1,574 unverified, 133 missing, 6 unsupported, 0 failing) and `fixtures/catalog.json` for printed text. Nothing in the app was changed.

## Candidate clusters (each is a roadmap item; none is confirmed until an engine test fails)

| Item | Cluster | Cards | Audit refusal |
|---|---|---|---|
| BUG-31 | modal after self-banish cost | Hidden Trap, MegaBot | `CHOOSE mode 0: no option the engine offered` |
| BUG-32 | song filter on a look | Héctor Rivera - Worldwide Sensation | `the look offers none of the cards set on top` |
| BUG-33 | activation gated on an effect's "If" | Absorbing Bloom, Super Suit, Airfoil, Discarded Armor, Enigmatic Inkcaster, Julieta's Arepas, The Thunderquack, Chief - Seasoned Tracker | `ABILITY 0: Not a legal move right now; its condition`; engine: `activate-ability.ts:939 ABILITY_CONDITION_NOT_MET` |
| BUG-34 | choose-and-discard on play | Calhoun - Battle-Tested, David Xanatos - Steel Clan Leader, Milo Thatch - Getting His Hands Dirty, Rapunzel - Tower Defender, Tod - Clever Fox, Scrooge McDuck - S.H.U.S.H. Agent, Infra-Pink Ultra Scan Specs | `CHOOSE p1.hand[1]: no option the engine offered matches the choice` |
| BUG-35 | return / play-for-free cost 2 or less | Woody - Helping a Friend, Woody - Jungle Guide, Lyle Tiberius Rourke - Crystallized Commander | `CHOOSE p1.discard[0] yes` / `CHOOSE p1.hand[0] yes`: no option |
| BUG-36 | deck-building statics | Microbots, The Glass Slipper, Christopher Robin - Hunny Sage | status `missing`: printed rules the engine has no model for |

## Judged harness-side, not engine (re-checked in CHORE-37)
- UNDERDOG and other "Not enough ink" plays (Angel, Christopher Robin - Joining the Fun, Judy Hopps, Liquidator, Splatter Phoenix, White Rabbit, Buzz's Arm, Helga, LeFou, Lilo, Ming Lee - Proud Parent, Mulan, Wind-Up Frog, John Silver, Pride Rock): the check's board does not meet the cost reduction's condition.
- CHALLENGE refused (Ming Lee - Giant Red Panda, Prince Phillip, Scar - Vicious Cheater): likely a drying or exerted-target board.
- Sing Together totals refused one below the song cost: correct behaviour.
- Mickey Mouse - True Friend (P3 1-10) "printed ability 1": the catalog row holds flavour text only; an app catalog artifact.

## Unverified reasons (1,574)
- 176: not set up by this slice
- 86: a conditional step has no check yet
- 59: no check for that effect yet
- 34: a undefined target is not aimed by this slice
- 32: a look with no single zone that takes a card is not read 
- 31: itself lore 1; its condition is not met on the bare board 
- 31: an activation cost the check does not pay 
- 31: a grant-ability step has no check yet
- 30: a target in discard is not aimed by this slice
- 26: p1 lore +0; its condition is not met on the bare board 
- 24: a target the check does not aim 
- 24: it...
- 19: a pay-cost step has no check yet
- 19: a shuffle-into-deck step has no check yet
- 18: no "may" prompt; its condition is not met on the bare board
- 18: a target the check does not build 
- 17: a move-to-location step has no check yet
- 17: a reveal-hand step has no check yet
- 16: a same-location-as-source filter is not built by this slice
- 16: Not enough ink 
- 15: a select-target step has no check yet
- 15: the control run did not resolve 
- 15: itself keywords []; its condition is not met on the bare board 
- 15: its filter 
- 14: p1 hand +0; its condition is not met on the bare board 

## Every refused move (45)
| Card | Ability | Printings | Reason |
|---|---|---|---|
| Absorbing Bloom | METAMORPHOSIS | 13-206 | the ability was used: refused: ABILITY 0 of p1.play[0]: Not a legal move right now; its condition... |
| Airfoil | I GOT TO BE GOING | 3-97 | the ability was used: refused: ABILITY 0 of p1.play[0]: Not a legal move right now; its condition... |
| Angel - Siren Singer | UNDERDOG | 11-10-D23, 11-25 | it is played with 1 ink: with the card refused: PLAY p1.hand[0]: Not enough ink (have 1, need 2);... |
| Buzz's Arm | MISSING PIECE | 12-98 | it is played with 0 ink: with the card refused: PLAY p1.hand[0]: Not enough ink (have 0, need 2);... |
| Calhoun - Battle-Tested | TACTICAL ADVANTAGE | 7-36 | played: refused: CHOOSE p1.hand[1]: no option the engine offered matches the choice |
| Chief - Seasoned Tracker | GOOD RIDDANCE | 11-179 | the ability was used: refused: ABILITY 0 of p1.play[0]: Not a legal move right now; its condition... |
| Christopher Robin - Joining the Fun | UNDERDOG | 11-55 | it is played with 1 ink: with the card refused: PLAY p1.hand[0]: Not enough ink (have 1, need 2);... |
| David Xanatos - Steel Clan Leader | MINOR INCONVENIENCE | 10-184 | played: refused: CHOOSE p1.hand[1]: no option the engine offered matches the choice |
| Discarded Armor | FOUND EQUIPMENT | 13-204 | the ability was used: refused: ABILITY 0 of p1.play[0]: Not a legal move right now; its condition... |
| Enigmatic Inkcaster | ITS OWN REWARD | 10-100 | the ability was used: refused: ABILITY 0 of p1.play[0]: Not a legal move right now; its condition... |
| Héctor Rivera - Worldwide Sensation | Big Hit | 14-106 | sang: the look offers none of the cards set on top for it, only an empty answer (refused: CHOOSE ... |
| Héctor Rivera - Worldwide Sensation | Big Hit | 14-232 | sang: the look offers none of the cards set on top for it, only an empty answer (refused: CHOOSE ... |
| Helga Sinclair - No Backup Needed | CRISIS MANAGEMENT | 12-73 | it is played with 2 ink: with the card refused: PLAY p1.hand[0]: Not enough ink (have 2, need 4);... |
| Hidden Trap | SNAP! | 11-170 | option 1: inconclusive, the ability was used: refused: CHOOSE mode 0: no option the engine offere... |
| I2I | Sing Together | 9-130 | two singers of total cost 9 sang it and total 8 was refused; the song readies characters itself, ... |
| I2I | Sing Together | 9-234 | two singers of total cost 9 sang it and total 8 was refused; the song readies characters itself, ... |
| Infra-Pink Ultra Scan Specs | DETECTING EVIDENCE | 11-201 | played: refused: CHOOSE p1.hand[1]: no option the engine offered matches the choice |
| John Silver - Vengeful Pirate | DRAWN TO A FIGHT | 7-109 | a card it names is played with 1 ink: with the card refused: PLAY p1.hand[0]: Not enough ink (hav... |
| Judy Hopps - Snowball Patrol | UNDERDOG | 11-194, 11-221 | it is played with 1 ink: with the card refused: PLAY p1.hand[0]: Not enough ink (have 1, need 2);... |
| Julieta's Arepas | THAT DID THE TRICK | 12-166 | the ability was used: refused: ABILITY 0 of p1.play[0]: Not a legal move right now; its condition... |
| LeFou - Opportunistic Flunky | I LEARNED FROM THE BEST | 4-181 | it is played with 0 ink: with the card refused: PLAY p1.hand[0]: Not enough ink (have 0, need 3);... |
| Lilo - Causing an Uproar | STOMPIN' TIME! | 8-137 | it is played with 0 ink: with the card refused: PLAY p1.hand[0]: Not enough ink (have 0, need 5);... |
| Lilo - Causing an Uproar | STOMPIN' TIME! | 8-217 | it is played with 0 ink: with the card refused: PLAY p1.hand[0]: Not enough ink (have 0, need 5);... |
| Liquidator - Iced Over | UNDERDOG | 11-111 | it is played with 1 ink: with the card refused: PLAY p1.hand[0]: Not enough ink (have 1, need 2);... |
| Lyle Tiberius Rourke - Crystallized Commander | Plan's Changed | 12-103, 12-214 | played: refused: CHOOSE p1.discard[0] yes: no option the engine offered matches the choice |
| MegaBot | DESTROY! | 6-98 | option 1: inconclusive, the ability was used: refused: CHOOSE mode 0: no option the engine offere... |
| Milo Thatch - Getting His Hands Dirty | SCHOLAR'S GAMBIT | 12-230 | played: refused: CHOOSE p1.hand[1]: no option the engine offered matches the choice |
| Milo Thatch - Getting His Hands Dirty | SCHOLAR'S GAMBIT | 12-82 | played: refused: CHOOSE p1.hand[1]: no option the engine offered matches the choice |
| Ming Lee - Giant Red Panda | Path of Destruction | 13-129 | challenged: refused: CHALLENGE p1.play[0] -> p2.play[0]: Not a legal move right now |
| Ming Lee - Proud Parent | FOLLOW THE MUSIC | 13-2 | it is played with 2 ink: with the card refused: PLAY p1.hand[0]: Not enough ink (have 2, need 3);... |
| Mulan - Ready for Battle | FIGHTING SPIRIT | 11-108 | it is played with 3 ink: with the card refused: PLAY p1.hand[0]: Not enough ink (have 3, need 4);... |
| Nothing We Won't Do | Sing Together | 8-147 | two singers of total cost 8 sang it and total 7 was refused; the song readies characters itself, ... |
| Pride Lands - Pride Rock | LION HOME | 3-207, 3-33 | a card it names is played with 2 ink: with the card refused: PLAY p1.hand[0]: Not enough ink (hav... |
| Prince Phillip - Swordsman of the Realm | PRESSING THE ADVANTAGE | 5-83 | challenged: refused: CHALLENGE p1.play[0] -> p2.play[0]: Not a legal move right now |
| Rapunzel - Tower Defender | THE FATE'S DESIGN | 13-80 | played: refused: CHOOSE p1.hand[1]: no option the engine offered matches the choice |
| Scar - Vicious Cheater | DADDY ISN'T HERE TO SAVE YOU | 2-125 | banished a character in a challenge: refused: CHALLENGE p1.play[0] -> p2.play[0]: Not a legal mov... |
| Scrooge McDuck - S.H.U.S.H. Agent | BACKUP PLAN | 10-36-P3, 10-89 | played: refused: CHOOSE p1.hand[1]: no option the engine offered matches the choice |
| Splatter Phoenix - Rejected Artist | UNDERDOG | 11-153 | it is played with 1 ink: with the card refused: PLAY p1.hand[0]: Not enough ink (have 1, need 2);... |
| Super Suit | SUIT UP | 12-66 | the ability was used: refused: ABILITY 0 of p1.play[0]: Not a legal move right now; its condition... |
| The Thunderquack | LAY OF THE LAND | 11-202 | the ability was used: refused: ABILITY 0 of p1.play[0]: Not a legal move right now; its condition... |
| Tod - Clever Fox | PROBLEM SOLVING | 13-81 | played: refused: CHOOSE p1.hand[1]: no option the engine offered matches the choice |
| White Rabbit - Late Again | UNDERDOG | 11-29-P3, 11-89 | it is played with 1 ink: with the card refused: PLAY p1.hand[0]: Not enough ink (have 1, need 2);... |
| Wind-Up Frog - Sid's Toy | Added Traction | 12-112 | it is played with 0 ink: with the card refused: PLAY p1.hand[0]: Not enough ink (have 0, need 2);... |
| Woody - Helping a Friend | HANG ON! | 13-1, 13-60-P3 | played: refused: CHOOSE p1.discard[0] yes: no option the engine offered matches the choice |
| Woody - Jungle Guide | LET'S GET MOVIN' | 12-15, 12-53-P3, 12-54-P3 | quested: refused: CHOOSE p1.hand[0] yes: no option the engine offered matches the choice |
