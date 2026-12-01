import { test } from "node:test";
import assert from "node:assert/strict";

import { BillRenderer } from "../src/bill-renderer.js";
import { formatCents } from "../src/money-formatter.js";
import { VALIDATION_MESSAGES } from "../src/validation-messages.js";
import { createFakeElement } from "./fixtures/fake-dom.js";

const TOTAL_TEXT_PATTERN = /^Total Amount: \d{1,3}(,\d{3})*\.\d{2}$/;
const SAMPLE_CENTS = [1n, 30n, 150n, 99999n, 100000n, 123456n, 30000n, 100000000n, 123456789n, 1000000000000n];

function createRenderer(options = {}) {
  const elements = {
    priceInput: createFakeElement(options.input),
    quantityInput: createFakeElement(options.input),
    priceErrorElement: createFakeElement({ hidden: true }),
    quantityErrorElement: createFakeElement({ hidden: true }),
    totalElement: createFakeElement({ hidden: true }),
  };
  return { elements, renderer: new BillRenderer(elements) };
}

function assertMessageCleared(element) {
  assert.equal(element.textContent, "");
  assert.equal(element.hidden, true);
}

test("FR-14 showTotal('300.00') shows exactly 'Total Amount: 300.00' and un-hides the total", () => {
  const { elements, renderer } = createRenderer();
  renderer.showTotal("300.00");
  assert.equal(elements.totalElement.textContent, "Total Amount: 300.00");
  assert.equal(elements.totalElement.hidden, false);
});

test("NFR-5 the displayed total matches the readable pattern for 10 sample values", () => {
  assert.equal(SAMPLE_CENTS.length, 10);
  for (const cents of SAMPLE_CENTS) {
    const { elements, renderer } = createRenderer();
    renderer.showTotal(formatCents(cents));
    assert.match(elements.totalElement.textContent, TOTAL_TEXT_PATTERN, `cents ${cents}`);
  }
});

test("FR-13 showTotal clears and hides both messages and removes aria-invalid from both inputs", () => {
  const { elements, renderer } = createRenderer();
  renderer.showErrors({
    priceMessage: VALIDATION_MESSAGES["M-3"],
    quantityMessage: VALIDATION_MESSAGES["M-4"],
  });
  renderer.showTotal("400.00");
  assertMessageCleared(elements.priceErrorElement);
  assertMessageCleared(elements.quantityErrorElement);
  assert.equal(elements.priceInput.getAttribute("aria-invalid"), null);
  assert.equal(elements.quantityInput.getAttribute("aria-invalid"), null);
});

test("FR-12 showErrors removes the previous total (cleared and hidden)", () => {
  const { elements, renderer } = createRenderer();
  renderer.showTotal("300.00");
  renderer.showErrors({ priceMessage: VALIDATION_MESSAGES["M-1"], quantityMessage: null });
  assertMessageCleared(elements.totalElement);
});

test("FR-11 showErrors shows both messages when both are given", () => {
  const { elements, renderer } = createRenderer();
  renderer.showErrors({
    priceMessage: VALIDATION_MESSAGES["M-3"],
    quantityMessage: VALIDATION_MESSAGES["M-4"],
  });
  assert.equal(elements.priceErrorElement.textContent, VALIDATION_MESSAGES["M-3"]);
  assert.equal(elements.priceErrorElement.hidden, false);
  assert.equal(elements.quantityErrorElement.textContent, VALIDATION_MESSAGES["M-4"]);
  assert.equal(elements.quantityErrorElement.hidden, false);
});

test("FR-13 a price message with a null quantity message leaves the quantity message cleared and hidden", () => {
  const { elements, renderer } = createRenderer();
  renderer.showErrors({ priceMessage: VALIDATION_MESSAGES["M-1"], quantityMessage: null });
  assert.equal(elements.priceErrorElement.textContent, VALIDATION_MESSAGES["M-1"]);
  assert.equal(elements.priceErrorElement.hidden, false);
  assertMessageCleared(elements.quantityErrorElement);
});

test("FR-13 a quantity message with a null price message leaves the price message cleared and hidden", () => {
  const { elements, renderer } = createRenderer();
  renderer.showErrors({ priceMessage: null, quantityMessage: VALIDATION_MESSAGES["M-2"] });
  assertMessageCleared(elements.priceErrorElement);
  assert.equal(elements.quantityErrorElement.textContent, VALIDATION_MESSAGES["M-2"]);
  assert.equal(elements.quantityErrorElement.hidden, false);
});

test("FR-13 a message disappears when the next showErrors call gives null for that field", () => {
  const { elements, renderer } = createRenderer();
  renderer.showErrors({
    priceMessage: VALIDATION_MESSAGES["M-3"],
    quantityMessage: VALIDATION_MESSAGES["M-4"],
  });
  renderer.showErrors({ priceMessage: null, quantityMessage: VALIDATION_MESSAGES["M-4"] });
  assertMessageCleared(elements.priceErrorElement);
  assert.equal(elements.quantityErrorElement.textContent, VALIDATION_MESSAGES["M-4"]);
});

const HOSTILE_TEXT = "<img src=x onerror=alert(1)>";
const FORBIDDEN_HTML_APIS = ["innerHTML", "outerHTML"];

test("NFR-7 assigning innerHTML or outerHTML on any fake element throws (trap)", () => {
  const { elements } = createRenderer();
  for (const [name, element] of Object.entries(elements)) {
    for (const api of FORBIDDEN_HTML_APIS) {
      assert.throws(() => {
        element[api] = "x";
      }, /Forbidden DOM API/, `${name}.${api}`);
    }
    assert.throws(() => element.insertAdjacentHTML("beforeend", "x"), /Forbidden DOM API/, name);
  }
});

test("NFR-7 hostile text as a message is stored verbatim as text and creates no element", () => {
  const { elements, renderer } = createRenderer();
  renderer.showErrors({ priceMessage: HOSTILE_TEXT, quantityMessage: HOSTILE_TEXT });
  assert.equal(elements.priceErrorElement.textContent, HOSTILE_TEXT);
  assert.equal(elements.quantityErrorElement.textContent, HOSTILE_TEXT);
});

test("NFR-7 hostile text passed to showTotal is stored verbatim as text and creates no element", () => {
  const { elements, renderer } = createRenderer();
  renderer.showTotal(HOSTILE_TEXT);
  assert.equal(elements.totalElement.textContent, "Total Amount: " + HOSTILE_TEXT);
});

test("FR-10 two showTotal calls update the same total element and no other element receives text", () => {
  const { elements, renderer } = createRenderer();
  renderer.showTotal("300.00");
  renderer.showTotal("400.00");
  assert.equal(elements.totalElement.textContent, "Total Amount: 400.00");
  for (const name of ["priceInput", "quantityInput", "priceErrorElement", "quantityErrorElement"]) {
    assert.equal(elements[name].textContent, "", name);
  }
});

test("FR-17 constructing the renderer changes no element: results stay hidden and empty", () => {
  const { elements } = createRenderer();
  for (const name of ["priceErrorElement", "quantityErrorElement", "totalElement"]) {
    assertMessageCleared(elements[name]);
  }
  for (const name of ["priceInput", "quantityInput"]) {
    assert.equal(elements[name].textContent, "", name);
    assert.equal(elements[name].getAttribute("aria-invalid"), null, name);
  }
});

test("FR-15 the renderer never assigns the value of either input (trap setter)", () => {
  const { elements, renderer } = createRenderer({ input: { value: "  25.50  ", trapValue: true } });
  renderer.showTotal("300.00");
  renderer.showErrors({ priceMessage: VALIDATION_MESSAGES["M-3"], quantityMessage: null });
  renderer.showErrors({ priceMessage: null, quantityMessage: VALIDATION_MESSAGES["M-4"] });
  renderer.showTotal("400.00");
  assert.equal(elements.priceInput.value, "  25.50  ");
  assert.equal(elements.quantityInput.value, "  25.50  ");
});

test("NFR-3 aria-invalid is set per field with a message and removed for a field without one", () => {
  const { elements, renderer } = createRenderer();
  renderer.showErrors({ priceMessage: VALIDATION_MESSAGES["M-1"], quantityMessage: null });
  assert.equal(elements.priceInput.getAttribute("aria-invalid"), "true");
  assert.equal(elements.quantityInput.getAttribute("aria-invalid"), null);

  renderer.showErrors({ priceMessage: null, quantityMessage: VALIDATION_MESSAGES["M-2"] });
  assert.equal(elements.priceInput.getAttribute("aria-invalid"), null);
  assert.equal(elements.quantityInput.getAttribute("aria-invalid"), "true");
});
