import { describe, expect, it } from "bun:test";
import {
  LORCANA_LOG_TRANSLATIONS_BY_LOCALE,
  collectLorcanaLogTranslationIssues,
} from "./log-translation-contract";

const KEY = "lorcana.move.quest";
const withMessage = (locale: "en" | "fr", message: string) => ({
  ...LORCANA_LOG_TRANSLATIONS_BY_LOCALE,
  [locale]: { ...LORCANA_LOG_TRANSLATIONS_BY_LOCALE[locale], [KEY]: message },
});

describe("log translation contract", () => {
  it("holds for every message in every language", () => {
    expect(collectLorcanaLogTranslationIssues()).toEqual([]);
  });

  it("reports an unknown value, a translation that drops a value, and a missing message", () => {
    const issues = (locale: "en" | "fr", message: string) =>
      collectLorcanaLogTranslationIssues(withMessage(locale, message)).filter((issue) =>
        issue.startsWith(`[${locale}] ${KEY}`),
      );

    expect(issues("en", "{nobody} quested")).toHaveLength(1);
    expect(issues("fr", "{playerId} part à l'aventure")).toHaveLength(1);
    expect(issues("fr", "")).toEqual([`[fr] ${KEY}: missing`]);
  });
});
