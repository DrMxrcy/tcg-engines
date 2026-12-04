# BUG-8 handoff to the app: Leaning Tower of Cheese-a needs exactly four

Date: 2026-12-04. Engine fix branch `fix/lorcana-leaning-tower-exactly-four`, commit `6a1ba8de8`, cut from `6de59de1c`. Not pushed, not posted upstream.

- EXTRA CHEESY condition: copy count `gte 4` → `eq 4` (Set 14 ruling: "No. You must have exactly 4 copies").
- Two upstream tests asserted Ward with a fifth copy; they now assert no Ward at five, and Ward back after the fifth copy is banished.
- Suites on hp: cards 10537 pass / 36 fail, engine 1371 / 2 = baseline; 0 new failures. `git apply --check` onto the stack pin `febf86cc6` passes.
- For the app: delete the `set14-101` known-wrong entry once the pin includes this commit.
