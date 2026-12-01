import { test } from "node:test";
import assert from "node:assert/strict";

import { calculateTotalCents } from "../src/bill-calculator.js";
import { formatCents } from "../src/money-formatter.js";

const NOT_BIGINT_VALUES = [
  ["Number", 3],
  ["string", "3"],
  ["undefined", undefined],
  ["null", null],
];

test("FR-9 19.99 x 3 is exactly 59.97", () => {
  assert.equal(calculateTotalCents(1999n, 3n), 5997n);
  assert.equal(formatCents(calculateTotalCents(1999n, 3n)), "59.97");
});

test("FR-9 0.10 x 3 is exactly 0.30 (integer cents, not a float result)", () => {
  assert.equal(calculateTotalCents(10n, 3n), 30n);
  assert.equal(formatCents(calculateTotalCents(10n, 3n)), "0.30");
});

test("FR-9 100.00 x 3 is exactly 300.00", () => {
  assert.equal(formatCents(calculateTotalCents(10000n, 3n)), "300.00");
});

test("FR-9 maximum price x maximum quantity is exactly 10,000,000,000.00", () => {
  const total = calculateTotalCents(100000000n, 10000n);
  assert.equal(total, 1000000000000n);
  assert.equal(formatCents(total), "10,000,000,000.00");
});

test("FR-9 0.01 x 1 is 1n (smallest total)", () => {
  assert.equal(calculateTotalCents(1n, 1n), 1n);
});

test("FR-9 the result is a bigint", () => {
  assert.equal(typeof calculateTotalCents(1999n, 3n), "bigint");
});

test("NFR-12 a non-BigInt price throws TypeError", () => {
  for (const [label, value] of NOT_BIGINT_VALUES) {
    assert.throws(() => calculateTotalCents(value, 3n), TypeError, `${label} as price`);
  }
});

test("NFR-12 a non-BigInt quantity throws TypeError", () => {
  for (const [label, value] of NOT_BIGINT_VALUES) {
    assert.throws(() => calculateTotalCents(1999n, value), TypeError, `${label} as quantity`);
  }
});

test("NFR-10 the same arguments twice give equal results", () => {
  assert.equal(calculateTotalCents(1999n, 3n), calculateTotalCents(1999n, 3n));
});
