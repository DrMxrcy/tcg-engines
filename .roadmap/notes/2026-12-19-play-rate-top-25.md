# Ability coverage by play rate: top 25 (app handoff 2 follow-up, ask 3)

Source: /Users/jp/Desktop/Dev/handoff-2026-12-12-v115/ai-audit-2026-12-19/engine-handoff-2-followup.md (2026-12-19). Data: 1,121 Core tournament lists dated 2026-11-17 to 2026-12-17 (raw rows), crossed with the app's ability manifest (evals/ability-manifest/audit-state.json, revision 2026-11-25, pin 0036b8df8).

Coverage: 43.2% of card copies have every ability verified; 51.8% hold at least one unverified ability; 4.9% match no manifest entry. Top reasons a check gave no verdict:
- the check does not build the board, target or trigger (734);
- no check exists for this effect yet (346);
- the condition is not met on a bare board (198).

Most of the gap is in the app's harness, not engine bugs. Our card tests build the board, target and trigger, so each one is also the fixture the app's check lacks.

Format: card (set-number), share of lists, abilities without a verified verdict.

1. Strength of a Raging Fire (2-201), 24%, action:deal-damage
2. Tod - Clever Fox (13-81), 19%, PROBLEM SOLVING
3. Max Goof - Rebellious Teen (9-75), 16%, PERSONAL SOUNDTRACK
4. Mowgli - Man Cub (10-19), 16%, HAVE A BETTER LOOK
5. Mickey Mouse - Best in Town (14-23), 15%, Adventurous (see #114, must-quest)
6. Cheshire Cat - Inexplicable (10-60), 15%, IT'S LOADS OF FUN
7. Merlin's Shop and Smithy - Magical Market (14-68), 15%, Open for Business
8. Flash - Efficient Clerk (14-171), 15%, Take... Your... Time
9. Akood et Emuti (11-29), 14%, action:sequence
10. Toulouse - Rough and Tumble (14-182), 14%, UNBECOMING BEHAVIOR
11. Meilin Lee - Losing Control (13-16), 13%, RED PANDA POWER
12. Hades - Looking for a Deal (10-56), 13%, WHAT D'YA SAY?
13. Rafiki - Mystical Fighter (3-54), 12%, ANCIENT SKILLS
14. Demona - Scourge of the Wyvern Clan (10-55), 12%, AD SAXUM COMMUTATE
15. Nick Wilde - Toy Drive Officer (14-14), 12%, Community Outreach
16. Dale - Ready for His Shot (12-22), 12%, SPIKE SUIT
17. Angela - Night Warrior (11-187), 12%, ETERNAL NIGHT; SHADOW POWER
18. Ursula - Deceiver (3-90), 11%, YOU'LL NEVER EVEN MISS IT
19. Mike Wazowski - Heroic Climber (13-18), 11%, FIND A FRIEND
20. Elisa Maza - Hardworking Detective (14-16), 11%, FOLLOW THE TRAIL
21. Max Goof - Karaoke Star (14-89), 11%, BRAND-NEW PLAYLIST; SWEET REMIX
22. Retro Evolution Device (11-100), 10%, TURN INTO DINOSAUR
23. Nani - Stage Manager (11-20), 10%, THAT'S YOUR CUE
24. Angel - Siren Singer (11-25), 10%, UNDERDOG
25. Milo Thatch - Getting His Hands Dirty (12-82), 10%, PRACTICAL KNOWLEDGE; SCHOLAR'S GAMBIT

Overlap: Mickey Mouse - Best in Town's Adventurous is the must-quest behavior in #114; set 14 cards may overlap the Hyperia City rulings in #113. Reuse those tests rather than duplicating them.
