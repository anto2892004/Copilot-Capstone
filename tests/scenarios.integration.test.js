// Source scenarios 1 to 6 end to end: real validator, calculator, formatter, controller and renderer on fake page elements.
import { test } from "node:test";
import assert from "node:assert/strict";

import { BillController } from "../src/bill-controller.js";
import { BillRenderer } from "../src/bill-renderer.js";
import { createApp } from "../src/app.js";
import { VALIDATION_MESSAGES } from "../src/validation-messages.js";
import { createFakeDocument, createPageFakes, PAGE_IDS } from "./fixtures/fake-dom.js";

const TOTAL_PREFIX = "Total Amount";

/** Builds the page through the composition root `createApp` (T-27). */
function buildAppPage({ trapValue = false } = {}) {
  const fakes = createPageFakes({ trapValue });
  const fakeDocument = createFakeDocument(fakes);
  createApp(fakeDocument);
  return createPageDriver(fakes, fakeDocument);
}

/** Builds the page with the real objects wired by hand (T-26); T-27 uses createApp instead. */
function buildPage() {
  const fakes = createPageFakes();
  const renderer = new BillRenderer({
    priceInput: fakes[PAGE_IDS.priceInput],
    quantityInput: fakes[PAGE_IDS.quantityInput],
    priceErrorElement: fakes[PAGE_IDS.priceError],
    quantityErrorElement: fakes[PAGE_IDS.quantityError],
    totalElement: fakes[PAGE_IDS.totalOutput],
  });
  new BillController({
    priceInput: fakes[PAGE_IDS.priceInput],
    quantityInput: fakes[PAGE_IDS.quantityInput],
    calculateButton: fakes[PAGE_IDS.calculateButton],
    renderer,
  }).bind();
  return createPageDriver(fakes);
}

/** Test driver over the six fake elements: type values, click, and read what a user would see. */
function createPageDriver(fakes, fakeDocument = null) {
  const priceInput = fakes[PAGE_IDS.priceInput];
  const quantityInput = fakes[PAGE_IDS.quantityInput];
  const priceError = fakes[PAGE_IDS.priceError];
  const quantityError = fakes[PAGE_IDS.quantityError];
  const total = fakes[PAGE_IDS.totalOutput];
  return {
    fakes,
    fakeDocument,
    // `presetValue` is the test-setup path for typing; it also works when the value setter is trapped (FR-15).
    type(price, quantity) {
      if (price !== undefined) priceInput.presetValue(price);
      if (quantity !== undefined) quantityInput.presetValue(quantity);
    },
    click: () => fakes[PAGE_IDS.calculateButton].click(),
    calculate(price, quantity) {
      this.type(price, quantity);
      this.click();
      return this.view();
    },
    view: () => ({
      total: total.hidden ? null : total.textContent,
      priceMessage: priceError.hidden ? null : priceError.textContent,
      quantityMessage: quantityError.hidden ? null : quantityError.textContent,
    }),
  };
}

function assertShows(view, { total = null, priceMessage = null, quantityMessage = null }, label = "") {
  assert.deepEqual(view, { total, priceMessage, quantityMessage }, label);
}

test("FR-4 S1 price 100 and quantity 3 show Total Amount: 300.00 and no message", () => {
  const page = buildPage();
  assertShows(page.calculate("100", "3"), { total: "Total Amount: 300.00" });
});

test("FR-5 S2 an empty price shows M-1 and no total", () => {
  const page = buildPage();
  assertShows(page.calculate("", "3"), { priceMessage: VALIDATION_MESSAGES["M-1"] });
});

test("FR-6 S3 an empty quantity shows M-2 and no total", () => {
  const page = buildPage();
  assertShows(page.calculate("100", ""), { quantityMessage: VALIDATION_MESSAGES["M-2"] });
});

test("FR-7 S4 a negative price -5 with quantity 3 shows M-3 and no total", () => {
  const page = buildPage();
  assertShows(page.calculate("-5", "3"), { priceMessage: VALIDATION_MESSAGES["M-3"] });
});

test("FR-8 S4 a negative quantity -3 with price 100 shows M-4 and no total", () => {
  const page = buildPage();
  assertShows(page.calculate("100", "-3"), { quantityMessage: VALIDATION_MESSAGES["M-4"] });
});

test("FR-8 S5 a decimal quantity 2.5 with price 100 shows M-4 and no total", () => {
  const page = buildPage();
  assertShows(page.calculate("100", "2.5"), { quantityMessage: VALIDATION_MESSAGES["M-4"] });
});

test("FR-16 S6 after 300.00, changing the quantity to 4 gives 400.00 and changing the price to 50 gives 150.00", () => {
  const quantityChanged = buildPage();
  assertShows(quantityChanged.calculate("100", "3"), { total: "Total Amount: 300.00" });
  assertShows(quantityChanged.calculate(undefined, "4"), { total: "Total Amount: 400.00" });
  const priceChanged = buildPage();
  assertShows(priceChanged.calculate("100", "3"), { total: "Total Amount: 300.00" });
  assertShows(priceChanged.calculate("50", undefined), { total: "Total Amount: 150.00" });
});

test("FR-16 N after 300.00, changing the quantity to 0 shows M-4 and the old total is gone", () => {
  const page = buildPage();
  assertShows(page.calculate("100", "3"), { total: "Total Amount: 300.00" });
  assertShows(page.calculate(undefined, "0"), { quantityMessage: VALIDATION_MESSAGES["M-4"] });
});

test("FR-4 N typing values without a click shows no total and no message", () => {
  const page = buildPage();
  page.type("100", "3");
  assertShows(page.view(), {});
  assert.equal(page.fakes[PAGE_IDS.totalOutput].textContent, "");
});

test("FR-4 B the smallest bill 0.01 times 1 shows Total Amount: 0.01", () => {
  const page = buildPage();
  assertShows(page.calculate("0.01", "1"), { total: "Total Amount: 0.01" });
});

test("FR-9 exact cents: 0.10 x 3 is 0.30, 19.99 x 3 is 59.97, 1000000.00 x 10000 is 10,000,000,000.00", () => {
  const page = buildPage();
  assertShows(page.calculate("0.10", "3"), { total: "Total Amount: 0.30" });
  assertShows(page.calculate("19.99", "3"), { total: "Total Amount: 59.97" });
  assertShows(page.calculate("1000000.00", "10000"), { total: "Total Amount: 10,000,000,000.00" });
});

test("FR-14 two decimals and thousands separators: 1.5 x 1, 333.33 x 3, 1000 x 1", () => {
  const page = buildPage();
  assertShows(page.calculate("1.5", "1"), { total: "Total Amount: 1.50" });
  assertShows(page.calculate("333.33", "3"), { total: "Total Amount: 999.99" });
  assertShows(page.calculate("1000", "1"), { total: "Total Amount: 1,000.00" });
});

// ---- Cross-cutting cases through createApp (T-27) ----

test("FR-11 both messages are shown together: abc / 2.5 gives M-3 and M-4, empty / empty gives M-1 and M-2, 1000000.01 / 10001 gives M-5 and M-6", () => {
  const cases = [
    [["abc", "2.5"], "M-3", "M-4"],
    [["", ""], "M-1", "M-2"],
    [["1000000.01", "10001"], "M-5", "M-6"],
  ];
  for (const [[price, quantity], priceId, quantityId] of cases) {
    const page = buildAppPage();
    assertShows(
      page.calculate(price, quantity),
      { priceMessage: VALIDATION_MESSAGES[priceId], quantityMessage: VALIDATION_MESSAGES[quantityId] },
      `${priceId}/${quantityId}`,
    );
  }
});

test("FR-12 a shown total is removed when the quantity becomes 2.5 and stays when nothing changes", () => {
  const page = buildAppPage();
  assertShows(page.calculate("100", "3"), { total: "Total Amount: 300.00" });
  page.click();
  assertShows(page.view(), { total: "Total Amount: 300.00" }, "unchanged inputs keep the total");
  const afterFailure = page.calculate(undefined, "2.5");
  assertShows(afterFailure, { quantityMessage: VALIDATION_MESSAGES["M-4"] });
  assert.equal(page.fakes[PAGE_IDS.totalOutput].textContent, "");
  assert.equal(page.fakes[PAGE_IDS.totalOutput].hidden, true);
});

test("FR-12 after a failure the next valid calculation shows the new total", () => {
  const page = buildAppPage();
  page.calculate("100", "3");
  page.calculate(undefined, "2.5");
  assertShows(page.calculate(undefined, "5"), { total: "Total Amount: 500.00" });
});

test("FR-13 fixing only the price removes M-3, keeps M-4 and shows no total; M-3 is not duplicated by a second click", () => {
  const page = buildAppPage();
  assertShows(page.calculate("abc", "2.5"), {
    priceMessage: VALIDATION_MESSAGES["M-3"],
    quantityMessage: VALIDATION_MESSAGES["M-4"],
  });
  assertShows(page.calculate("abc", undefined), {
    priceMessage: VALIDATION_MESSAGES["M-3"],
    quantityMessage: VALIDATION_MESSAGES["M-4"],
  }, "second click does not duplicate M-3");
  assert.equal(page.fakes[PAGE_IDS.priceError].textContent, VALIDATION_MESSAGES["M-3"]);
  assertShows(page.calculate("100", undefined), { quantityMessage: VALIDATION_MESSAGES["M-4"] });
  assert.equal(page.fakes[PAGE_IDS.priceInput].getAttribute("aria-invalid"), null);
  assert.equal(page.fakes[PAGE_IDS.quantityInput].getAttribute("aria-invalid"), "true");
});

test("FR-15 the typed values of both inputs are unchanged after success and after failure, including padded text", () => {
  const page = buildAppPage({ trapValue: true });
  page.type("  25.50  ", "  3  ");
  page.click();
  assert.equal(page.view().total, "Total Amount: 76.50");
  assert.equal(page.fakes[PAGE_IDS.priceInput].value, "  25.50  ");
  assert.equal(page.fakes[PAGE_IDS.quantityInput].value, "  3  ");
  page.type("  25.50  ", "2.5");
  page.click();
  assert.equal(page.view().quantityMessage, VALIDATION_MESSAGES["M-4"]);
  assert.equal(page.fakes[PAGE_IDS.priceInput].value, "  25.50  ");
  assert.equal(page.fakes[PAGE_IDS.quantityInput].value, "2.5");
  page.type("abc", "");
  page.click();
  assert.equal(page.fakes[PAGE_IDS.priceInput].value, "abc");
  assert.equal(page.fakes[PAGE_IDS.quantityInput].value, "");
});

test("FR-16 ten repeated clicks with unchanged inputs give the same display each time", () => {
  const successPage = buildAppPage();
  const successView = successPage.calculate("19.99", "3");
  for (let click = 0; click < 10; click += 1) {
    successPage.click();
    assert.deepEqual(successPage.view(), successView, `success click ${click + 1}`);
  }
  assertShows(successView, { total: "Total Amount: 59.97" });
  const failurePage = buildAppPage();
  const failureView = failurePage.calculate("abc", "");
  for (let click = 0; click < 10; click += 1) {
    failurePage.click();
    assert.deepEqual(failurePage.view(), failureView, `failure click ${click + 1}`);
  }
});

test("FR-10 repeated clicks write the total only into the one total element and look up no new element", () => {
  const page = buildAppPage();
  page.type("100", "3");
  const lookupsAfterStart = page.fakeDocument.requestedIds.length;
  for (let click = 0; click < 10; click += 1) page.click();
  assert.equal(page.fakeDocument.requestedIds.length, lookupsAfterStart);
  assert.equal(page.fakes[PAGE_IDS.totalOutput].textContent, "Total Amount: 300.00");
  for (const [id, element] of Object.entries(page.fakes)) {
    if (id === PAGE_IDS.totalOutput) continue;
    assert.equal(element.textContent.includes(TOTAL_PREFIX), false, id);
  }
  assert.equal(page.fakes[PAGE_IDS.priceError].textContent, "");
  assert.equal(page.fakes[PAGE_IDS.quantityError].textContent, "");
});

test("FR-17 right after createApp there is no total, no message, empty inputs and no Total Amount text", () => {
  const page = buildAppPage();
  assertShows(page.view(), {});
  for (const [id, element] of Object.entries(page.fakes)) {
    assert.equal(element.textContent.includes(TOTAL_PREFIX), false, id);
  }
  assert.equal(page.fakes[PAGE_IDS.totalOutput].textContent, "");
  assert.equal(page.fakes[PAGE_IDS.priceError].textContent, "");
  assert.equal(page.fakes[PAGE_IDS.quantityError].textContent, "");
  assert.equal(page.fakes[PAGE_IDS.priceInput].value, "");
  assert.equal(page.fakes[PAGE_IDS.quantityInput].value, "");
});
