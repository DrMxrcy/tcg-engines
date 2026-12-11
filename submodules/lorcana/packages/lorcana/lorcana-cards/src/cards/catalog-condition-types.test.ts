/**
 * Catalog condition types: every condition in card data must be one that the
 * engine's `evaluateCondition` actually evaluates.
 *
 * Why this test exists: an unknown or placeholder condition (e.g. the legacy
 * `{ type: "if", expression: "<free text>" }`) silently evaluates to false at
 * runtime, so the card's conditional effect never happens and no test notices.
 */

import { describe, expect, it } from "bun:test";
import { EVALUATED_CONDITION_TYPES } from "@tcg/lorcana-engine/testing";
import { getAllCards } from "./index";

/**
 * `selfReplacement.condition` is a separate union (`SelfReplacementCondition`
 * in lorcana-types), evaluated by the engine's replacement-effects module. Its
 * `"condition"` variant wraps a general condition, which is checked as usual.
 */
const SELF_REPLACEMENT_CONDITION_TYPES = new Set([
  "condition",
  "selected-target-has-damage",
  "selected-target-name",
  "trigger-subject-classification",
  "trigger-subject-strength-gte",
]);

type Problem = { card: string; path: string; type: string };

function cardLabel(card: {
  set: string;
  cardNumber: number;
  name: string;
  version?: string;
  specialRarity?: string;
}): string {
  const version = card.version ? ` - ${card.version}` : "";
  const special = card.specialRarity ? ` [${card.specialRarity}]` : "";
  return `${card.set}/${card.cardNumber} ${card.name}${version}${special}`;
}

function collectConditionProblems(abilities: unknown, card: string): Problem[] {
  const evaluated = new Set<string>(EVALUATED_CONDITION_TYPES);
  const problems: Problem[] = [];

  const checkCondition = (condition: unknown, path: string, selfReplacement: boolean) => {
    if (!condition || typeof condition !== "object") {
      return;
    }
    const record = condition as Record<string, unknown>;
    const type = typeof record.type === "string" ? record.type : "<missing type>";
    const allowed = selfReplacement ? SELF_REPLACEMENT_CONDITION_TYPES : evaluated;
    if (!allowed.has(type)) {
      problems.push({ card, path, type });
    }
    if (Array.isArray(record.conditions)) {
      record.conditions.forEach((sub, index) =>
        checkCondition(sub, `${path}.conditions[${index}]`, false),
      );
    }
    if (record.condition) {
      checkCondition(record.condition, `${path}.condition`, false);
    }
  };

  const walk = (node: unknown, path: string) => {
    if (!node || typeof node !== "object") {
      return;
    }
    if (Array.isArray(node)) {
      node.forEach((item, index) => walk(item, `${path}[${index}]`));
      return;
    }
    for (const [key, value] of Object.entries(node as Record<string, unknown>)) {
      if (key === "condition" && value && typeof value === "object") {
        checkCondition(value, `${path}.condition`, path.endsWith(".selfReplacement"));
      } else {
        walk(value, `${path}.${key}`);
      }
    }
  };

  walk(abilities, "abilities");
  return problems;
}

describe("catalog condition types", () => {
  it("every card condition uses a type the engine evaluates", async () => {
    const allCards = await getAllCards();
    const problems = allCards.flatMap((card) =>
      collectConditionProblems(card.abilities, cardLabel(card)),
    );

    expect(problems.map(({ card, path, type }) => `${card} ${path}: "${type}"`)).toEqual([]);
  });

  it("flags a placeholder if condition", () => {
    const problems = collectConditionProblems(
      [
        {
          effect: {
            type: "conditional",
            condition: { type: "if", expression: "free text" },
            then: { type: "gain-lore", amount: 1 },
          },
        },
      ],
      "fixture",
    );

    expect(problems).toEqual([
      { card: "fixture", path: "abilities[0].effect.condition", type: "if" },
    ]);
  });
});
