import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { createApp } from "../src/app.js";
import { createFakeDocument, createPageFakes, PAGE_IDS } from "./fixtures/fake-dom.js";

const INDEX_HTML_PATH = fileURLToPath(new URL("../index.html", import.meta.url));
const ID_ATTRIBUTE = /\sid="([^"]+)"/g;

function idsInIndexHtml() {
  const html = readFileSync(INDEX_HTML_PATH, "utf8");
  return [...html.matchAll(ID_ATTRIBUTE)].map((match) => match[1]);
}

test("FR-3 with all six ids present exactly one click listener is bound to the button", () => {
  const fakes = createPageFakes();
  createApp(createFakeDocument(fakes));
  assert.equal(fakes[PAGE_IDS.calculateButton].listeners.length, 1);
  assert.equal(fakes[PAGE_IDS.calculateButton].listeners[0].type, "click");
  assert.equal(fakes[PAGE_IDS.priceInput].listeners.length, 0);
  assert.equal(fakes[PAGE_IDS.quantityInput].listeners.length, 0);
});

test("FR-17 at load no text or hidden state changes on any element", () => {
  const fakes = createPageFakes();
  createApp(createFakeDocument(fakes));
  for (const id of [PAGE_IDS.priceError, PAGE_IDS.quantityError, PAGE_IDS.totalOutput]) {
    assert.equal(fakes[id].textContent, "", id);
    assert.equal(fakes[id].hidden, true, id);
  }
  for (const id of [PAGE_IDS.priceInput, PAGE_IDS.quantityInput]) {
    assert.equal(fakes[id].value, "", id);
    assert.equal(fakes[id].getAttribute("aria-invalid"), null, id);
  }
});

test("NFR-6 a missing price-input throws 'Missing element: price-input'", () => {
  const fakes = createPageFakes();
  delete fakes[PAGE_IDS.priceInput];
  assert.throws(() => createApp(createFakeDocument(fakes)), new Error("Missing element: price-input"));
});

test("NFR-6 a missing total-output throws 'Missing element: total-output'", () => {
  const fakes = createPageFakes();
  delete fakes[PAGE_IDS.totalOutput];
  assert.throws(() => createApp(createFakeDocument(fakes)), new Error("Missing element: total-output"));
});

test("NFR-6 every one of the six ids, when missing, is named in the error", () => {
  for (const id of Object.values(PAGE_IDS)) {
    const fakes = createPageFakes();
    delete fakes[id];
    assert.throws(() => createApp(createFakeDocument(fakes)), new Error(`Missing element: ${id}`));
  }
});

test("FR-17 a failed lookup binds nothing and changes nothing", () => {
  const fakes = createPageFakes();
  delete fakes[PAGE_IDS.totalOutput];
  assert.throws(() => createApp(createFakeDocument(fakes)));
  assert.equal(fakes[PAGE_IDS.calculateButton].listeners.length, 0);
});

test("FR-3 the ids App asks for equal the id values in index.html", () => {
  const fakeDocument = createFakeDocument(createPageFakes());
  createApp(fakeDocument);
  const htmlIds = idsInIndexHtml();
  assert.equal(new Set(htmlIds).size, htmlIds.length, "ids in index.html are unique");
  assert.deepEqual([...new Set(fakeDocument.requestedIds)].sort(), [...htmlIds].sort());
});

test("NFR-9 importing src/app.js with no document global does not throw", async () => {
  assert.equal(typeof document, "undefined");
  await assert.doesNotReject(import("../src/app.js"));
});

test("FR-4 clicking the fake button after createApp shows the total for 100 and 3", () => {
  const fakes = createPageFakes();
  createApp(createFakeDocument(fakes));
  fakes[PAGE_IDS.priceInput].value = "100";
  fakes[PAGE_IDS.quantityInput].value = "3";
  fakes[PAGE_IDS.calculateButton].click();
  assert.equal(fakes[PAGE_IDS.totalOutput].textContent, "Total Amount: 300.00");
  assert.equal(fakes[PAGE_IDS.totalOutput].hidden, false);
  assert.equal(fakes[PAGE_IDS.priceError].hidden, true);
  assert.equal(fakes[PAGE_IDS.quantityError].hidden, true);
});

test("FR-11 clicking with both inputs empty shows both messages and no total", () => {
  const fakes = createPageFakes();
  createApp(createFakeDocument(fakes));
  fakes[PAGE_IDS.calculateButton].click();
  assert.equal(fakes[PAGE_IDS.priceError].hidden, false);
  assert.equal(fakes[PAGE_IDS.quantityError].hidden, false);
  assert.equal(fakes[PAGE_IDS.totalOutput].hidden, true);
});
