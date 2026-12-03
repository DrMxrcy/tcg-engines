# Ambush! deals the chosen character's own strength instead of the exerted character's

## Card

Ambush! (set 6, 198, action): "{E} one of your characters to deal damage equal to their {S} to chosen character."

## What happens

The damage step reads its amount as `strength-of { ref: "previous-target" }`. In `resolveEffectExecutionContext` (`submodules/lorcana/packages/lorcana/lorcana-engine/src/runtime-moves/resolution/action-effects/composed-effect-resolver.ts`, around line 1515 at 6de59de1), dynamic fields resolve against the step's own selection whenever it has one:

```ts
const dynamicTargets =
  selectedTargets.length > 0
    ? selectedTargets
    : isTargetReferenceDescriptor(effectTarget) && contextTargets.length > 0
      ? contextTargets
      : ...
```

The deal-damage step chooses its own target (the character to damage), so `selectedTargets` is that character and `previous-target` resolves to it. The exerted character is in `contextTargets` but never used. The damage dealt is the damaged character's own {S}.

The existing card test passes by accident: Goofy - Musketeer and Ariel - On Human Legs both have 3 {S}.

Same behaviour with the targets given up front and with both choices answered at prompts. Checked on 6de59de1 and on the W43 snapshot (98974cc1, PR #234).

## Steps

1. Player one has Ambush! in hand with 3 ink, and Goofy - Musketeer (3 {S}) and Stitch - Carefree Surfer (4 {S}) ready in play.
2. Player two has Maurice - World-Famous Inventor (2 {S}, 7 {W}) in play with 1 damage.
3. Play Ambush!, exert Stitch, choose Maurice.

Expected: Stitch exerted, Maurice has 1 + 4 = 5 damage.
Observed: Stitch exerted, Maurice has 1 + 2 = 3 damage (Maurice's own {S}).

When prompted (play without targets, answer Goofy, then Maurice): expected 4 damage, observed 3.

## Test

Two cases added to `submodules/lorcana/packages/lorcana/lorcana-cards/src/cards/006/actions/198-ambush.test.ts`:

```ts
it("deals the exerted character's strength, not the chosen character's, with targets given up front", () => {
  const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
    { hand: [ambush], inkwell: ambush.cost, play: [goofyMusketeer, stitchCarefreeSurfer] },
    { play: [mauriceWorldfamousInventor] },
  );
  testEngine.asServer().manualSetDamage(mauriceWorldfamousInventor, 1);
  const stitchId = testEngine.findCardInstanceId(stitchCarefreeSurfer, "play", "p1");
  const mauriceId = testEngine.findCardInstanceId(mauriceWorldfamousInventor, "play", "p2");

  expect(
    testEngine.asPlayerOne().playCard(ambush, { targets: [stitchId, mauriceId] }),
  ).toBeSuccessfulCommand();

  expect(testEngine.asPlayerOne().isExerted(stitchCarefreeSurfer)).toBe(true);
  expect(testEngine.asPlayerOne().isExerted(goofyMusketeer)).toBe(false);
  expect(testEngine.asServer().getDamage(mauriceWorldfamousInventor)).toBe(1 + 4);
});

it("deals the exerted character's strength when both choices are answered at prompts", () => {
  // same board; playCard(ambush) with no targets, resolvePendingByCard(ambush, { targets: [goofyId] }),
  // then resolvePendingByCard(ambush, { targets: [mauriceId] }); expects 1 + 3 damage on Maurice
});
```

Before the fix both fail (`Expected: 5 Received: 3` and `Expected: 4 Received: 3`). After it, all 4 Ambush! tests pass.

## Fix

In `composed-effect-resolver.ts`:

- New helper `dynamicFieldReferencesPreviousTarget(effect)`: true when the effect's `amount`, `modifier` or `value` has a target of `"previous-target"`, `{ ref: "previous-target" }` or `{ reference: "previous-target" }`.
- In `resolveEffectExecutionContext`, such a field resolves against `contextTargets` (the earlier steps' selections) when there are any, before falling back to the step's own selection:

```ts
const dynamicTargets =
  contextTargets.length > 0 && dynamicFieldReferencesPreviousTarget(effect)
    ? contextTargets
    : selectedTargets.length > 0
      ? selectedTargets
      : /* unchanged */;
```

The other cards with an amount that reads `previous-target` (Zeus - Mr. Lightning Bolts, Scar - Finally King and its Enchanted, Anna - Soothing Sister and its Enchanted) select nothing in that step, so they already took the context-target path. Their tests pass before and after.

Lorcana card suite before: 10474 pass, 26 skip, 15 todo, 31 fail (the 2 new Ambush! cases are among the 31). After: 10476 pass, 26 skip, 15 todo, 29 fail. The only tests whose result changed are those 2 Ambush! cases. Engine suite: 1390 pass, 2 skip, 50 todo, 2 fail both times. `tsc --noEmit` passes for both packages, and `vp fmt --check` and `vp lint` pass on the changed files.
