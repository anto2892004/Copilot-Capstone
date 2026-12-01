// Fake input data for validator and reliability tests (FR-5 to FR-8, NFR-6).
// This file imports nothing from src/ and is not a test file (no `.test.js` suffix).

const PRICE_FORMAT_MESSAGE_ID = "M-3";
const QUANTITY_FORMAT_MESSAGE_ID = "M-4";
const PRICE_ABOVE_MAX_MESSAGE_ID = "M-5";
const QUANTITY_ABOVE_MAX_MESSAGE_ID = "M-6";

const toEntries = (inputs, messageId) =>
  Object.freeze(inputs.map((input) => Object.freeze({ input, messageId })));

/** Inputs that count as empty after trim (M-1 for price, M-2 for quantity). */
export const EMPTY_VALUES = Object.freeze(["", "   ", "\t", "\n"]);

/** Non-empty prices that are not a positive number with up to 2 decimals (M-3). */
export const INVALID_PRICES = toEntries(
  [
    "-5",
    "abc",
    "1e3",
    "Infinity",
    "NaN",
    "1,000",
    "+5",
    "5.",
    ".5",
    "1 0",
    "10.999",
    "0",
    "0.00",
    "0.001",
  ],
  PRICE_FORMAT_MESSAGE_ID,
);

/** Non-empty quantities that are not a positive whole number written with digits (M-4). */
export const INVALID_QUANTITIES = toEntries(
  ["2.5", "-3", "abc", "1e3", "3.0", "1,000", "+3", "0x10", "\u0663", "0"],
  QUANTITY_FORMAT_MESSAGE_ID,
);

/** Well-formed prices above 1,000,000.00 (M-5). */
export const ABOVE_MAX_PRICES = toEntries(
  ["1000000.01", "1000000.1", "10000000", "9".repeat(1000)],
  PRICE_ABOVE_MAX_MESSAGE_ID,
);

/** Well-formed quantities above 10,000 (M-6). */
export const ABOVE_MAX_QUANTITIES = toEntries(
  ["10001", "99999", "100000", "9".repeat(1000)],
  QUANTITY_ABOVE_MAX_MESSAGE_ID,
);

/** Very long strings, generated rather than pasted (NFR-2, NFR-6). */
export const LONG_INPUTS = Object.freeze({
  longDigits: "9".repeat(1000),
  longText: "x".repeat(10000),
});
