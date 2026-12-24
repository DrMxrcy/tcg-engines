---
id: 327
title: Lorcana: a cost you can no longer pay still pays out, and damage an opponent removes counts as yours (Finish Line, Syndrome's Remote, Bruno, Aurora)
type: bug
version: 0.8.4
status: done
created: 2026-12-24
foundIn: 271
---

# 🐛 Plan 327: Lorcana: a cost you can no longer pay still pays out, and damage an opponent removes counts as yours (Finish Line, Syndrome's Remote, Bruno, Aurora)
> Type: bug · Target: v1.0.0

## 🔍 Symptom & Reproduction
- **Observed:** Two Sugar Rush Speedway - Finish Line triggers in the bag: the second gives 3 lore and 3 cards without banishing the location. Bruno Madrigal and Aurora trigger when an opponent removes the damage. Found by the v0.8.4 release review.
- **Expected:** "Do A to do B" gives B only if A was done, and "whenever you remove damage" counts only what you remove.
- **Repro steps:** Two Finish Line triggers in the bag; two Robots banished at once with Syndrome's Remote; Yokai questing with no item in play; an opponent healing your character with Bruno in play.

## 🩺 Root Cause
- **Culprit:** Card data without `if-you-do` (Finish Line and its enchanted printing, Syndrome's Remote, Yokai) and without `sourceFilter` (both Bruno printings, the Coconut Madrigal Family).
- **Why:** Plans 271 and 272 missed these siblings. This time every card was scanned for both wordings. Aurora, also named in the report, was right all along; she only gained a test.

## ✅ Acceptance
- **Passes when:** the second trigger pays nothing, Yokai gives no discount without an item, and Bruno stays quiet when an opponent heals
  > accepted: 2026-12-24 Finish Line pays 3 lore once, Remote draws once, Yokai gives no discount, Bruno has an empty bag
- **Passes when:** the four card tests fail on the old data and pass on the fix
  > accepted: 2026-12-24 Old data: 4 card tests fail; fix: 30 pass, 0 fail
- **Fails if:** the normal single trigger stops paying out

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: Four regression tests fail on bdfd8a32b (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: 83e2a7130: seven card files gated (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: Found by an independent reviewer; the fix is self-reviewed. engine 1920 pass, 0 fail; cards 12232 pass, 0 fail; adapter 54 pass, 0 fail; types, lint and format clean (fivem, 7470e0dac) (2026-12-24)
