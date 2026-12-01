// Minimal fake DOM for renderer, controller and app tests (NFR-7, NFR-12).
// Fake data only; this file imports nothing from src/ and is not a test file (no `.test.js` suffix).

export const PAGE_IDS = Object.freeze({
  priceInput: "price-input",
  quantityInput: "quantity-input",
  calculateButton: "calculate-button",
  priceError: "price-error",
  quantityError: "quantity-error",
  totalOutput: "total-output",
});

function trap(name) {
  return () => {
    throw new Error(`Forbidden DOM API used: ${name}`);
  };
}

/** Builds a fake element. Any use of HTML-parsing or node-insertion APIs throws, so it fails the test. */
export function createFakeElement({ value = "", textContent = "", hidden = false, trapValue = false } = {}) {
  const attributes = new Map();
  const listeners = [];
  let currentValue = value;
  const element = {
    textContent,
    hidden,
    listeners,
    attributes,
    setAttribute(name, attributeValue) {
      attributes.set(name, String(attributeValue));
    },
    removeAttribute(name) {
      attributes.delete(name);
    },
    getAttribute(name) {
      return attributes.has(name) ? attributes.get(name) : null;
    },
    addEventListener(type, listener) {
      listeners.push({ type, listener });
    },
    click() {
      for (const entry of [...listeners]) {
        if (entry.type === "click") entry.listener({ type: "click" });
      }
    },
    /** Test setup: changes the value without going through the (possibly trapped) setter. */
    presetValue(newValue) {
      currentValue = newValue;
    },
  };
  Object.defineProperty(element, "value", {
    enumerable: true,
    get: () => currentValue,
    set(newValue) {
      if (trapValue) throw new Error("Forbidden write to input value (FR-15)");
      currentValue = newValue;
    },
  });
  for (const name of ["innerHTML", "outerHTML"]) {
    Object.defineProperty(element, name, { get: trap(name), set: trap(name), enumerable: true });
  }
  for (const name of ["insertAdjacentHTML", "appendChild", "append", "replaceChildren"]) {
    element[name] = trap(name);
  }
  return element;
}

/** Builds a fake document that records every id asked for and returns `null` for unknown ids. */
export function createFakeDocument(elementsById) {
  const requestedIds = [];
  return {
    requestedIds,
    getElementById(id) {
      requestedIds.push(id);
      return Object.hasOwn(elementsById, id) ? elementsById[id] : null;
    },
  };
}

/** Builds the six page elements in the state of a freshly loaded page (results empty and hidden, FR-17). */
export function createPageFakes({ trapValue = false } = {}) {
  return {
    [PAGE_IDS.priceInput]: createFakeElement({ trapValue }),
    [PAGE_IDS.quantityInput]: createFakeElement({ trapValue }),
    [PAGE_IDS.calculateButton]: createFakeElement(),
    [PAGE_IDS.priceError]: createFakeElement({ hidden: true }),
    [PAGE_IDS.quantityError]: createFakeElement({ hidden: true }),
    [PAGE_IDS.totalOutput]: createFakeElement({ hidden: true }),
  };
}
