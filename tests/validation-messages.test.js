import { test } from "node:test";
import assert from "node:assert/strict";

import { VALIDATION_MESSAGES } from "../src/validation-messages.js";
import { MAX_PRICE_CENTS, MAX_QUANTITY } from "../src/input-validator.js";
import { formatCents } from "../src/money-formatter.js";

const MESSAGE_IDS = ["M-1", "M-2", "M-3", "M-4", "M-5", "M-6"];
const PRICE_MESSAGE_IDS = ["M-1", "M-3", "M-5"];
const QUANTITY_MESSAGE_IDS = ["M-2", "M-4", "M-6"];
const TECHNICAL_TERMS = ["error", "exception", "null", "undefined", "nan", "bigint", "stack"];
const MAX_MESSAGE_LENGTH = 80;

test("FR-11 M-1 text is exactly the pinned literal", () => {
  assert.equal(VALIDATION_MESSAGES["M-1"], "Enter the item price.");
});

test("FR-11 M-2 text is exactly the pinned literal", () => {
  assert.equal(VALIDATION_MESSAGES["M-2"], "Enter the item quantity.");
});

test("FR-11 M-3 text is exactly the pinned literal", () => {
  assert.equal(
    VALIDATION_MESSAGES["M-3"],
    "Item price must be a number greater than 0 with up to 2 decimal places.",
  );
});

test("FR-11 M-4 text is exactly the pinned literal", () => {
  assert.equal(
    VALIDATION_MESSAGES["M-4"],
    "Item quantity must be a whole number greater than 0.",
  );
});

test("FR-11 M-5 text is exactly the pinned literal", () => {
  assert.equal(VALIDATION_MESSAGES["M-5"], "Item price must not exceed 1,000,000.00.");
});

test("FR-11 M-6 text is exactly the pinned literal", () => {
  assert.equal(VALIDATION_MESSAGES["M-6"], "Item quantity must not exceed 10,000.");
});

test("FR-11 the catalogue has exactly the keys M-1 to M-6", () => {
  assert.deepEqual(Object.keys(VALIDATION_MESSAGES), MESSAGE_IDS);
});

test("NFR-3 every message is at most 80 characters", () => {
  for (const id of MESSAGE_IDS) {
    assert.ok(
      VALIDATION_MESSAGES[id].length <= MAX_MESSAGE_LENGTH,
      `${id} has ${VALIDATION_MESSAGES[id].length} characters`,
    );
  }
});

test("NFR-3 price messages M-1, M-3, M-5 name the price field", () => {
  for (const id of PRICE_MESSAGE_IDS) {
    assert.match(VALIDATION_MESSAGES[id], /price/);
  }
});

test("NFR-3 quantity messages M-2, M-4, M-6 name the quantity field", () => {
  for (const id of QUANTITY_MESSAGE_IDS) {
    assert.match(VALIDATION_MESSAGES[id], /quantity/);
  }
});

test("NFR-3 no message contains a technical term", () => {
  for (const id of MESSAGE_IDS) {
    const lowerCaseText = VALIDATION_MESSAGES[id].toLowerCase();
    for (const term of TECHNICAL_TERMS) {
      assert.ok(!lowerCaseText.includes(term), `${id} contains "${term}"`);
    }
  }
});

test("NFR-3 the catalogue is frozen and assigning a key throws", () => {
  assert.equal(Object.isFrozen(VALIDATION_MESSAGES), true);
  assert.throws(() => {
    VALIDATION_MESSAGES["M-1"] = "changed";
  }, TypeError);
  assert.equal(VALIDATION_MESSAGES["M-1"], "Enter the item price.");
});

test("FR-11 M-5 text contains the price limit formatted from MAX_PRICE_CENTS", () => {
  assert.equal(formatCents(MAX_PRICE_CENTS), "1,000,000.00");
  assert.ok(VALIDATION_MESSAGES["M-5"].includes(formatCents(MAX_PRICE_CENTS)));
});

test("FR-11 M-6 text contains the quantity limit formatted from MAX_QUANTITY", () => {
  const formattedLimit = formatCents(MAX_QUANTITY * 100n).replace(/\.00$/, "");
  assert.equal(formattedLimit, "10,000");
  assert.ok(VALIDATION_MESSAGES["M-6"].includes(formattedLimit));
});
