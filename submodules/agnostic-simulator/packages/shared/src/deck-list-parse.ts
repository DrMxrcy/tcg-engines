/**
 * Parse community-format deck list text into playable entries.
 *
 * Supports:
 * - Lines: {NUMBER}[x] {FULL CARD NAME} with optional trailing (SET) or (PROMO)/(ENCHANTED)/(EPIC)
 * - Sections: --- SIDEBOARD (merged into playable list), --- MAYBEBOARD (ignored)
 *
 * Output is main + side merged; maybeboard is excluded. Card names are trimmed and
 * trailing parentheticals are stripped for lookup.
 */

import type { DeckListInvalidEntry } from "./deck-list-errors";

export type ParsedDeckListEntry = {
  quantity: number;
  cardName: string;
  source?: string;
  lineNumber?: number;
};

const LINE_REGEX = /^\s*(\d+)\s*[xX]?\s+(.+)$/;
const SIDEBOARD_MARKER = /^---\s*SIDEBOARD\s*$/i;
const MAYBEBOARD_MARKER = /^---\s*MAYBEBOARD\s*$/i;

/** Longest line, most lines and most copies of one card that a real deck list needs. */
const MAX_LINE_LENGTH = 300;
const MAX_LINES = 1_000;
const MAX_QUANTITY = 999;

/** Strip trailing parenthetical like (Set), (PROMO), (ENCHANTED), (EPIC) for canonical lookup. */
function stripTrailingParenthetical(name: string): string {
  const trimmed = name.trim();
  if (!trimmed.endsWith(")")) return trimmed;
  const previousClose = trimmed.lastIndexOf(")", trimmed.length - 2);
  const open = trimmed.indexOf("(", Math.max(previousClose + 1, 1));
  const isEmpty = open === trimmed.length - 2;
  return open === -1 || isEmpty ? trimmed : trimmed.slice(0, open).trim();
}

/**
 * Parse community-format deck list text into playable entries (main + side, no maybeboard).
 * Blank lines, section headers and malformed lines are skipped. Card names are trimmed and trailing
 * parentheticals (e.g. set code or variant) are stripped for lookup.
 */
export function parseDeckListText(text: string): ParsedDeckListEntry[] {
  return parseDeckListTextWithErrors(text).entries.map(({ quantity, cardName }) => ({
    quantity,
    cardName,
  }));
}

/**
 * Like parseDeckListText but also returns invalid lines as malformed entries.
 * Section headers and blank lines are skipped and do not appear in invalid.
 * A line that is too long or asks for more than 999 copies is malformed, and reading
 * stops at the first line past the limit, which is reported.
 */
export function parseDeckListTextWithErrors(text: string): {
  entries: ParsedDeckListEntry[];
  invalid: DeckListInvalidEntry[];
} {
  const entries: ParsedDeckListEntry[] = [];
  const invalid: DeckListInvalidEntry[] = [];
  type Section = "main" | "side" | "maybe";
  let section: Section = "main";

  let start = 0;
  for (let lineNumber = 1; start <= text.length; lineNumber++) {
    // Nothing follows the line break that ends the text.
    if (lineNumber > MAX_LINES && start === text.length) break;
    const newline = text.indexOf("\n", start);
    const lineEnd = newline === -1 ? text.length : newline;
    const trimmed = text.slice(start, lineEnd).trim();
    start = lineEnd + 1;

    if (lineNumber > MAX_LINES) {
      invalid.push({ kind: "malformed", text: trimmed.slice(0, MAX_LINE_LENGTH), lineNumber });
      break;
    }
    if (trimmed === "") continue;

    if (SIDEBOARD_MARKER.test(trimmed)) {
      section = "side";
      continue;
    }
    if (MAYBEBOARD_MARKER.test(trimmed)) {
      section = "maybe";
      continue;
    }

    if (section === "maybe") continue;

    if (trimmed.length > MAX_LINE_LENGTH) {
      invalid.push({ kind: "malformed", text: trimmed.slice(0, MAX_LINE_LENGTH), lineNumber });
      continue;
    }

    const match = trimmed.match(LINE_REGEX);
    if (!match) {
      invalid.push({ kind: "malformed", text: trimmed, lineNumber });
      continue;
    }

    const qStr = match[1];
    const rawNamePart = match[2];
    if (qStr === undefined || rawNamePart === undefined) {
      invalid.push({ kind: "malformed", text: trimmed, lineNumber });
      continue;
    }

    const quantity = parseInt(qStr, 10);
    if (isNaN(quantity) || quantity <= 0 || quantity > MAX_QUANTITY) {
      invalid.push({ kind: "malformed", text: trimmed, lineNumber });
      continue;
    }

    const rawName = rawNamePart.trim();
    if (rawName === "") {
      invalid.push({ kind: "malformed", text: trimmed, lineNumber });
      continue;
    }

    const cardName = stripTrailingParenthetical(rawName);
    entries.push({ quantity, cardName, source: trimmed, lineNumber });
  }

  return { entries, invalid };
}
