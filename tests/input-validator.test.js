import { test } from "node:test";
import assert from "node:assert/strict";

import {
  MAX_PRICE_CENTS,
  MAX_QUANTITY,
  validatePrice,
  validateQuantity,
} from "../src/input-validator.js";
import { VALIDATION_MESSAGES } from "../src/validation-messages.js";
import {
  ABOVE_MAX_PRICES,
  ABOVE_MAX_QUANTITIES,
  EMPTY_VALUES,
  INVALID_PRICES,
  INVALID_QUANTITIES,
  LONG_INPUTS,
} from "./fixtures/invalid-inputs.js";

const NON_STRING_VALUES = [
  ["undefined", undefined],
  ["null", null],
  ["a number", 42],
  ["an object", {}],
];

function assertInvalid(result, messageId) {
  assert.deepEqual(result, {
    isValid: false,
    messageId,
    message: VALIDATION_MESSAGES[messageId],
  });
}

function assertValidPrice(result, expectedCents) {
  assert.deepEqual(result, { isValid: true, cents: expectedCents });
}

function assertValidQuantity(result, expectedQuantity) {
  assert.deepEqual(result, { isValid: true, quantity: expectedQuantity });
}

// ---------------------------------------------------------------- constants

test("FR-7 MAX_PRICE_CENTS is 100000000n (1,000,000.00)", () => {
  assert.equal(MAX_PRICE_CENTS, 100000000n);
});

test("FR-8 MAX_QUANTITY is 10000n", () => {
  assert.equal(MAX_QUANTITY, 10000n);
});

// -------------------------------------------------------------------- price

test("FR-5 empty and whitespace-only price gives M-1", () => {
  for (const input of [...EMPTY_VALUES, "\u00A0", " \t\n "]) {
    assertInvalid(validatePrice(input), "M-1");
  }
});

test("FR-7 every invalid price from the fixture gives M-3", () => {
  for (const { input, messageId } of INVALID_PRICES) {
    assert.equal(messageId, "M-3");
    assertInvalid(validatePrice(input), "M-3");
  }
});

test("FR-7 other malformed prices give M-3 (inner space, non-ASCII digit, hex, two dots, comma decimal)", () => {
  for (const input of ["1 0", "\u0663", "0x10", "1.2.3", "1,5", "5 .5", "- 5", "٣.٥"]) {
    assertInvalid(validatePrice(input), "M-3");
  }
});

test("FR-7 valid prices become exact BigInt cents", () => {
  assertValidPrice(validatePrice("0.01"), 1n);
  assertValidPrice(validatePrice("19.99"), 1999n);
  assertValidPrice(validatePrice("0.10"), 10n);
  assertValidPrice(validatePrice("5.5"), 550n);
  assertValidPrice(validatePrice("100"), 10000n);
});

test("FR-7 surrounding whitespace is trimmed before validation", () => {
  assertValidPrice(validatePrice("  25.50  "), 2550n);
});

test("FR-9 prices at the maximum 1000000 and 1000000.00 are valid", () => {
  assertValidPrice(validatePrice("1000000"), 100000000n);
  assertValidPrice(validatePrice("1000000.00"), 100000000n);
});

test("FR-7 above-maximum prices from the fixture give M-5", () => {
  for (const { input, messageId } of ABOVE_MAX_PRICES) {
    assert.equal(messageId, "M-5");
    assertInvalid(validatePrice(input), "M-5");
  }
});

test("FR-7 price 1000000.01 gives M-5", () => {
  assertInvalid(validatePrice("1000000.01"), "M-5");
});

test("FR-7 a 1,000-digit price gives M-5", () => {
  assertInvalid(validatePrice(LONG_INPUTS.longDigits), "M-5");
});

test("FR-7 a price result message always equals the catalogue text", () => {
  for (const input of ["", "abc", "1000000.01", "0"]) {
    const result = validatePrice(input);
    assert.equal(result.isValid, false);
    assert.equal(result.message, VALIDATION_MESSAGES[result.messageId]);
  }
});

// ----------------------------------------------------------------- quantity

test("FR-6 empty and whitespace-only quantity gives M-2", () => {
  for (const input of [...EMPTY_VALUES, "\u00A0", " \t\n "]) {
    assertInvalid(validateQuantity(input), "M-2");
  }
});

test("FR-8 every invalid quantity from the fixture gives M-4", () => {
  for (const { input, messageId } of INVALID_QUANTITIES) {
    assert.equal(messageId, "M-4");
    assertInvalid(validateQuantity(input), "M-4");
  }
});

test("FR-8 other malformed quantities give M-4 (inner space, Infinity, NaN, 2 dots)", () => {
  for (const input of ["1 0", "Infinity", "NaN", "5.", ".5", "1.2.3", "00.0"]) {
    assertInvalid(validateQuantity(input), "M-4");
  }
});

test("FR-8 valid quantities become exact BigInt values", () => {
  assertValidQuantity(validateQuantity("1"), 1n);
  assertValidQuantity(validateQuantity("3"), 3n);
  assertValidQuantity(validateQuantity("10000"), 10000n);
  assertValidQuantity(validateQuantity("007"), 7n);
  assertValidQuantity(validateQuantity("  42  "), 42n);
});

test("FR-8 above-maximum quantities from the fixture give M-6", () => {
  for (const { input, messageId } of ABOVE_MAX_QUANTITIES) {
    assert.equal(messageId, "M-6");
    assertInvalid(validateQuantity(input), "M-6");
  }
});

test("FR-8 quantity 10001 gives M-6", () => {
  assertInvalid(validateQuantity("10001"), "M-6");
});

test("FR-8 a 1,000-digit quantity gives M-6", () => {
  assertInvalid(validateQuantity(LONG_INPUTS.longDigits), "M-6");
});

test("FR-8 a quantity result message always equals the catalogue text", () => {
  for (const input of ["", "2.5", "10001", "0"]) {
    const result = validateQuantity(input);
    assert.equal(result.isValid, false);
    assert.equal(result.message, VALIDATION_MESSAGES[result.messageId]);
  }
});

// ------------------------------------------- pinned boundary cases (DR-6)

test("FR-7 price boundary: 1,000 zeros then 5 is valid with cents 500n", () => {
  assertValidPrice(validatePrice("0".repeat(1000) + "5"), 500n);
});

test("FR-7 price boundary: 0.5 is valid (50n)", () => {
  assertValidPrice(validatePrice("0.5"), 50n);
});

test("FR-7 price boundary: .5, 0.00 and 000 give M-3", () => {
  assertInvalid(validatePrice(".5"), "M-3");
  assertInvalid(validatePrice("0.00"), "M-3");
  assertInvalid(validatePrice("000"), "M-3");
});

test("FR-7 price boundary: 007 is valid (700n)", () => {
  assertValidPrice(validatePrice("007"), 700n);
});

test("FR-7 price boundary: 1000000.00 valid; 1000000.01, 1000000.1, 9999999, 10000000 give M-5", () => {
  assertValidPrice(validatePrice("1000000.00"), 100000000n);
  assertInvalid(validatePrice("1000000.01"), "M-5");
  assertInvalid(validatePrice("1000000.1"), "M-5");
  assertInvalid(validatePrice("9999999"), "M-5");
  assertInvalid(validatePrice("10000000"), "M-5");
});

test("FR-7 price boundary: 999999.99 is the largest valid price below the maximum", () => {
  assertValidPrice(validatePrice("999999.99"), 99999999n);
});

test("FR-7 price boundary: 1000000.001 gives M-3 (format fails before the maximum)", () => {
  assertInvalid(validatePrice("1000000.001"), "M-3");
});

test("FR-8 quantity boundary: 99999 and 100000 give M-6", () => {
  assertInvalid(validateQuantity("99999"), "M-6");
  assertInvalid(validateQuantity("100000"), "M-6");
});

test("FR-8 quantity boundary: 10000 valid, 10001 gives M-6, 007 valid (7n)", () => {
  assertValidQuantity(validateQuantity("10000"), 10000n);
  assertInvalid(validateQuantity("10001"), "M-6");
  assertValidQuantity(validateQuantity("007"), 7n);
});

test("FR-8 quantity boundary: 000 and 0 give M-4", () => {
  assertInvalid(validateQuantity("000"), "M-4");
  assertInvalid(validateQuantity("0"), "M-4");
});

test("FR-8 quantity boundary: leading zeros do not defeat the maximum (0010000 valid, 0010001 M-6)", () => {
  assertValidQuantity(validateQuantity("0010000"), 10000n);
  assertInvalid(validateQuantity("0010001"), "M-6");
});

test("FR-7 FR-8 \"5\\n\" is valid after trim and \"5\\n6\" is invalid", () => {
  assertValidPrice(validatePrice("5\n"), 500n);
  assertValidQuantity(validateQuantity("5\n"), 5n);
  assertInvalid(validatePrice("5\n6"), "M-3");
  assertInvalid(validateQuantity("5\n6"), "M-4");
});

test("FR-7 FR-8 NBSP-wrapped input is trimmed and valid (RK-4)", () => {
  assertValidPrice(validatePrice("\u00A05\u00A0"), 500n);
  assertValidQuantity(validateQuantity("\u00A05\u00A0"), 5n);
});

test("NFR-9 precedence: a long malformed value gives M-3 / M-4, not M-5 / M-6", () => {
  const longMalformed = LONG_INPUTS.longDigits + "x";
  assertInvalid(validatePrice(longMalformed), "M-3");
  assertInvalid(validateQuantity(longMalformed), "M-4");
});

test("NFR-9 non-string values are treated as empty: M-1 and M-2, no throw", () => {
  for (const [label, value] of NON_STRING_VALUES) {
    assert.doesNotThrow(() => validatePrice(value), label);
    assertInvalid(validatePrice(value), "M-1");
    assert.doesNotThrow(() => validateQuantity(value), label);
    assertInvalid(validateQuantity(value), "M-2");
  }
});

test("NFR-6 a 10,000-character string in each field returns a result and does not throw", () => {
  assert.doesNotThrow(() => validatePrice(LONG_INPUTS.longText));
  assert.doesNotThrow(() => validateQuantity(LONG_INPUTS.longText));
  assertInvalid(validatePrice(LONG_INPUTS.longText), "M-3");
  assertInvalid(validateQuantity(LONG_INPUTS.longText), "M-4");
  const tenThousandDigits = "7".repeat(10000);
  assertInvalid(validatePrice(tenThousandDigits), "M-5");
  assertInvalid(validateQuantity(tenThousandDigits), "M-6");
});

test("NFR-2 the digit guard returns for a 10,000-character digit string without building a BigInt of that size", () => {
  const originalBigInt = globalThis.BigInt;
  const lengthsSeen = [];
  globalThis.BigInt = (value) => {
    lengthsSeen.push(String(value).length);
    return originalBigInt(value);
  };
  try {
    validatePrice("7".repeat(10000));
    validateQuantity("7".repeat(10000));
  } finally {
    globalThis.BigInt = originalBigInt;
  }
  assert.deepEqual(lengthsSeen, []);
});

test("FR-9 returned cents and quantity are of type bigint", () => {
  assert.equal(typeof validatePrice("19.99").cents, "bigint");
  assert.equal(typeof validateQuantity("3").quantity, "bigint");
});

test("NFR-10 the same input gives an equal result every time", () => {
  assert.deepEqual(validatePrice("19.99"), validatePrice("19.99"));
  assert.deepEqual(validateQuantity("abc"), validateQuantity("abc"));
});
