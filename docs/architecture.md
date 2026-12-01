# Architecture — Calculate Total Bill

Based on: docs/requirements.md v1   Version: 1   Status: Approved

## 1. Context & Goals

A single-page, browser-only billing calculator. The user types an item price and a quantity, selects **Calculate Total**, and sees `Total Amount: <n>` or a validation message next to each bad input. There is no backend, database, network call, or storage (A-16, NFR-8, NFR-9). The workspace has no source code yet (greenfield), so this design follows the repository conventions: ES-module JavaScript, Node ≥ 20, no runtime dependencies, `node --test`, `src/app.js` as composition root, dependencies injected, rules separate from DOM code, user text only through `textContent`.

Top drivers:

| Driver | Why it shapes the design |
|--------|--------------------------|
| FR-9, FR-14, NFR-5, NFR-10 | Exact money arithmetic and locale-independent output: integer minor units, no floating point, hand-written formatting |
| FR-5 to FR-8, FR-11, NFR-3 | Strict string validation (rules R-1 to R-6) with one owner for the six exact messages (M-1 to M-6) |
| FR-12, FR-13, FR-15, FR-16, FR-17 | Stateless controller plus a renderer that always shows a consistent total or messages, and never touches the typed values |
| NFR-12 | Rules are pure functions with no DOM, so they run under `node --test` |
| NFR-7, NFR-8, NFR-9 | `textContent` only, no network or storage API, no `eval`, enforced by a Content-Security-Policy and by source-scan tests |
| NFR-4, NFR-11, NFR-13 | Plain responsive CSS, native controls, no build step, static files only |

## 2. Technology Choices

| # | Concern | Options considered | Decision | Rationale (FR/NFR ids) |
|---|---------|--------------------|----------|------------------------|
| T-1 | UI / runtime approach | (a) Plain HTML + one CSS file + native ES modules, no build. (b) Bundler (Vite/esbuild) producing one script. (c) UI framework (React/Vue). (d) One HTML file with a single inline script. | **(a)** | The UI is 2 inputs, 1 button, 1 total (NFR-1). (b) and (c) add dependencies and a build step for no requirement (NFR-11 asks for no build-time server). (d) would make the rules untestable in Node (NFR-12). (a) matches the repository conventions and lets Node tests import the same modules the browser loads. |
| T-2 | How the page is opened locally | (a) Open `index.html` through `file://`. (b) Tiny dependency-free Node static server script (`scripts/serve.mjs`, `node:http`). (c) External tool (`npx serve`, `python -m http.server`). (d) Bundle to a classic script that works from `file://`. | **(b)** | Browsers block `<script type="module">` over `file://` (opaque origin, CORS) in Chromium and often in others, so (a) is unreliable (NFR-11). (c) relies on tools that are not pinned in the repository. (d) reintroduces a build step. (b) is about 60 lines, uses the standard library, binds to `127.0.0.1`, and serves only an allow-list (section 8). For real hosting, any static file host works, so no application server is needed (see risk R-1). |
| T-3 | Exact money arithmetic | (a) `Number` with floats (`0.1 * 3`). (b) `Number` integer cents (exact only because totals stay below 2^53). (c) `BigInt` integer cents. (d) Decimal library (decimal.js and similar). | **(c)** | FR-9 forbids floating-point error (`0.10 × 3` must be `0.30`). (a) fails FR-9. (b) is exact today, but its correctness depends on the limits in A-4, which are still open (O-3), and on a hidden bound. (d) adds a dependency (NFR-12 and the repository rule: no runtime dependencies). (c) is built in to Node ≥ 20 and all browsers in NFR-11, and is exact by construction. Max total is `100,000,000 cents × 10,000 = 1e12` cents. |
| T-4 | Number parsing and validation | (a) `Number(text)` / `parseFloat` then range-check. (b) Regex over the trimmed raw string, then integer conversion. (c) `<input type="number">` browser validation. | **(b)** | A-6 and R-1/R-4 reject `1e3`, `+5`, `5.`, `.5`, `0x10`, `Infinity`, `NaN`, `1,000`, non-ASCII digits. `Number()` accepts most of these (FR-7, FR-8). (c) hides the raw text, strips or blanks invalid input, differs by browser, and conflicts with FR-1/FR-2 (text input). The regexes `^[0-9]+(\.[0-9]{1,2})?$` and `^[0-9]+$` have no nested quantifiers, so run time is linear (NFR-2, NFR-6). |
| T-5 | Output formatting | (a) `Number.prototype.toLocaleString()` with the browser locale. (b) `Intl.NumberFormat('en-US')` fed a float. (c) Manual formatting of the integer-cents string: pad, split, group with `,`. | **(c)** | FR-14 and A-7 require `.` and `,` whatever the browser locale. (a) fails this. (b) needs a `Number`, which brings floats back, and depends on ICU data. (c) is about 8 lines, deterministic, locale- and ICU-independent (FR-14, NFR-5, NFR-10). |
| T-6 | Validation trigger | (a) Only when the button is activated. (b) Also on `input`/`blur` (live validation). | **(a)** | A-10 and FR-4: the total is shown after the click. Live validation would show messages before the user finishes typing and adds states with no requirement. |
| T-7 | Where messages and limits live | (a) Strings and numbers inline in validator and renderer. (b) One `ValidationMessages` module for texts (M-1 to M-6); limits as named constants in `InputValidator`; a test asserts that the limit text in M-5/M-6 matches the limits. (c) Build messages from limits at run time. | **(b)** | DRY: one owner per rule (FR-11, NFR-3). (c) would make the exact texts (A-1) harder to read and would make `ValidationMessages` depend on the formatter. The test keeps the two in sync without a dependency. |
| T-8 | CSS and accessibility approach | (a) One hand-written mobile-first CSS file using `rem`, native form controls, and ARIA only where native HTML is not enough. (b) CSS framework (Bootstrap/Tailwind). (c) CSS-in-JS. | **(a)** | NFR-4 needs a single column that works from 320 px to 1920 px; no framework is needed. Native `<label for>`, `<button type="button">`, and visible `:focus-visible` outline give NFR-1 and NFR-13 for free. Details in section 6.3. |
| T-9 | Showing messages to assistive technology | (a) `role="alert"` on each message element plus `aria-describedby` and `aria-invalid` on the input. (b) Native `title` or colour change only. | **(a)** | NFR-3 requires messages exposed as an alert or as the input's description; (a) does both. Colour is never the only signal because the message text is always shown. |
| T-10 | Test runner and discovery | (a) `node:test` + `node:assert/strict`, run by `node --test` with no path argument. (b) Jest/Vitest. (c) Playwright/Selenium for browser tests. | **(a)** for all automated tests; browser checks are manual (section 9) | Repository rule: no dependencies, `node:test` only. On Node 20, `node --test` with no arguments finds every `*.test.js` file and skips `tests/fixtures/` because those files are not named `*.test.js`. A directory argument on Node 20 would also run fixtures; shell globs are not expanded by `cmd.exe`. (c) is reference-only in this repository (testing instructions). |
| T-11 | Pattern use | Considered Strategy (per-field rules), Observer (state changes), State machine, Factory. | **None** | Two fixed fields, no shared state, one direct caller per call. Dependency injection of DOM elements is the only pattern used; its problem: tests need fake elements (NFR-12). |

## 3. Component Diagram

```mermaid
flowchart LR
  subgraph Browser["Browser page: no network, no storage"]
    HTML["index.html"]
    CSS["styles.css"]
    APP["App (src/app.js)"]
    CTRL["BillController"]
    REND["BillRenderer"]
    VAL["InputValidator"]
    MSG["ValidationMessages"]
    CALC["BillCalculator"]
    FMT["MoneyFormatter"]
  end
  subgraph Tooling["Local tooling: not part of the page"]
    SRV["StaticServer (scripts/serve.mjs)"]
    TESTS["Test suite (tests/)"]
  end
  HTML -->|"links"| CSS
  HTML -->|"loads module"| APP
  APP -->|"creates and wires"| CTRL
  APP -->|"creates"| REND
  CTRL -->|"validatePrice, validateQuantity"| VAL
  VAL -->|"message text"| MSG
  CTRL -->|"calculateTotalCents"| CALC
  CTRL -->|"formatCents"| FMT
  CTRL -->|"showTotal, showErrors"| REND
  SRV -. "serves files" .-> HTML
  TESTS -. "imports modules, reads files" .-> CTRL
```

Dependency direction: `index.html` → `App` → `BillController` → (`InputValidator` → `ValidationMessages`, `BillCalculator`, `MoneyFormatter`) and the injected `BillRenderer`. `InputValidator`, `BillCalculator`, `MoneyFormatter` and `ValidationMessages` import nothing from the DOM or from other components except `ValidationMessages`. `BillRenderer` imports nothing from the domain. There are no cycles.

## 4. Components & Responsibilities

Component names are the module and class names in code (kebab-case file, PascalCase class).

| Component | Responsibility (one sentence) | Inputs | Outputs | Covers (FR/NFR) |
|-----------|-------------------------------|--------|---------|-----------------|
| `index.html` | Static markup: 2 labelled text inputs, 1 button, 1 total area, 2 message areas, all result areas empty and `hidden`; Content-Security-Policy meta tag; viewport meta tag. | Nothing | The page structure | FR-1, FR-2, FR-3, FR-10, FR-17, NFR-1, NFR-3, NFR-4, NFR-7, NFR-8, NFR-13 |
| `styles.css` | Responsive, readable, keyboard-visible presentation in one file. | Nothing | Layout and focus styles | NFR-1, NFR-4, NFR-5, NFR-13 |
| `App` (`src/app.js`) | Composition root: looks up the 6 page elements by id, builds `BillRenderer` and `BillController`, calls `bind()`. Throws one clear error naming the missing element id if the markup is wrong. | `document` (global, read only here) | A bound page | FR-3, FR-17, NFR-6, NFR-8, NFR-9 |
| `BillController` (`src/bill-controller.js`) | On each click, reads both input values, validates both, and either calculates and formats the total or collects the messages, then calls the renderer. Holds no state. | `{ priceInput, quantityInput, calculateButton, renderer }` | Calls `renderer.showTotal(text)` or `renderer.showErrors({ priceMessage, quantityMessage })`; never writes to the inputs | FR-4, FR-10, FR-15, FR-16, NFR-2, NFR-6, NFR-9, NFR-10, NFR-12 |
| `InputValidator` (`src/input-validator.js`) | Applies R-1 to R-6 to one raw string and returns a result; owns `MAX_PRICE_CENTS` and `MAX_QUANTITY`. | Raw string (any value; non-strings are treated as empty) | `{ isValid: true, value }` (price in cents as `BigInt`, quantity as `BigInt`) or `{ isValid: false, messageId, message }` | FR-5, FR-6, FR-7, FR-8, NFR-6, NFR-9, NFR-12 |
| `ValidationMessages` (`src/validation-messages.js`) | Single owner of the exact texts M-1 to M-6. | Nothing | Frozen object `VALIDATION_MESSAGES` keyed `M-1` to `M-6` | FR-11, NFR-3 |
| `BillCalculator` (`src/bill-calculator.js`) | Computes Total Amount = Item Price × Quantity in integer cents. Throws `TypeError` for non-`BigInt` arguments (programmer error). | `priceCents` (`BigInt`), `quantity` (`BigInt`) | Total in cents (`BigInt`) | FR-9, NFR-10, NFR-12 |
| `MoneyFormatter` (`src/money-formatter.js`) | Turns integer cents into `1,234.50` style text: `.` decimals, `,` groups, exactly 2 decimals, no locale. | Cents (`BigInt`) | String such as `300.00` | FR-14, NFR-5, NFR-12 |
| `BillRenderer` (`src/bill-renderer.js`) | Owns every visible change: sets the total text (`Total Amount: ` + formatted text), sets or clears each message, toggles `hidden`, sets `aria-invalid`. Uses `textContent` only. | `{ priceInput, quantityInput, priceErrorElement, quantityErrorElement, totalElement }` | DOM updates | FR-10, FR-11, FR-12, FR-13, FR-14, FR-15, FR-17, NFR-3, NFR-7 |
| `StaticServer` (`scripts/serve.mjs`) | Serves the page files to `127.0.0.1` for local use so ES modules load; allow-list only; GET/HEAD only. Exports `createRequestHandler` for tests. | CLI `--port <1-65535>` (default 8080) | HTTP responses | NFR-11, NFR-8 |
| Test suite (`tests/`) | Hermetic `node:test` tests of rules, controller, renderer, scenarios, source scans and the server. | Source files, fixtures | Pass/fail | NFR-12 (and the verification of every other requirement, section 9) |

Interfaces in short:

- `validatePrice(raw)` and `validateQuantity(raw)` are pure functions. Both trim the string (JavaScript `trim()`, which removes all Unicode whitespace) and then apply: empty check → format and positivity → maximum.
- `calculateTotalCents(priceCents, quantity)` returns `priceCents * quantity`.
- `formatCents(cents)` returns the digits string; the label `Total Amount: ` belongs to the renderer (presentation).
- `BillController.bind()` adds one `click` listener to the button; `handleCalculateClick()` is public so tests can call it directly.

## 5. Data Flow

### 5.1 Main flow: successful calculation (Scenario 1, FR-4, FR-9, FR-10, FR-14)

```mermaid
sequenceDiagram
  actor User
  participant Btn as Calculate button
  participant Ctrl as BillController
  participant Val as InputValidator
  participant Calc as BillCalculator
  participant Fmt as MoneyFormatter
  participant Rend as BillRenderer
  User->>Btn: types 100 and 3, then clicks
  Btn->>Ctrl: click event
  Ctrl->>Val: validatePrice("100")
  Val-->>Ctrl: isValid true, value 10000n
  Ctrl->>Val: validateQuantity("3")
  Val-->>Ctrl: isValid true, value 3n
  Ctrl->>Calc: calculateTotalCents(10000n, 3n)
  Calc-->>Ctrl: 30000n
  Ctrl->>Fmt: formatCents(30000n)
  Fmt-->>Ctrl: "300.00"
  Ctrl->>Rend: showTotal("300.00")
  Rend-->>User: shows "Total Amount: 300.00", clears all messages
```

The controller always validates both inputs (no short circuit) so that both messages can be shown together (FR-11, A-11). The inputs are only read, never written (FR-15).

### 5.2 Validation decision per input (FR-5 to FR-8, R-1 to R-6)

```mermaid
flowchart TD
  A["raw value"] --> B["trim"]
  B --> C{"empty?"}
  C -->|"yes"| D["price: M-1, quantity: M-2"]
  C -->|"no"| E{"matches format regex?"}
  E -->|"no"| F["price: M-3, quantity: M-4"]
  E -->|"yes"| G{"value is zero?"}
  G -->|"yes"| F
  G -->|"no"| H{"above maximum?"}
  H -->|"yes"| I["price: M-5, quantity: M-6"]
  H -->|"no"| J["valid: value as BigInt"]
```

Price format regex: `^[0-9]+(\.[0-9]{1,2})?$`. Quantity format regex: `^[0-9]+$`. The whole part is stripped of leading zeros and its digit count is compared with the digit count of the maximum's whole part first. A longer value is "above the maximum" without any `BigInt` conversion, so the cost does not grow with a very long paste (NFR-2). Only then is the value converted and compared.

### 5.3 Failure flow: one or both inputs invalid (Scenarios 2 to 5, FR-5 to FR-8, FR-11, FR-12)

```mermaid
sequenceDiagram
  actor User
  participant Ctrl as BillController
  participant Val as InputValidator
  participant Rend as BillRenderer
  User->>Ctrl: click (price "abc", quantity "2.5")
  Ctrl->>Val: validatePrice("abc")
  Val-->>Ctrl: isValid false, M-3 and its text
  Ctrl->>Val: validateQuantity("2.5")
  Val-->>Ctrl: isValid false, M-4 and its text
  Note over Ctrl: BillCalculator and MoneyFormatter are not called
  Ctrl->>Rend: showErrors(priceMessage M-3, quantityMessage M-4)
  Rend-->>User: shows M-3 and M-4 next to their inputs, hides and clears the total, inputs keep their text
```

Each failure path ends the same way: no calculation, previous total removed, typed text kept.

| Path | Example input (price / quantity) | Validator result | Renderer call | Visible result |
|------|----------------------------------|------------------|---------------|----------------|
| F-1 Empty price (Scenario 2) | `` / `3` | price M-1; quantity valid | `showErrors({ priceMessage: M-1, quantityMessage: null })` | M-1 next to price, no total |
| F-2 Empty quantity (Scenario 3) | `100` / `` | price valid; quantity M-2 | `showErrors({ null, M-2 })` | M-2 next to quantity, no total |
| F-3 Negative (Scenario 4) | `-5` / `3`, or `100` / `-3` | price M-3, or quantity M-4 | `showErrors(...)` | M-3 or M-4, no total |
| F-4 Decimal quantity (Scenario 5) | `100` / `2.5` | quantity M-4 | `showErrors({ null, M-4 })` | M-4, no total |
| F-5 Over maximum | `1000000.01` / `1`, `100` / `10001` | price M-5, or quantity M-6 | `showErrors(...)` | M-5 or M-6, no total |
| F-6 Both invalid | `abc` / `2.5`, `` / ``, `1000000.01` / `10001` | M-3+M-4, M-1+M-2, M-5+M-6 | `showErrors({ both })` | Both messages, no total |
| F-7 Other malformed text | `1e3`, `+5`, `5.`, `.5`, `1,000`, `Infinity`, `NaN`, `1 0`, `10.999`, `0`, `0.00`, `0.001`; quantity `3.0`, `0x10`, `٣`, `0` | M-3 / M-4 | `showErrors(...)` | M-3 / M-4, no total |
| F-8 Huge or non-string input | 10,000 characters; 1,000 digits; non-string value | Same rules; huge digit strings give M-5/M-6 (M-3/M-4 if not digits); a non-string is treated as empty (M-1/M-2) | `showErrors(...)` | No exception; page keeps working |

### 5.4 Recalculation after a failure (Scenario 6, FR-12, FR-13, FR-16)

```mermaid
sequenceDiagram
  actor User
  participant Ctrl as BillController
  participant Rend as BillRenderer
  User->>Ctrl: click (100, 3)
  Ctrl->>Rend: showTotal("300.00")
  User->>Ctrl: changes quantity to 2.5, click
  Ctrl->>Rend: showErrors(null, M-4)
  Rend-->>User: total removed, M-4 shown (FR-12)
  User->>Ctrl: changes quantity to 4, click
  Ctrl->>Rend: showTotal("400.00")
  Rend-->>User: M-4 removed, "Total Amount: 400.00" shown (FR-13, FR-16)
```

There is no state between clicks. Every click re-reads both inputs, so the same inputs always give the same output, in any order of valid and invalid attempts (NFR-10). Clicking twice quickly updates the same total element, so no duplicate result element appears (FR-10).

### 5.5 Flows that do not apply

API failure, missing file, empty repository, and partial data (`Not Found`) do not apply: there is no backend, file input, or repository, and no value comes from outside the two inputs (requirements section 4, section 5.5). No data is ever missing in a way that needs a `Not Found` marker.

## 6. Data Model / File Formats

### 6.1 Values

| Value | Representation | Range | Source of truth |
|-------|----------------|-------|-----------------|
| Price | `BigInt` cents: `whole × 100 + fraction` (fraction padded on the right to 2 digits, so `5.5` → `550n`) | `1n` to `MAX_PRICE_CENTS = 100000000n` (R-2, R-3) | `InputValidator` |
| Quantity | `BigInt` whole number | `1n` to `MAX_QUANTITY = 10000n` (R-5, R-6) | `InputValidator` |
| Total | `BigInt` cents | up to `1000000000000n` (`10,000,000,000.00`) | `BillCalculator` |
| Display text | `"Total Amount: " + formatCents(total)`, pattern `^Total Amount: \d{1,3}(,\d{3})*\.\d{2}$` | | `BillRenderer`, `MoneyFormatter` |

`formatCents`: `digits = cents.toString().padStart(3, "0")`; `whole = digits.slice(0, -2)`; `fraction = digits.slice(-2)`; group `whole` with a regex that inserts `,` every 3 digits from the right; return `whole + "." + fraction`.

### 6.2 Message catalogue (owned by `ValidationMessages`)

| ID | Exact text |
|----|-----------|
| M-1 | `Enter the item price.` |
| M-2 | `Enter the item quantity.` |
| M-3 | `Item price must be a number greater than 0 with up to 2 decimal places.` |
| M-4 | `Item quantity must be a whole number greater than 0.` |
| M-5 | `Item price must not exceed 1,000,000.00.` |
| M-6 | `Item quantity must not exceed 10,000.` |

### 6.3 Page structure, accessibility and CSS (NFR-1, NFR-3, NFR-4, NFR-13)

Markup (element ids are the contract with `App`):

| Element | id | Notes |
|---------|----|-------|
| `<input type="text" inputmode="decimal" autocomplete="off">` + `<label for="price-input">Item price</label>` | `price-input` | `aria-describedby="price-error"`; empty on load (FR-1) |
| `<input type="text" inputmode="numeric" autocomplete="off">` + `<label for="quantity-input">Item quantity</label>` | `quantity-input` | `aria-describedby="quantity-error"`; empty on load (FR-2) |
| `<button type="button">Calculate Total</button>` | `calculate-button` | `type="button"` and no `<form>`: no submit, no reload (FR-10); Enter or Space on the focused button fires `click` natively (FR-3, NFR-13) |
| `<p role="alert" hidden>` | `price-error`, `quantity-error` | Empty and `hidden` on load (FR-17); at most 2 message areas (NFR-1) |
| `<p role="status" hidden>` | `total-output` | Empty and `hidden` on load; the only total area (FR-17, NFR-1) |

`inputmode` only selects the mobile keyboard; it does not restrict what can be typed, so the validators still see every character (A-6).

CSS rules (hand-written, one file, mobile first):

- `<meta name="viewport" content="width=device-width, initial-scale=1">`; `box-sizing: border-box`; a single column with `max-width: 32rem` and `width: 100%` plus side padding, so there is no horizontal scrolling from 320 px to 1920 px.
- Inputs, button, labels, messages and total use `font-size: 1rem` or larger (≥ 16 CSS px); inputs and button have `min-height: 2.75rem` (44 px) and the button `min-width: 2.75rem` and `width: 100%` on narrow screens.
- Messages and total use `overflow-wrap: anywhere` so long text wraps instead of clipping.
- `[hidden] { display: none }` is declared explicitly, so author `display` rules cannot reveal an empty area.
- Visible focus: `:focus-visible { outline: 3px solid <high-contrast colour>; outline-offset: 2px }`; no rule removes the outline without a replacement (NFR-13).
- Message text colour has at least 4.5:1 contrast on the background; the text itself carries the meaning, not only the colour (NFR-3).
- System font stack, no web fonts, no external CSS (NFR-8).

### 6.4 Files and configuration

- No file is read or written by the page. No `localStorage`, `sessionStorage`, cookies, or IndexedDB (NFR-9).
- No environment variables are read anywhere, so no `.env.example` is created (the security rule applies only when env vars exist). Server port comes from the `--port` CLI argument.
- `package.json`: `"private": true`, `"type": "module"`, `"engines": { "node": ">=20" }`, scripts `test` = `node --test` and `start` = `node scripts/serve.mjs`; no `dependencies` or `devDependencies`, so no lock file is needed.

## 7. Error Handling Strategy

| Failure | Detection | User-facing message | State after failure | Recovery |
|---------|-----------|---------------------|---------------------|----------|
| Price empty or whitespace (FR-5) | `InputValidator`: empty after `trim()` | M-1 | Total removed, inputs unchanged | Fix input, click again |
| Quantity empty or whitespace (FR-6) | Same | M-2 | Same | Same |
| Price not a valid positive number (FR-7) | Format regex fails, or value is zero | M-3 | Same | Same |
| Quantity not a valid positive whole number (FR-8) | Format regex fails, or value is zero | M-4 | Same | Same |
| Price above maximum | Digit count or value above `MAX_PRICE_CENTS` | M-5 | Same | Same |
| Quantity above maximum | Digit count or value above `MAX_QUANTITY` | M-6 | Same | Same |
| Both inputs invalid (FR-11) | Both validators run on every click | Both messages | Same | Fix either input; a message disappears as soon as its input passes (FR-13) |
| Non-string value reaches a validator | `typeof raw !== "string"` | Treated as empty: M-1 or M-2 | Same | Not reachable from real inputs; defensive boundary check |
| Missing element in the markup | `App` lookup by id returns `null` | None in the page; a thrown `Error("Missing element: <id>")` in the console | Page not bound; no calculation | Developer fixes the markup. This is a programmer error and is not hidden. |
| Wrong argument types to `BillCalculator` | `typeof` check | `TypeError`, console only | Not reachable: the controller only passes validated `BigInt` values | Programmer fix |
| `StaticServer` bad request | Path not on the allow-list; method not GET/HEAD; invalid `--port` | `404`, `405`, or a CLI message and exit code 1; plain text, never a stack trace or a path | Server keeps running (or exits for a bad port or a port in use) | Use a valid path or port |

Rules:

- Expected failures are returned as result objects (`{ isValid: false, ... }`), not exceptions. Nothing in the validation path can throw: the regex runs on a string, and `BigInt` is called only on strings that already matched digits-only patterns.
- Messages are the six constants in `ValidationMessages`. Each is ≤ 80 characters, names the field, states the rule, and contains no technical term (NFR-3). The renderer never builds message text.
- `console.log` of user data is not used. No error object is shown in the page.
- Atomic display: the renderer receives either a total or messages, never both, and each call fully replaces the previous visible state (FR-12, FR-13).

## 8. Security Considerations

| Topic | Design |
|-------|--------|
| Secrets | None needed. No tokens, keys, or credentials exist in code, fixtures, output or logs (NFR-8). The secret-leak test seeds a fake token (`ghp_FAKE…`) in `process.env` and in the input values, and checks it never appears in rendered output or console output. |
| Input validation | All input is validated at the boundary (`InputValidator`) against R-1 to R-6 before any arithmetic (NFR-9). Order: type, empty, format, zero, maximum. Linear-time regexes; digit-count pre-check for huge input. |
| XSS | User text is never written to the DOM: messages are constants, the total comes from `BigInt` digits. As defence in depth, the renderer uses only `textContent`, and a test fails the build if `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `eval`, or `new Function` appears in `src/` or `index.html` (NFR-7). |
| Content-Security-Policy | A `<meta http-equiv="Content-Security-Policy">` in `index.html`: `default-src 'none'; script-src 'self'; style-src 'self'; img-src data:; connect-src 'none'; base-uri 'none'; form-action 'none'`. The browser then refuses inline scripts, `eval`, and any network request (NFR-7, NFR-8). `img-src data:` allows the `data:,` favicon that prevents a 404 console error (NFR-6). `frame-ancestors` cannot be set in a meta tag and is not needed. |
| No network, no storage | No `fetch`, `XMLHttpRequest`, `WebSocket`, `sendBeacon`, `localStorage`, `sessionStorage`, `document.cookie`, or `indexedDB` in `src/`; checked by a source-scan test (NFR-8, NFR-9). No external URL (`http://`, `https://`) in `index.html` or `styles.css`. |
| Dependency policy | Zero runtime and dev dependencies. A future dependency needs a written reason and a pinned version. `npm audit` has nothing to audit and is reported as such in verification. |
| Least privilege (`StaticServer`) | Binds to `127.0.0.1` only; GET and HEAD only; serves only an allow-list matched on the raw URL path: `/`, `/index.html`, `/styles.css`, and `/src/<kebab-name>.js`. Any `%`, `..`, `\`, or other path gets `404`, so no user text becomes a file-system path. `tests/`, `docs/`, `scripts/`, and `package.json` are never served. Responses carry `X-Content-Type-Options: nosniff`. |
| Logging | The server prints the address it listens on. It logs no request headers or bodies. The page logs nothing. |

## 9. Testing Strategy

All automated tests use `node:test` and `node:assert/strict`, are hermetic (no network, clock, randomness, or machine paths), and run with `npm test` (`node --test`). Test names start with the requirement ID, for example `FR-9 price 0.10 times 3 is exactly 0.30`. Message texts and limits are imported from source in most tests, and the literal text of M-1 to M-6, the limits, and `Total Amount: 300.00` are asserted once each to pin the contract.

### 9.1 Test files

| File | Level | What it checks | Requirements |
|------|-------|----------------|--------------|
| `tests/validation-messages.test.js` | Unit | Exact literals of M-1 to M-6; each ≤ 80 chars; M-1/M-3/M-5 mention `price`, M-2/M-4/M-6 mention `quantity`; no technical term; M-5 and M-6 texts match `MAX_PRICE_CENTS` and `MAX_QUANTITY` formatted with `MoneyFormatter` | FR-11, NFR-3 |
| `tests/input-validator.test.js` | Unit | Every P, N, B case for price (R-1 to R-3) and quantity (R-4 to R-6) from FR-5 to FR-8: empty and whitespace, `-5`, `abc`, `1e3`, `Infinity`, `NaN`, `1,000`, `+5`, `5.`, `.5`, `1 0`, `10.999`, `0`, `0.00`, `0.001`, `0.01`, `1000000`, `1000000.00`, `1000000.01`, a 1,000-digit price, `  25.50  `; quantity `2.5`, `3.0`, `0x10`, `٣`, `007`, `0`, `1`, `10000`, `10001`; precedence of M-3/M-4 over M-5/M-6; non-string input; returned `BigInt` values | FR-5, FR-6, FR-7, FR-8, NFR-9, NFR-12 |
| `tests/bill-calculator.test.js` | Unit | `19.99 × 3 = 59.97`, `0.10 × 3 = 0.30` (as cents), `1000000.00 × 10000 = 10,000,000,000.00`, `0.01 × 1`; `TypeError` for non-`BigInt` | FR-9, NFR-12 |
| `tests/money-formatter.test.js` | Unit | `300.00`, `0.01`, `1.50`, `999.99`, `1,000.00`, `1,000,000.00`, `10,000,000,000.00`; locale independence (run with `toLocaleString` stubbed to a comma-decimal result; output unchanged); the NFR-5 regex over ≥ 10 samples | FR-14, NFR-5, NFR-12 |
| `tests/bill-renderer.test.js` | Unit (fake elements) | `showTotal` sets `Total Amount: …`, un-hides, clears both messages and `aria-invalid`; `showErrors` clears and hides the total, sets or clears each message independently; one total element reused; initial state untouched; assignment to `innerHTML` on a fake element throws (trap), so any use fails the test; hostile text such as `<img src=x onerror=alert(1)>` is stored as text only | FR-10, FR-11, FR-12, FR-13, FR-14, FR-17, NFR-3, NFR-7 |
| `tests/bill-controller.test.js` | Unit (fake elements, fake renderer) | Calls validators on both inputs every click; no calculation on any failure; renderer called once with the right arguments; input `value` never assigned (FR-15, with a trap setter); `bind()` adds exactly one click listener; no click means no renderer call | FR-4, FR-10, FR-15, FR-16, NFR-12 |
| `tests/scenarios.integration.test.js` | Integration (real controller, validator, calculator, formatter, renderer on fake elements) | The six source scenarios end to end with exact displayed text and messages: S1 `100 × 3` → `Total Amount: 300.00`; S2 empty price → M-1; S3 empty quantity → M-2; S4 `-5` or `-3` → M-3 / M-4; S5 `2.5` → M-4; S6 change then click again → new total. Also FR-12 (stale total removed), FR-13 (`M-3` and `M-4`, fix only price → `M-3` removed, `M-4` stays), FR-15 (inputs unchanged), FR-16 (10 repeated clicks), FR-17 (initial state) | FR-4 to FR-17 |
| `tests/nfr-reliability.test.js` | Integration | NFR-2: the click-to-display path takes ≤ 100 ms (measured with `performance.now()`) for `1000000.00 × 10000`, a 1,000-digit input, and a 10,000-character input; NFR-6: every invalid input in the FR-5 to FR-8 lists and a 10,000-character string in each field cause no exception and the next valid calculation is correct; NFR-10: 100 repeated runs give identical output, in mixed valid and invalid order; secret-leak test with a fake `ghp_FAKE…` token in `process.env` and in the inputs | NFR-2, NFR-6, NFR-8, NFR-10 |
| `tests/nfr-static-checks.test.js` | Source scan (reads `index.html`, `styles.css`, `src/*.js` as text) | NFR-1: exactly 2 `<input`, 1 `<button`, 1 total element, ≤ 2 message elements, each input has a `<label for>` with the matching id; FR-1, FR-2, FR-3: label and button texts, no `value` attribute, `type="button"`, no `<form>`; NFR-7: no `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `eval`, `new Function`; NFR-8: no `fetch`, `XMLHttpRequest`, `WebSocket`, `sendBeacon`, no `http://` or `https://` in page files, secret patterns (`ghp_`, `AKIA`, `-----BEGIN`) absent, CSP meta present with `connect-src 'none'`; NFR-9: no `localStorage`, `sessionStorage`, `document.cookie`, `indexedDB`; NFR-13: the control is a native `<button>`, no positive `tabindex`, a `:focus-visible` rule exists, no `outline: none` without a replacement; NFR-4 (partly): viewport meta present, `font-size` ≥ 1rem, `min-height` ≥ 2.75rem on inputs and button, no fixed `width` in `px` above 320 | NFR-1, NFR-4, NFR-7, NFR-8, NFR-9, NFR-13, FR-1, FR-2, FR-3 |
| `tests/static-server.test.js` | Unit/integration (real `http` on an ephemeral port, loopback only) | Allow-list serves `/`, `/index.html`, `/styles.css`, `/src/app.js` with correct MIME types; `/package.json`, `/tests/x.js`, `/src/../package.json`, `/%2e%2e/package.json`, `/src/a%2fb.js` → `404`; `POST` → `405`; invalid `--port` rejected; listens on `127.0.0.1` | NFR-11, NFR-8 |

Fixtures live in `tests/fixtures/`: `fake-dom.js` (a minimal fake element with `value`, `textContent`, `hidden`, `setAttribute`/`removeAttribute`/`getAttribute`, `addEventListener`, `click()`, and trap setters for `innerHTML` and, in the controller test, `value`) and `invalid-inputs.js` (the lists from FR-5 to FR-8, with long strings generated by `"9".repeat(1000)`, not pasted). Fixtures contain only fake data.

### 9.2 What cannot be fully automated (stated honestly)

| Requirement | Automated part | Manual part (checklist in `docs/` at verification time) |
|-------------|----------------|----------------------------------------------------------|
| NFR-4 (layout 320 to 1920 px) | Static CSS checks above (viewport tag, ≥ 16 px text, ≥ 44 px controls, no fixed wide widths) | Open the page at 320, 375, 768, 1280, and 1920 px: no horizontal scroll, no overlap or clipping. Node has no layout engine, so this cannot be proved in tests. |
| NFR-11 (browsers) | Server allow-list test; no server-side logic exists | Load through `npm start` in one browser per engine (Chromium, Gecko, WebKit), and on Chrome Android and Safari iOS; complete scenarios 1 to 6. |
| NFR-13 (keyboard) | Native-button and focus-style checks above; the click handler is the same path used by keyboard activation | Tab to input, input, button; press Enter and Space; see the focus ring. Real Tab order and focus visuals need a browser. |
| NFR-8 (no network) | Source scan and CSP `connect-src 'none'` check | Browser network tab shows 0 requests after page load during a calculation. |
| NFR-2 (timing) | Node timing of the click path (the logic) | Browser paint time is not measured; the logic work is far below the limit, so the risk is low. |
| NFR-5 (readable on screen) | Pattern test on the displayed text | Read the result on screen at the widths above |

If a browser-level test tool is wanted later, it is a new dependency and needs a human decision (not proposed now).

## 10. Project Structure

```
index.html
styles.css
package.json
README.md                     (written by the docs stage: run, test, structure)
CHANGELOG.md                  (written by the docs stage)
.gitignore                    (exists)
src/
  app.js                      App: composition root
  bill-controller.js          BillController
  bill-renderer.js            BillRenderer
  input-validator.js          InputValidator (validatePrice, validateQuantity, MAX_PRICE_CENTS, MAX_QUANTITY)
  validation-messages.js      ValidationMessages (VALIDATION_MESSAGES)
  bill-calculator.js          BillCalculator (calculateTotalCents)
  money-formatter.js          MoneyFormatter (formatCents)
scripts/
  serve.mjs                   StaticServer (createRequestHandler + CLI)
tests/
  fixtures/
    fake-dom.js
    invalid-inputs.js
  validation-messages.test.js
  input-validator.test.js
  bill-calculator.test.js
  money-formatter.test.js
  bill-renderer.test.js
  bill-controller.test.js
  scenarios.integration.test.js
  nfr-reliability.test.js
  nfr-static-checks.test.js
  static-server.test.js
docs/
  requirements.md  architecture.md  (and later pipeline documents)
```

How to run: `npm start` then open the printed `http://127.0.0.1:8080/` address. Opening `index.html` directly through `file://` is not supported because browsers block ES modules there. `npm test` runs all tests. No install step is needed (no dependencies).

## 11. Risks & Open Questions

| # | Risk or question | Impact | Mitigation / default |
|---|------------------|--------|----------------------|
| R-1 | NFR-11 says "0 server components are needed to use the page", while ES modules cannot load from `file://`. | A reader could think `StaticServer` is an application server. | Default: the application is static files that any static host serves; `StaticServer` is a local convenience for development and verification only, has no logic, and is not required in deployment. Product Owner to confirm this reading. If it is rejected, the alternative is a build step that bundles to a classic script (option T-2 (d)); that would change section 10 and add a build script. |
| R-2 | Limits (A-4) and message texts (A-1) are unconfirmed (O-1, O-3). | Wording or limit change. | Texts live only in `ValidationMessages`, limits only in `InputValidator`; a test keeps M-5/M-6 aligned with the limits. |
| R-3 | `img-src data:` in the CSP and the `data:,` favicon behave slightly differently by browser. | A console error for the favicon in one browser would break the NFR-6 "0 console errors" target. | Check in the manual browser pass; if it fails, drop the `<link rel="icon">` and serve a `204` for `/favicon.ico` in `StaticServer`. |
| R-4 | `String.prototype.trim()` removes more characters than ASCII spaces (for example NBSP). | `" 5 "` with NBSP is accepted. This is consistent with "whitespace" in FR-5/FR-6. | Documented; a test pins the behaviour for NBSP. |
| R-5 | `role="alert"` does not announce again when the same message text is set twice. | A screen-reader user who clicks twice without changing input may hear the message only once. | Acceptable: the message stays visible and is linked by `aria-describedby`. |
| R-6 | Browser checks (layout, keyboard, engines) are manual. | A layout defect could pass automated tests. | Manual checklist (section 9.2), reported honestly in verification. |
| R-7 | `node --test` default discovery depends on file names (`*.test.js`). | A mis-named test file would be skipped silently. | Keep the naming rule; the verifier compares the file list in section 9.1 with the run output. |

No OPEN QUESTIONS block is needed: none of these changes the component design, and each has a default.

## 12. Requirement Coverage

| Requirement | Component(s) |
|-------------|--------------|
| FR-1 | `index.html`, `styles.css` (visible label); test: `nfr-static-checks.test.js` |
| FR-2 | `index.html` |
| FR-3 | `index.html` (native `<button type="button">`), `App`, `BillController` (`bind`) |
| FR-4 | `BillController`, `InputValidator`, `BillCalculator`, `MoneyFormatter`, `BillRenderer` |
| FR-5 | `InputValidator`, `ValidationMessages` (M-1) |
| FR-6 | `InputValidator`, `ValidationMessages` (M-2) |
| FR-7 | `InputValidator`, `ValidationMessages` (M-3, M-5) |
| FR-8 | `InputValidator`, `ValidationMessages` (M-4, M-6) |
| FR-9 | `BillCalculator` (and `InputValidator` for exact cents parsing) |
| FR-10 | `BillController`, `BillRenderer` (single total element), `index.html` (no form, `type="button"`) |
| FR-11 | `ValidationMessages`, `BillRenderer`, `BillController` (validates both inputs every click) |
| FR-12 | `BillRenderer` (`showErrors` removes the total), `BillController` |
| FR-13 | `BillRenderer` (`showTotal` clears all messages; `showErrors` sets or clears each message independently) |
| FR-14 | `MoneyFormatter`, `BillRenderer` (label `Total Amount: `) |
| FR-15 | `BillController` (read only), `BillRenderer` (never touches input `value`) |
| FR-16 | `BillController` (stateless, reads both inputs on every click) |
| FR-17 | `index.html` (results empty and `hidden`), `App` (no calculation on load), `BillRenderer` |
| NFR-1 | `index.html`, `styles.css` |
| NFR-2 | `BillController`, `InputValidator` (linear regex, digit-count pre-check), `BillCalculator`, `MoneyFormatter` |
| NFR-3 | `ValidationMessages`, `BillRenderer` (`role="alert"`, `aria-invalid`), `index.html` (`aria-describedby`, message placement) |
| NFR-4 | `styles.css`, `index.html` (viewport meta) |
| NFR-5 | `MoneyFormatter`, `BillRenderer`, `styles.css` |
| NFR-6 | `InputValidator` (total on any string), `BillController`, `App` |
| NFR-7 | `BillRenderer` (`textContent` only), `index.html` (CSP), `App` |
| NFR-8 | All `src/` modules (no network API), `index.html` (CSP `connect-src 'none'`), `StaticServer` (loopback, allow-list) |
| NFR-9 | `InputValidator` (validate before arithmetic), `BillController`, `App` (no storage API) |
| NFR-10 | `BillController` (stateless), `BillCalculator`, `MoneyFormatter` (pure) |
| NFR-11 | `index.html`, `src/` ES modules (no build), `StaticServer` |
| NFR-12 | `InputValidator`, `BillCalculator`, `MoneyFormatter`, `BillController`, `BillRenderer` (DOM injected), Test suite |
| NFR-13 | `index.html` (native controls, tab order = source order), `styles.css` (`:focus-visible`) |

Coverage gaps: none. Gaps in automated verification (not in design): NFR-4, NFR-11, and NFR-13 are only partly automated; the rest is a manual checklist (section 9.2).

Over-engineering check (architecture-design skill, section 9):

- [x] Every component maps to an FR/NFR, and every FR/NFR maps to a component (above).
- [x] No abstraction with one caller and no test seam: `BillCalculator` is a one-line function, kept because FR-9 is a named Must requirement with its own exactness cases and NFR-12 needs it testable alone. `BillRenderer` is injected into `BillController` so controller tests can use a fake.
- [x] No configuration option nobody asked for: the only option is `--port`, needed because port 8080 may be in use.
- [x] No layer that only forwards calls: `BillController` orchestrates (validate both, branch, render); `App` only wires.
- [x] Simplest alternative considered: an inline script in one HTML file (T-1 (d)) was rejected because rules would not be testable in Node (NFR-12); opening through `file://` (T-2 (a)) was rejected because ES modules are blocked.

## 13. Revision History

| Version | Date | Change | Trigger (review finding / human request) |
|---------|------|--------|------------------------------------------|
| 1 | 2026-12-01 | Initial architecture from docs/requirements.md v1 (17 FR, 13 NFR). | Pipeline stage 2 (architecture), attempt 1 |
