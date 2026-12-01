import test from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../src/app.js";
import { VALIDATION_MESSAGES } from "../src/validation-messages.js";
import { createFakeDocument, createPageFakes, PAGE_IDS } from "./fixtures/fake-dom.js";
import {
  EMPTY_VALUES, INVALID_PRICES, INVALID_QUANTITIES,
  ABOVE_MAX_PRICES, ABOVE_MAX_QUANTITIES, LONG_INPUTS,
} from "./fixtures/invalid-inputs.js";

function makePage() {
  const elements = createPageFakes();
  createApp(createFakeDocument(elements));
  return elements;
}

function clickWith(elements, price, quantity) {
  elements[PAGE_IDS.priceInput].value = price;
  elements[PAGE_IDS.quantityInput].value = quantity;
  elements[PAGE_IDS.calculateButton].click();
}

function snapshot(elements) {
  return Object.values(elements).map(({ textContent, hidden }) => ({ textContent, hidden }));
}

test("NFR-6 invalid input gives exact messages and a later valid click recovers without console errors", () => {
  const elements = makePage();
  const originalError = console.error;
  const errors = [];
  console.error = (...args) => errors.push(args);
  try {
    const priceCases = [
      ...EMPTY_VALUES.map((input) => ({ input, messageId: "M-1" })),
      ...INVALID_PRICES, ...ABOVE_MAX_PRICES,
      { input: LONG_INPUTS.longText, messageId: "M-3" },
    ];
    const quantityCases = [
      ...EMPTY_VALUES.map((input) => ({ input, messageId: "M-2" })),
      ...INVALID_QUANTITIES, ...ABOVE_MAX_QUANTITIES,
      { input: LONG_INPUTS.longText, messageId: "M-4" },
    ];
    for (const [cases, isPrice] of [[priceCases, true], [quantityCases, false]]) {
      for (const { input, messageId } of cases) {
        clickWith(elements, isPrice ? input : "100", isPrice ? "3" : input);
        const error = elements[isPrice ? PAGE_IDS.priceError : PAGE_IDS.quantityError];
        assert.equal(error.textContent, VALIDATION_MESSAGES[messageId]);
        assert.equal(error.hidden, false);
        assert.equal(elements[PAGE_IDS.totalOutput].hidden, true);
        clickWith(elements, "100", "3");
        assert.equal(elements[PAGE_IDS.totalOutput].textContent, "Total Amount: 300.00");
        assert.equal(elements[PAGE_IDS.totalOutput].hidden, false);
      }
    }
    assert.deepEqual(errors, []);
  } finally {
    console.error = originalError;
  }
});

test("NFR-10 repeated and alternating valid and invalid attempts have identical display snapshots", () => {
  const elements = makePage();
  clickWith(elements, "100", "3");
  const valid = snapshot(elements);
  clickWith(elements, "abc", "2.5");
  const invalid = snapshot(elements);
  for (let iteration = 0; iteration < 100; iteration += 1) {
    clickWith(elements, "100", "3");
    assert.deepEqual(snapshot(elements), valid);
  }
  for (let iteration = 0; iteration < 100; iteration += 1) {
    clickWith(elements, "abc", "2.5");
    assert.deepEqual(snapshot(elements), invalid);
    clickWith(elements, "100", "3");
    assert.deepEqual(snapshot(elements), valid);
  }
});

test("NFR-2 logic path only, not browser paint, median of 20 runs is at most 100 ms", () => {
  const cases = [
    ["1000000.00", "10000", "10,000,000,000.00"],
    [LONG_INPUTS.longDigits, "1", VALIDATION_MESSAGES["M-5"]],
    ["1", LONG_INPUTS.longDigits, VALIDATION_MESSAGES["M-6"]],
    [LONG_INPUTS.longText, LONG_INPUTS.longText, VALIDATION_MESSAGES["M-3"]],
  ];
  for (const [price, quantity, expected] of cases) {
    const elements = makePage();
    elements[PAGE_IDS.priceInput].value = price;
    elements[PAGE_IDS.quantityInput].value = quantity;
    const button = elements[PAGE_IDS.calculateButton];
    button.click();
    const durations = [];
    for (let iteration = 0; iteration < 20; iteration += 1) {
      const start = performance.now();
      button.click();
      durations.push(performance.now() - start);
    }
    durations.sort((left, right) => left - right);
    const median = (durations[9] + durations[10]) / 2;
    assert.ok(median <= 100, `median ${median} ms exceeds 100 ms`);
    assert.ok(Object.values(elements).some((element) => element.textContent.includes(expected)));
  }
});

test("NFR-8 fake secret never appears in displayed text, attributes or console output", () => {
  const token = "ghp_FAKE0123456789";
  const previous = process.env.FAKE_TOKEN;
  const methods = ["log", "info", "warn", "error", "debug"];
  const originals = new Map(methods.map((method) => [method, console[method]]));
  const captured = [];
  try {
    process.env.FAKE_TOKEN = token;
    for (const method of methods) console[method] = (...args) => captured.push(args);
    const elements = makePage();
    clickWith(elements, "100", "3");
    clickWith(elements, token, token);
    assert.equal(elements[PAGE_IDS.priceError].textContent, VALIDATION_MESSAGES["M-3"]);
    assert.equal(elements[PAGE_IDS.quantityError].textContent, VALIDATION_MESSAGES["M-4"]);
    for (const element of Object.values(elements)) {
      assert.equal(element.textContent.includes(token), false);
      for (const [name, value] of element.attributes) {
        assert.equal(name.includes(token) || value.includes(token), false);
      }
    }
    assert.equal(JSON.stringify(captured).includes(token), false);
  } finally {
    for (const [method, original] of originals) console[method] = original;
    if (previous === undefined) delete process.env.FAKE_TOKEN;
    else process.env.FAKE_TOKEN = previous;
  }
});
