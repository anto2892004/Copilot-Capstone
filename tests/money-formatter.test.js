import { test } from "node:test";
import assert from "node:assert/strict";

import { formatCents } from "../src/money-formatter.js";

const FORMAT_CASES = [
  [0n, "0.00"],
  [1n, "0.01"],
  [10n, "0.10"],
  [150n, "1.50"],
  [30000n, "300.00"],
  [99999n, "999.99"],
  [100000n, "1,000.00"],
  [123456n, "1,234.56"],
  [100000000n, "1,000,000.00"],
  [1000000000000n, "10,000,000,000.00"],
];

const NFR_5_PATTERN = /^Total Amount: \d{1,3}(,\d{3})*\.\d{2}$/;
const NFR_5_SAMPLES = [
  1n, 5n, 99n, 100n, 150n, 5997n, 30000n, 99999n, 100000n, 100099n, 1234567n,
  100000000n, 999999999n, 1000000000000n,
];

test("FR-14 formatCents gives exact text for 1n, 150n, 30000n, 99999n", () => {
  assert.equal(formatCents(1n), "0.01");
  assert.equal(formatCents(150n), "1.50");
  assert.equal(formatCents(30000n), "300.00");
  assert.equal(formatCents(99999n), "999.99");
});

test("FR-14 formatCents groups thousands with a comma and keeps 2 decimals", () => {
  assert.equal(formatCents(100000n), "1,000.00");
  assert.equal(formatCents(100000000n), "1,000,000.00");
  assert.equal(formatCents(1000000000000n), "10,000,000,000.00");
});

test("FR-14 formatCents pads small values to 3 digits (0n and 10n)", () => {
  assert.equal(formatCents(0n), "0.00");
  assert.equal(formatCents(10n), "0.10");
});

test("NFR-10 formatCents returns the same text for the same input", () => {
  assert.equal(formatCents(5997n), formatCents(5997n));
  assert.equal(formatCents(5997n), "59.97");
});

test("NFR-5 the display pattern matches Total Amount plus formatCents for 10 or more samples", () => {
  assert.ok(NFR_5_SAMPLES.length >= 10);
  for (const cents of NFR_5_SAMPLES) {
    const text = "Total Amount: " + formatCents(cents);
    assert.match(text, NFR_5_PATTERN, `cents ${cents}`);
  }
});

test("NFR-5 the display pattern rejects a text without grouping or decimals", () => {
  assert.doesNotMatch("Total Amount: 1000.00", NFR_5_PATTERN);
  assert.doesNotMatch("Total Amount: 300", NFR_5_PATTERN);
  assert.doesNotMatch("Total Amount: 300,00", NFR_5_PATTERN);
});

test("NFR-12 formatCents does not depend on the locale (toLocaleString stubbed)", () => {
  const originalNumberToLocale = Number.prototype.toLocaleString;
  const originalBigIntToLocale = BigInt.prototype.toLocaleString;
  Number.prototype.toLocaleString = () => "1.234,56";
  BigInt.prototype.toLocaleString = () => "1.234,56";
  try {
    for (const [cents, expected] of FORMAT_CASES) {
      assert.equal(formatCents(cents), expected);
    }
  } finally {
    Number.prototype.toLocaleString = originalNumberToLocale;
    BigInt.prototype.toLocaleString = originalBigIntToLocale;
  }
  assert.equal(formatCents(100000n), "1,000.00");
});
