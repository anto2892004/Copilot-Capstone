import { test } from "node:test";
import assert from "node:assert/strict";

import { BillController } from "../src/bill-controller.js";
import { VALIDATION_MESSAGES } from "../src/validation-messages.js";
import { createFakeElement } from "./fixtures/fake-dom.js";
import {
  ABOVE_MAX_PRICES,
  ABOVE_MAX_QUANTITIES,
  EMPTY_VALUES,
  INVALID_PRICES,
  INVALID_QUANTITIES,
  LONG_INPUTS,
} from "./fixtures/invalid-inputs.js";

function createFakeRenderer() {
  const calls = [];
  return {
    calls,
    showTotal: (text) => calls.push({ method: "showTotal", text }),
    showErrors: (messages) => calls.push({ method: "showErrors", messages }),
  };
}

function createController({ price = "", quantity = "", trapValue = false } = {}) {
  const priceInput = createFakeElement({ value: price, trapValue });
  const quantityInput = createFakeElement({ value: quantity, trapValue });
  const calculateButton = createFakeElement();
  const renderer = createFakeRenderer();
  const controller = new BillController({ priceInput, quantityInput, calculateButton, renderer });
  return { controller, priceInput, quantityInput, calculateButton, renderer };
}

function boundController(options) {
  const parts = createController(options);
  parts.controller.bind();
  return parts;
}

const FAILURE_CASES = [
  ["empty price", "", "3"],
  ["empty quantity", "100", ""],
  ["both empty", "", ""],
  ["negative price", "-5", "3"],
  ["negative quantity", "100", "-3"],
  ["decimal quantity", "100", "2.5"],
  ["price above maximum", "1000000.01", "1"],
  ["quantity above maximum", "100", "10001"],
  ["both malformed", "abc", "2.5"],
  ["both above maximum", "1000000.01", "10001"],
  ["10,000-character price", LONG_INPUTS.longText, "3"],
  ["1,000-digit quantity", "100", LONG_INPUTS.longDigits],
];

test("FR-4 price 100 and quantity 3 call showTotal('300.00') exactly once", () => {
  const { calculateButton, renderer } = boundController({ price: "100", quantity: "3" });
  calculateButton.click();
  assert.deepEqual(renderer.calls, [{ method: "showTotal", text: "300.00" }]);
});

test("FR-4 formatted total uses digit groups for a large product", () => {
  const { calculateButton, renderer } = boundController({ price: "1000000.00", quantity: "10000" });
  calculateButton.click();
  assert.deepEqual(renderer.calls, [{ method: "showTotal", text: "10,000,000,000.00" }]);
});

test("FR-5 an empty price calls showErrors with M-1 and a null quantity message", () => {
  const { calculateButton, renderer } = boundController({ price: "", quantity: "3" });
  calculateButton.click();
  assert.deepEqual(renderer.calls, [
    { method: "showErrors", messages: { priceMessage: VALIDATION_MESSAGES["M-1"], quantityMessage: null } },
  ]);
});

test("FR-6 an empty quantity calls showErrors with a null price message and M-2", () => {
  const { calculateButton, renderer } = boundController({ price: "100", quantity: "" });
  calculateButton.click();
  assert.deepEqual(renderer.calls, [
    { method: "showErrors", messages: { priceMessage: null, quantityMessage: VALIDATION_MESSAGES["M-2"] } },
  ]);
});

test("FR-11 both inputs invalid give both messages in one showErrors call", () => {
  const { calculateButton, renderer } = boundController({ price: "abc", quantity: "2.5" });
  calculateButton.click();
  assert.deepEqual(renderer.calls, [
    {
      method: "showErrors",
      messages: { priceMessage: VALIDATION_MESSAGES["M-3"], quantityMessage: VALIDATION_MESSAGES["M-4"] },
    },
  ]);
});

test("FR-11 the controller validates both inputs on every click (no short circuit)", () => {
  const pairs = [
    ["", "", "M-1", "M-2"],
    ["1000000.01", "10001", "M-5", "M-6"],
    ["-5", "", "M-3", "M-2"],
  ];
  for (const [price, quantity, priceId, quantityId] of pairs) {
    const { calculateButton, renderer } = boundController({ price, quantity });
    calculateButton.click();
    assert.deepEqual(renderer.calls[0].messages, {
      priceMessage: VALIDATION_MESSAGES[priceId],
      quantityMessage: VALIDATION_MESSAGES[quantityId],
    });
  }
});

test("FR-3 bind() adds exactly one click listener to the button and none to the inputs", () => {
  const { calculateButton, priceInput, quantityInput } = boundController({ price: "100", quantity: "3" });
  assert.equal(calculateButton.listeners.length, 1);
  assert.equal(calculateButton.listeners[0].type, "click");
  assert.equal(priceInput.listeners.length, 0);
  assert.equal(quantityInput.listeners.length, 0);
});

test("FR-10 constructing and binding without a click makes no renderer call", () => {
  const { renderer } = boundController({ price: "100", quantity: "3" });
  assert.deepEqual(renderer.calls, []);
});

test("FR-10 constructing without bind() adds no listener", () => {
  const { calculateButton } = createController({ price: "100", quantity: "3" });
  assert.equal(calculateButton.listeners.length, 0);
});

test("FR-5 to FR-8 every invalid fixture value gives its message and no total", () => {
  const priceCases = [
    ...EMPTY_VALUES.map((input) => ({ input, messageId: "M-1" })),
    ...INVALID_PRICES,
    ...ABOVE_MAX_PRICES,
  ];
  for (const { input, messageId } of priceCases) {
    const { calculateButton, renderer } = boundController({ price: input, quantity: "3" });
    calculateButton.click();
    assert.deepEqual(
      renderer.calls,
      [{ method: "showErrors", messages: { priceMessage: VALIDATION_MESSAGES[messageId], quantityMessage: null } }],
      `price ${JSON.stringify(input).slice(0, 20)}`,
    );
  }
  const quantityCases = [
    ...EMPTY_VALUES.map((input) => ({ input, messageId: "M-2" })),
    ...INVALID_QUANTITIES,
    ...ABOVE_MAX_QUANTITIES,
  ];
  for (const { input, messageId } of quantityCases) {
    const { calculateButton, renderer } = boundController({ price: "100", quantity: input });
    calculateButton.click();
    assert.deepEqual(
      renderer.calls,
      [{ method: "showErrors", messages: { priceMessage: null, quantityMessage: VALIDATION_MESSAGES[messageId] } }],
      `quantity ${JSON.stringify(input).slice(0, 20)}`,
    );
  }
});

test("FR-4 a failure never calls showTotal on any failure path", () => {
  for (const [label, price, quantity] of FAILURE_CASES) {
    const { calculateButton, renderer } = boundController({ price, quantity });
    calculateButton.click();
    assert.equal(renderer.calls.length, 1, label);
    assert.equal(renderer.calls[0].method, "showErrors", label);
  }
});

test("FR-15 the value of either input is never assigned across success and failure (trap setter)", () => {
  const pairs = [["100", "3"], ["  25.50  ", "  4  "], ["", ""], ["abc", "2.5"], ["1000000.01", "10001"]];
  for (const [price, quantity] of pairs) {
    const { calculateButton, priceInput, quantityInput } = boundController({ price, quantity, trapValue: true });
    calculateButton.click();
    assert.equal(priceInput.value, price);
    assert.equal(quantityInput.value, quantity);
  }
});

test("FR-4 input with surrounding spaces '  25.50  ' x 2 calculates 51.00 without changing the text", () => {
  const { calculateButton, priceInput, renderer } = boundController({
    price: "  25.50  ",
    quantity: "2",
    trapValue: true,
  });
  calculateButton.click();
  assert.deepEqual(renderer.calls, [{ method: "showTotal", text: "51.00" }]);
  assert.equal(priceInput.value, "  25.50  ");
});

test("FR-16 changing the values between clicks gives the new result each time", () => {
  const { calculateButton, priceInput, quantityInput, renderer } = boundController({
    price: "100",
    quantity: "3",
  });
  calculateButton.click();
  quantityInput.value = "4";
  calculateButton.click();
  priceInput.value = "50";
  calculateButton.click();
  quantityInput.value = "0";
  calculateButton.click();
  assert.deepEqual(renderer.calls, [
    { method: "showTotal", text: "300.00" },
    { method: "showTotal", text: "400.00" },
    { method: "showTotal", text: "200.00" },
    { method: "showErrors", messages: { priceMessage: null, quantityMessage: VALIDATION_MESSAGES["M-4"] } },
  ]);
});

test("FR-16 price 50 with quantity 3 gives 150.00 after a previous total", () => {
  const { calculateButton, priceInput, quantityInput, renderer } = boundController({
    price: "100",
    quantity: "4",
  });
  calculateButton.click();
  priceInput.value = "50";
  quantityInput.value = "3";
  calculateButton.click();
  assert.deepEqual(renderer.calls.at(-1), { method: "showTotal", text: "150.00" });
});

test("FR-16 ten clicks with unchanged inputs give ten identical showTotal('300.00') calls", () => {
  const { calculateButton, renderer } = boundController({ price: "100", quantity: "3" });
  for (let click = 0; click < 10; click += 1) calculateButton.click();
  assert.equal(renderer.calls.length, 10);
  for (const call of renderer.calls) assert.deepEqual(call, { method: "showTotal", text: "300.00" });
});

test("FR-16 a failure followed by a valid click gives the same result as a valid click alone", () => {
  const { calculateButton, quantityInput, renderer } = boundController({ price: "100", quantity: "2.5" });
  calculateButton.click();
  quantityInput.value = "3";
  calculateButton.click();
  assert.equal(renderer.calls[0].method, "showErrors");
  assert.deepEqual(renderer.calls[1], { method: "showTotal", text: "300.00" });
});

test("FR-3 calling handleCalculateClick() directly behaves like a click", () => {
  const viaClick = boundController({ price: "100", quantity: "3" });
  viaClick.calculateButton.click();
  const direct = createController({ price: "100", quantity: "3" });
  direct.controller.handleCalculateClick();
  assert.deepEqual(direct.renderer.calls, viaClick.renderer.calls);

  const failing = createController({ price: "", quantity: "" });
  failing.controller.handleCalculateClick();
  assert.deepEqual(failing.renderer.calls, [
    {
      method: "showErrors",
      messages: { priceMessage: VALIDATION_MESSAGES["M-1"], quantityMessage: VALIDATION_MESSAGES["M-2"] },
    },
  ]);
});
