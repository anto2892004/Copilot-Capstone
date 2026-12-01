# Architecture — Calculate Total Bill

Based on: docs/requirements.md v2   Version: 2.1   Status: Approved (human decisions at G3 applied; design-review Rounds 1-2)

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

ID conventions in this document: `R-1` to `R-6` are the **input rules of requirements §5.2** (never renumbered); `RK-1` to `RK-9` are **architecture risks** (section 11); `DR-n` are design-review findings; `T-n` are technology choices.

## 2. Technology Choices

| # | Concern | Options considered | Decision | Rationale (FR/NFR ids) |
|---|---------|--------------------|----------|------------------------|
| T-1 | UI / runtime approach | (a) Plain HTML + one CSS file + native ES modules, no build. (b) Bundler (Vite/esbuild) producing one script. (c) UI framework (React/Vue). (d) One HTML file with a single inline script. | **(a)** | The UI is 2 inputs, 1 button, 1 total (NFR-1). (b) and (c) add dependencies and a build step for no requirement (NFR-11 asks for no build-time server). (d) would make the rules untestable in Node (NFR-12). (a) matches the repository conventions and lets Node tests import the same modules the browser loads. |
| T-2 | How the page is opened locally | (a) Open `index.html` through `file://`. (b) Tiny dependency-free Node static server script (`scripts/serve.mjs`, `node:http`). (c) External tool (`npx serve`, `python -m http.server`). (d) Bundle to a classic script that works from `file://`. (e) Same as (b) plus an opt-in `--host` flag so a phone on the LAN can load the page. | **(b)**, bound to `127.0.0.1` only, no `--host` (decided at G3 (human)) | Browsers block `<script type="module">` over `file://` (opaque origin, CORS) in Chromium and often in others, so (a) is unreliable (NFR-11). (c) relies on tools that are not pinned in the repository. (d) reintroduces a build step. (b) is small, uses the standard library, binds to `127.0.0.1`, and serves only an exact allow-list built at start-up (section 8). **The design is static files only; any static file host serves it; local use needs a static file server (`npm start`)**, because browsers do not load ES modules from `file://`. `StaticServer` is development and verification tooling: it has no application logic and is not needed in deployment (DR-1 option A, decided at G3 (human); see RK-1: requirements v2 applies the NFR-11 wording). (d) is rejected: it adds a build step, contradicts T-1 (a), creates a second artefact the tests do not exercise, a real deployment still needs an HTTP host, and CSP `script-src 'self'` behaves differently under `file://` by browser. (e) is rejected: it widens the bind beyond loopback and adds configuration no requirement asks for; phone and WebKit checks are done another way (section 9.2, RK-9) (DR-7, decided at G3 (human)). |
| T-3 | Exact money arithmetic | (a) `Number` with floats (`0.1 * 3`). (b) `Number` integer cents (exact only because totals stay below 2^53). (c) `BigInt` integer cents. (d) Decimal library (decimal.js and similar). | **(c)** | FR-9 forbids floating-point error (`0.10 × 3` must be `0.30`). (a) fails FR-9. (b) is exact today, but its correctness depends on the limits in A-4, which are still open (O-3), and on a hidden bound. (d) adds a dependency (NFR-12 and the repository rule: no runtime dependencies). (c) is built in to Node ≥ 20 and all browsers in NFR-11, and is exact by construction. Max total is `100,000,000 cents × 10,000 = 1e12` cents. |
| T-4 | Number parsing and validation | (a) `Number(text)` / `parseFloat` then range-check. (b) Regex over the trimmed raw string, then integer conversion. (c) `<input type="number">` browser validation. | **(b)** | A-6 and requirements rules R-1/R-4 reject `1e3`, `+5`, `5.`, `.5`, `0x10`, `Infinity`, `NaN`, `1,000`, non-ASCII digits. `Number()` accepts most of these (FR-7, FR-8). (c) hides the raw text, strips or blanks invalid input, differs by browser, and conflicts with FR-1/FR-2 (text input). The regexes `^[0-9]+(\.[0-9]{1,2})?$` and `^[0-9]+$` have no nested quantifiers, so run time is linear (NFR-2, NFR-6). |
| T-5 | Output formatting | (a) `Number.prototype.toLocaleString()` with the browser locale. (b) `Intl.NumberFormat('en-US')` fed a float. (c) Manual formatting of the integer-cents string: pad, split, group with `,`. | **(c)** | FR-14 and A-7 require `.` and `,` whatever the browser locale. (a) fails this. (b) needs a `Number`, which brings floats back, and depends on ICU data. (c) is about 8 lines, deterministic, locale- and ICU-independent (FR-14, NFR-5, NFR-10). |
| T-6 | Validation trigger | (a) Only when the button is activated. (b) Also on `input`/`blur` (live validation). | **(a)** | A-10 and FR-4: the total is shown after the click. Live validation would show messages before the user finishes typing and adds states with no requirement. |
| T-7 | Where messages and limits live | (a) Strings and numbers inline in validator and renderer. (b) One `ValidationMessages` module for texts (M-1 to M-6); limits as named constants in `InputValidator`; a test asserts that the limit text in M-5/M-6 matches the limits. (c) Build messages from limits at run time. | **(b)** | DRY: one owner per rule (FR-11, NFR-3). (c) would make the exact texts (A-1) harder to read and would make `ValidationMessages` depend on the formatter. The test keeps the two in sync without a dependency. |
| T-8 | CSS and accessibility approach | (a) One hand-written mobile-first CSS file using `rem`, native form controls, and ARIA only where native HTML is not enough. (b) CSS framework (Bootstrap/Tailwind). (c) CSS-in-JS. | **(a)** | NFR-4 needs a single column that works from 320 px to 1920 px; no framework is needed. Native `<label for>`, `<button type="button">`, and visible `:focus-visible` outline give NFR-1 and NFR-13 for free. Details in section 6.3. |
| T-9 | Showing messages to assistive technology | (a) `role="alert"` on each message element plus `aria-describedby` and `aria-invalid` on the input. (b) Native `title` or colour change only. | **(a)** | NFR-3 requires messages exposed as an alert or as the input's description; (a) does both. Colour is never the only signal because the message text is always shown. |
| T-10 | Test runner and discovery | (a) `node:test` + `node:assert/strict`, run by `node --test` with no path argument. (b) Jest/Vitest. (c) Playwright/Selenium for browser tests. | **(a)** for all automated tests; browser checks are manual (section 9) | Repository rule: no dependencies, `node:test` only. On Node 20, `node --test` with no arguments finds every `*.test.js` file and skips `tests/fixtures/` because those files are not named `*.test.js`. A directory argument on Node 20 would also run fixtures; shell globs are not expanded by `cmd.exe`. (c) is reference-only in this repository (testing instructions). A mis-named test file would be skipped silently, so `nfr-static-checks.test.js` fails if any file in `tests/` (outside `fixtures/`) does not end in `.test.js` or if a file listed in section 9.1 is missing (DR-18, RK-7). |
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
    SRV["StaticServer (scripts/static-handler.mjs + scripts/serve.mjs)"]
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

Component names are the module and class names in code (kebab-case file, PascalCase class). **The requirement-to-component map lives only in section 12** (single owner, DR-3); this table does not repeat it.

| Component | Responsibility (one sentence) | Inputs | Outputs |
|-----------|-------------------------------|--------|---------|
| `index.html` | Static markup: 2 labelled text inputs, 1 button, 1 total area, 2 message areas, all result areas empty and `hidden`; Content-Security-Policy meta tag (the first element in `<head>`); viewport meta tag; `<link rel="icon" href="data:,">`; no inline `style` attribute and no `<style>` element. | Nothing | The page structure |
| `styles.css` | Responsive, readable, keyboard-visible presentation in one file. | Nothing | Layout and focus styles |
| `App` (`src/app.js`) | Composition root: exports `createApp(doc)`, which looks up the 6 page elements by id on any object with `getElementById`, builds `BillRenderer` and `BillController`, and calls `bind()`. Throws one clear error naming the missing element id if the markup is wrong. Runs itself only when a real document exists: `if (typeof document !== "undefined") createApp(document)`. | `doc` (the real `document` at the browser edge; a fake in tests) | A bound page |
| `BillController` (`src/bill-controller.js`) | On each click, reads both input values, validates both, and either calculates and formats the total or collects the messages, then calls the renderer. Holds no state. | `{ priceInput, quantityInput, calculateButton, renderer }` | Calls `renderer.showTotal(text)` or `renderer.showErrors({ priceMessage, quantityMessage })`; never writes to the inputs |
| `InputValidator` (`src/input-validator.js`) | Applies R-1 to R-6 to one raw string and returns a result; owns `MAX_PRICE_CENTS` and `MAX_QUANTITY`. | Raw string (any value; non-strings are treated as empty) | `{ isValid: true, cents }` for price (`BigInt` cents) or `{ isValid: true, quantity }` for quantity (`BigInt` whole units); `{ isValid: false, messageId, message }` otherwise |
| `ValidationMessages` (`src/validation-messages.js`) | Single owner of the exact texts M-1 to M-6. | Nothing | Frozen object `VALIDATION_MESSAGES` keyed `M-1` to `M-6` |
| `BillCalculator` (`src/bill-calculator.js`) | Computes Total Amount = Item Price × Quantity in integer cents. Throws `TypeError` for non-`BigInt` arguments (programmer error). | `priceCents` (`BigInt`), `quantity` (`BigInt`) | Total in cents (`BigInt`) |
| `MoneyFormatter` (`src/money-formatter.js`) | Turns integer cents into `1,234.50` style text: `.` decimals, `,` groups, exactly 2 decimals, no locale. | Cents (`BigInt`) | String such as `300.00` |
| `BillRenderer` (`src/bill-renderer.js`) | Owns every visible change: sets the total text (`Total Amount: ` + formatted text), sets or clears each message, toggles `hidden`, sets `aria-invalid`. Uses `textContent` only. | `{ priceInput, quantityInput, priceErrorElement, quantityErrorElement, totalElement }` | DOM updates |
| `StaticServer` (`scripts/static-handler.mjs` + `scripts/serve.mjs`) | Local development and verification tooling only (not part of the page; scope kept to the minimum, DR-12). `static-handler.mjs` exports `buildAllowList(rootDir)`, `parsePort(argv)` and `createRequestHandler({ allowList, readFile })`, with no top-level side effects. `serve.mjs` is the CLI only: it builds the allow-list, creates the server, listens on `127.0.0.1` and prints the URL. Exact behaviour in section 8. | CLI `--port <1-65535>` (default 8080); no other option | HTTP responses |
| Test suite (`tests/`) | Hermetic `node:test` tests of rules, controller, renderer, `App`, scenarios, source scans and the server handler. | Source files, fixtures | Pass/fail |

Interfaces in short:

- `validatePrice(raw)` and `validateQuantity(raw)` are pure functions. Both trim the string (JavaScript `trim()`, which removes all Unicode whitespace) and then apply: empty check → format → digit-count guard → zero check → maximum (pseudocode in section 5.2). Result fields are named by unit: `cents` for the price, `quantity` for the quantity (DR-6).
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
  Val-->>Ctrl: isValid true, cents 10000n
  Ctrl->>Val: validateQuantity("3")
  Val-->>Ctrl: isValid true, quantity 3n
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

Price format regex: `^[0-9]+(\.[0-9]{1,2})?$`. Quantity format regex: `^[0-9]+$`. In JavaScript `$` without the `m` flag matches only at the very end of the input (not before a trailing newline), and a trailing `\n` is removed by `trim()` first, so `"5\n"` is valid and `"5\n6"` is not.

Pseudocode (DR-6). Constants: `MAX_PRICE_CENTS = 100000000n`, `MAX_QUANTITY = 10000n`, `MAX_WHOLE_DIGITS_PRICE = 7` (digits of `1000000`), `MAX_DIGITS_QUANTITY = 5` (digits of `10000`).

```text
validatePrice(raw):
  text = (typeof raw === "string") ? raw.trim() : ""      // non-string = empty
  if text === "":                          return invalid(M-1)
  m = /^([0-9]+)(?:\.([0-9]{1,2}))?$/.exec(text)
  if m === null:                           return invalid(M-3)
  wholeStripped = m[1].replace(/^0+/, "")                 // may be "" for 0.50 or 000
  frac          = m[2] ?? ""
  if wholeStripped.length > MAX_WHOLE_DIGITS_PRICE:       // always above the maximum and never zero,
                                           return invalid(M-5)   // so guard and zero check cannot disagree
  // here wholeStripped has at most 7 digits, so BigInt cost is constant
  cents = BigInt(wholeStripped + frac.padEnd(2, "0"))     // right-pad: "5.5" -> "550"; the string is never
                                                          // empty (>= 2 chars). BigInt("") would return 0n
                                                          // instead of throwing, so never pass it an empty string.
  if cents === 0n:                         return invalid(M-3)   // "0", "0.00", "000"
  if cents > MAX_PRICE_CENTS:              return invalid(M-5)   // 7-digit case: exact compare, so
                                                                 // 1000000.00 is valid, 1000000.01 and 1000000.1 are not
  return { isValid: true, cents }

validateQuantity(raw):
  text = (typeof raw === "string") ? raw.trim() : ""
  if text === "":                          return invalid(M-2)
  if !/^[0-9]+$/.test(text):               return invalid(M-4)
  wholeStripped = text.replace(/^0+/, "")                 // may be "" for 0, 000
  if wholeStripped.length > MAX_DIGITS_QUANTITY:          return invalid(M-6)
  quantity = BigInt(wholeStripped === "" ? "0" : wholeStripped)   // explicit: never BigInt("")
  if quantity === 0n:                      return invalid(M-4)
  if quantity > MAX_QUANTITY:              return invalid(M-6)   // 5-digit case: exact compare (10000 valid, 10001 not)
  return { isValid: true, quantity }
```

Zero is detected on the bounded `BigInt` (at most 9 digits for a price, 5 for a quantity), never on unbounded input. Because the regex runs first, a malformed string always gets M-3/M-4 even when it is also very long (R-1). The digit guard makes the cost independent of the pasted length (NFR-2); the boundary tests in section 9.1 must exist for the guard to stay (DR-6).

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

`inputmode` only selects the mobile keyboard; it does not restrict what can be typed, so the validators still see every character (A-6). On a device with a comma-decimal locale the keypad may offer `,`, which R-1 rejects with M-3; this is a known, accepted limitation (RK-8).

Head rules (DR-13): the CSP `<meta>` is the first element in `<head>` (a meta CSP governs only what follows it); `index.html` contains no `style` attribute and no `<style>` element (`style-src 'self'` would block them); the favicon is `<link rel="icon" href="data:,">`.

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
| Missing element in the markup | `App` lookup by id returns `null` | None in the page; a thrown `Error("Missing element: <id>")` in the console | Page not bound; no calculation | Developer fixes the markup. This is a programmer error and is not hidden; tested in `app.test.js`. |
| Wrong argument types to `BillCalculator` | `typeof` check | `TypeError`, console only | Not reachable: the controller only passes validated `BigInt` values | Programmer fix |
| `StaticServer` bad request or failure | Pathname not in the allow-list (exact match); method not GET/HEAD; invalid `--port`; port in use; file read error (`EACCES`, file deleted) | `404`, `405` (with `Allow: GET, HEAD`), `500 Internal Server Error`, or a CLI message and exit code 1; always short plain text, never a stack trace or a path | Server keeps running for 404/405/500 (exits only for a bad port or a port in use) | Use a valid path or port; fix the file |

Rules:

- Expected failures are returned as result objects (`{ isValid: false, ... }`), not exceptions. Nothing in the validation path can throw: the regex runs on a string, and `BigInt` is called only on non-empty digit strings of at most 9 characters (price) or 5 (quantity) after the digit guard.
- Messages are the six constants in `ValidationMessages`. Each is ≤ 80 characters, names the field, states the rule, and contains no technical term (NFR-3). The renderer never builds message text.
- `console.log` of user data is not used. No error object is shown in the page.
- Atomic display: the renderer receives either a total or messages, never both, and each call fully replaces the previous visible state (FR-12, FR-13).

## 8. Security Considerations

| Topic | Design |
|-------|--------|
| Secrets | None needed. No tokens, keys, or credentials exist in code, fixtures, output or logs (NFR-8). The secret-leak test seeds a fake token (`ghp_FAKE…`) in `process.env` and in the input values, and checks it never appears in rendered output or console output. |
| Input validation | All input is validated at the boundary (`InputValidator`) against R-1 to R-6 before any arithmetic (NFR-9). Order: type, empty, format, digit-count guard, zero, maximum. Linear-time regexes; digit-count guard for huge input (section 5.2). |
| XSS | User text is never written to the DOM: messages are constants, the total comes from `BigInt` digits. As defence in depth, the renderer uses only `textContent`, and a test fails the build if `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `eval`, or `new Function` appears in `src/` or `index.html` (NFR-7). |
| Content-Security-Policy | A `<meta http-equiv="Content-Security-Policy">` as the **first element in `<head>`** with exactly this content: `default-src 'none'; script-src 'self'; style-src 'self'; img-src data:; connect-src 'none'; base-uri 'none'; form-action 'none'`. The browser then refuses inline scripts, inline styles, `eval`, and any network request (NFR-7, NFR-8). `script-src 'self'` covers the module script and its static imports. `img-src data:` allows the `data:,` favicon that prevents a 404 console error (NFR-6). `frame-ancestors` cannot be set in a meta tag and is not needed. A test asserts the exact string and its position (section 9.1), so weakening any directive fails the build. |
| No network, no storage | No `fetch`, `XMLHttpRequest`, `WebSocket`, `sendBeacon`, `localStorage`, `sessionStorage`, `document.cookie`, or `indexedDB` in `src/`; checked by a source-scan test (NFR-8, NFR-9). No external URL (`http://`, `https://`) in `index.html` or `styles.css`. |
| Dependency policy | Zero runtime and dev dependencies. A future dependency needs a written reason and a pinned version. `npm audit` has nothing to audit and is reported as such in verification. |
| Least privilege (`StaticServer`) | Binds to `127.0.0.1` only (no `--host`; the printed URL keeps `127.0.0.1`, which avoids the `localhost` → `::1` ambiguity); GET and HEAD only. **Exact allow-list built once at start-up, no request-time path building:** fixed entries `/` and `/index.html` (→ `index.html`), `/styles.css`, plus one `/src/<name>.js` entry for each file returned by `readdir("src")` whose name matches `/^[a-z0-9-]+\.js$/`. The request is matched on the pathname only: the URL is cut at the first `?` (or `#`) and the query is ignored, so `/index.html?v=1` works; the pathname is never percent-decoded, so `%`, `..`, `\`, upper-case names and any other path get `404` and no user text becomes a file-system path. Windows device names (`/src/con.js`, `nul`, `aux`) are simply not keys, so they never reach the file system. `tests/`, `docs/`, `scripts/` and `package.json` are never in the map. Headers on every response: `X-Content-Type-Options: nosniff`, `Cache-Control: no-store`, and a pinned `Content-Type` from a fixed table (no OS registry): `.html` → `text/html; charset=utf-8`, `.css` → `text/css; charset=utf-8`, `.js` → `text/javascript; charset=utf-8` (browsers refuse module scripts with a non-JavaScript type). The file read is wrapped in try/catch and returns `500 Internal Server Error` as plain text, with no stack trace and no path. `HEAD` returns headers only. |
| Logging | The server prints the address it listens on. It logs no request headers or bodies. The page logs nothing. |

## 9. Testing Strategy

All automated tests use `node:test` and `node:assert/strict`, run with `npm test` (`node --test`), and are hermetic: no external network, no randomness, no machine-specific paths. The only clock use is one timing test that takes a median of N runs (DR-11); the only socket is at most one loopback smoke test of `StaticServer` on an ephemeral port (DR-9). Test names start with the requirement ID, for example `FR-9 price 0.10 times 3 is exactly 0.30`. Message texts and limits are imported from source in most tests, and the literal text of M-1 to M-6, the limits, and `Total Amount: 300.00` are asserted once each to pin the contract.

Portability rules for tests that read files (DR-14): files are located with `new URL("../index.html", import.meta.url)` and `fileURLToPath` (no string-concatenated paths), and scan patterns use `\r?\n` or `\s`, so CRLF checkouts on Windows pass. Whether to add a `.gitattributes` (`* text=auto`) is decided in the implementation plan.

### 9.1 Test files

| File | Level | What it checks | Requirements |
|------|-------|----------------|--------------|
| `tests/validation-messages.test.js` | Unit | Exact literals of M-1 to M-6; each ≤ 80 chars; M-1/M-3/M-5 mention `price`, M-2/M-4/M-6 mention `quantity`; no technical term; M-5 and M-6 texts match `MAX_PRICE_CENTS` and `MAX_QUANTITY` formatted with `MoneyFormatter` | FR-11, NFR-3 |
| `tests/input-validator.test.js` | Unit | Every P, N, B case for price (R-1 to R-3) and quantity (R-4 to R-6) from FR-5 to FR-8: empty and whitespace, `-5`, `abc`, `1e3`, `Infinity`, `NaN`, `1,000`, `+5`, `5.`, `.5`, `1 0`, `10.999`, `0`, `0.00`, `0.001`, `0.01`, `1000000`, `1000000.00`, `1000000.01`, a 1,000-digit price, `  25.50  `; quantity `2.5`, `3.0`, `0x10`, `٣`, `007`, `0`, `1`, `10000`, `10001`; precedence of M-3/M-4 over M-5/M-6; non-string input; returned `cents` / `quantity` `BigInt` values; the pinned boundary cases listed below the table | FR-5, FR-6, FR-7, FR-8, NFR-9, NFR-12 |
| `tests/bill-calculator.test.js` | Unit | `19.99 × 3 = 59.97`, `0.10 × 3 = 0.30` (as cents), `1000000.00 × 10000 = 10,000,000,000.00`, `0.01 × 1`; `TypeError` for non-`BigInt` | FR-9, NFR-12 |
| `tests/money-formatter.test.js` | Unit | `300.00`, `0.01`, `1.50`, `999.99`, `1,000.00`, `1,000,000.00`, `10,000,000,000.00`; locale independence (run with `toLocaleString` stubbed to a comma-decimal result; output unchanged); the NFR-5 regex over ≥ 10 samples | FR-14, NFR-5, NFR-12 |
| `tests/bill-renderer.test.js` | Unit (fake elements) | `showTotal` sets `Total Amount: …`, un-hides, clears both messages and `aria-invalid`; `showErrors` clears and hides the total, sets or clears each message independently; one total element reused; initial state untouched; assignment to `innerHTML` on a fake element throws (trap), so any use fails the test; hostile text such as `<img src=x onerror=alert(1)>` is stored as text only | FR-10, FR-11, FR-12, FR-13, FR-14, FR-17, NFR-3, NFR-7 |
| `tests/bill-controller.test.js` | Unit (fake elements, fake renderer) | Calls validators on both inputs every click; no calculation on any failure; renderer called once with the right arguments; input `value` never assigned (FR-15, with a trap setter); `bind()` adds exactly one click listener; no click means no renderer call | FR-4, FR-10, FR-15, FR-16, NFR-12 |
| `tests/app.test.js` | Unit (fake document passed to `createApp`) | All 6 ids found → exactly one click listener bound and no renderer call at load (FR-17); one id missing → `Error("Missing element: <id>")` (tested for at least two different ids); the ids used by `App` equal the ids in `index.html` (read as text, section 6.3); importing `src/app.js` in Node does not throw (no `document` global) | FR-3, FR-17, NFR-6, NFR-9 |
| `tests/scenarios.integration.test.js` | Integration (real controller, validator, calculator, formatter, renderer on fake elements) | The six source scenarios end to end with exact displayed text and messages: S1 `100 × 3` → `Total Amount: 300.00`; S2 empty price → M-1; S3 empty quantity → M-2; S4 `-5` or `-3` → M-3 / M-4; S5 `2.5` → M-4; S6 change then click again → new total. Also FR-12 (stale total removed), FR-13 (`M-3` and `M-4`, fix only price → `M-3` removed, `M-4` stays), FR-15 (inputs unchanged), FR-16 (10 repeated clicks), FR-17 (initial state) | FR-4 to FR-17 |
| `tests/nfr-reliability.test.js` | Integration | NFR-2 (logic path only, DR-11): one warm-up run, then N = 20 runs per input; the **median** click-to-display time (controller → renderer on fake elements) must be ≤ 100 ms for `1000000.00 × 10000`, a 1,000-digit input, and a 10,000-character input; 100 ms is the only threshold and the test title says it measures the logic path, not browser paint; NFR-6: every invalid input in the FR-5 to FR-8 lists and a 10,000-character string in each field cause no exception and the next valid calculation is correct; NFR-10: 100 repeated runs give identical output, in mixed valid and invalid order; secret-leak test with a fake `ghp_FAKE…` token in `process.env` and in the inputs | NFR-2, NFR-6, NFR-8, NFR-10 |
| `tests/nfr-static-checks.test.js` | Source scan (reads `index.html`, `styles.css`, `src/*.js` as text) | NFR-1: exactly 2 `<input`, 1 `<button`, 1 total element, ≤ 2 message elements, each input has a `<label for>` with the matching id; FR-1, FR-2, FR-3: label and button texts, no `value` attribute, `type="button"`, no `<form>`; NFR-7: no `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `eval`, `new Function`; NFR-8: no `fetch`, `XMLHttpRequest`, `WebSocket`, `sendBeacon`, no `http://` or `https://` in page files, secret patterns (`ghp_`, `AKIA`, `-----BEGIN`) absent, CSP meta content equal to the exact string in section 8 and located before any `<script>` or `<link>` (DR-13); NFR-9: no `localStorage`, `sessionStorage`, `document.cookie`, `indexedDB`; NFR-13: the control is a native `<button>`, no positive `tabindex`, a `:focus-visible` rule exists, no `outline: none` or `outline: 0` anywhere; NFR-4 (partly): viewport meta present, `[hidden]{display:none}` present, no `style=` attribute and no `<style>` element in `index.html`; numeric CSS values (font size, control height, widths) are **not** parsed, they belong to the manual checklist (DR-15); documentation sync (DR-16): `README.md` mentions each `package.json` script (`npm start`, `npm test`), the default port in `static-handler.mjs`, the unsupported `file://`, and every file under `src/`, and `CHANGELOG.md` has an `[Unreleased]` section; test-file guard (DR-18): every file in `tests/` outside `fixtures/` ends in `.test.js` and every file named in this table exists | NFR-1, NFR-4, NFR-7, NFR-8, NFR-9, NFR-13, FR-1, FR-2, FR-3 |
| `tests/static-server.test.js` | Unit (handler called with fake `req`/`res` objects and an injected `readFile`; no socket), plus at most one loopback smoke test | `/`, `/index.html`, `/styles.css`, `/src/app.js` → `200` with the pinned `Content-Type` (`text/javascript; charset=utf-8` for `.js`), `nosniff` and `Cache-Control: no-store`; `/index.html?v=1` → `200`; `/package.json`, `/tests/x.js`, `/src/../package.json`, `/%2e%2e/package.json`, `/src/a%2fb.js`, `/src/con.js`, `/src/APP.js`, `/src\app.js` → `404`; `POST` → `405`; `HEAD` → headers without body; simulated read error → `500` with no stack trace and no path in the body; allow-list built from a temporary or fixture `src` listing only keeps names matching `/^[a-z0-9-]+\.js$/`; `parsePort` rejects `0`, `65536`, `abc`; the smoke test checks the server listens on `127.0.0.1` | NFR-11 (supporting tooling) |

Pinned boundary cases (DR-6), all in `input-validator.test.js`:

| Field | Input | Expected |
|-------|-------|----------|
| Price | 1,000 zeros then `5` (`"0".repeat(1000) + "5"`) | valid, `cents = 500n` |
| Price | `0.5`, `.5`, `0.00`, `000` | valid (`50n`); M-3; M-3; M-3 |
| Price | `1000000.00`, `1000000.01`, `1000000.1`, `9999999`, `10000000` | valid; M-5; M-5; M-5; M-5 (guard) |
| Price | `1000000.001` | M-3 (format fails before the maximum) |
| Quantity | `99999`, `100000` | M-6; M-6 (guard) |
| Quantity | `10000`, `10001`, `007`, `000`, `0` | valid; M-6; valid (`7n`); M-4; M-4 |
| Both | `"5\n"` (valid after `trim()`), `"5\n6"` | valid; M-3 / M-4 |

Fixtures live in `tests/fixtures/`: `fake-dom.js` (a minimal fake element with `value`, `textContent`, `hidden`, `setAttribute`/`removeAttribute`/`getAttribute`, `addEventListener`, `click()`, and trap setters for `innerHTML` and, in the controller test, `value`) and `invalid-inputs.js` (the lists from FR-5 to FR-8, with long strings generated by `"9".repeat(1000)`, not pasted). Fixtures contain only fake data.

### 9.2 What cannot be fully automated (stated honestly)

This is the **single list** of partly automated requirements: **NFR-2, NFR-4, NFR-5, NFR-8, NFR-11, NFR-13**. Section 12 points here and does not keep its own list (DR-2). "Automated" below means exactly what is named: Node logic timing and static source checks; browser paint, real Tab order and layout are manual. The wording "Verified by an automated timing check" (NFR-2) and "Verified by test" (NFR-13) in requirements v1 overstated this; requirements v2 applies the rewording (section 11, RK-1).

| Requirement | Automated part | Manual part (checklist in `docs/` at verification time) |
|-------------|----------------|----------------------------------------------------------|
| NFR-2 (timing) | Node median-of-N timing of the click-to-display logic path (section 9.1) | Browser paint time is not measured; the logic takes microseconds, so the risk is low. Optional spot check in browser dev tools. |
| NFR-4 (layout 320 to 1920 px) | Static checks only: viewport meta, `[hidden]` rule, no `style` attribute | Open the page at 320, 375, 768, 1280 and 1920 px: no horizontal scroll, no overlap or clipping, text ≥ 16 px, controls ≥ 44 px. Node has no layout engine. |
| NFR-5 (readable on screen) | Pattern test on the displayed text (`MoneyFormatter`, `BillRenderer`) | Optional: read the result on screen at the widths above. The requirement asks for a test only, so this row is not a gate. |
| NFR-8 (no network) | Source scan; exact-CSP check (`connect-src 'none'`); secret-leak test | Browser network tab shows 0 requests after page load and during a calculation. |
| NFR-11 (browsers) | Allow-list/handler tests of the dev server; static scan shows no server-side logic and no build step | One browser per engine (Chromium, Gecko, WebKit) loaded through `npm start`; complete scenarios 1 to 6. **Chrome Android and Safari iOS (DR-7, decided at G3 (human)):** done either by (a) serving the static files from a host the phone can reach (any static file host) or (b) browser device emulation, with the checklist run on each. If neither is done, the verification report must state **"not verified on a physical device"**. A `--host` flag is **not** added (rejected: widens the bind and adds configuration; RK-9). WebKit is not available on Windows or Linux dev machines; emulation of it is also limited, and the report says so. |
| NFR-13 (keyboard) | Static checks: native `<button>`, no positive `tabindex`, `:focus-visible` rule present, no `outline: none` or `outline: 0` | Tab to input, input, button; press Enter and Space; see the focus ring. Real Tab order and focus visuals need a browser. |

Further manual checklist items that are not requirement gates: a device or browser set to a comma-decimal locale (RK-8) and a screen-reader spot check of the error and total messages (RK-5).

If a browser-level test tool is wanted later, it is a new dependency and needs a human decision (not proposed now).

## 10. Project Structure

```
index.html
styles.css
package.json
README.md                     (written by the docs stage: run, test, structure; checked by nfr-static-checks.test.js)
CHANGELOG.md                  (written by the docs stage; has an [Unreleased] section, Keep a Changelog format)
.gitignore                    (exists)
src/
  app.js                      App: composition root (createApp(doc); auto-runs only if `document` exists)
  bill-controller.js          BillController
  bill-renderer.js            BillRenderer
  input-validator.js          InputValidator (validatePrice, validateQuantity, MAX_PRICE_CENTS, MAX_QUANTITY)
  validation-messages.js      ValidationMessages (VALIDATION_MESSAGES)
  bill-calculator.js          BillCalculator (calculateTotalCents)
  money-formatter.js          MoneyFormatter (formatCents)
scripts/
  static-handler.mjs          StaticServer: buildAllowList, parsePort, createRequestHandler (no side effects on import)
  serve.mjs                   StaticServer: CLI entry only (listen on 127.0.0.1, print URL)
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
  app.test.js  scenarios.integration.test.js
  nfr-reliability.test.js
  nfr-static-checks.test.js
  static-server.test.js
docs/
  requirements.md  architecture.md  (and later pipeline documents)
```

**Deployment model (DR-1, option A; decided at G3 (human)): static files only. Any static file host serves the page; local use needs a static file server (`npm start`).** There is no application server, API, database or build step. How to run: `npm start` then open the printed `http://127.0.0.1:8080/` address (`npm start -- --port 9000` or `node scripts/serve.mjs --port 9000` for another port). Opening `index.html` directly through `file://` is not supported because browsers block ES modules there. `npm test` runs all tests. No install step is needed (no dependencies). The README must state these facts and the known limitations RK-8 and RK-9.

Why two `StaticServer` files (DR-9): the handler module has no side effects on import, so tests import it without starting a server, and the CLI file is never imported, so it needs no "run only when executed directly" guard. If the CLI is ever made importable, the guard must be `import.meta.url === pathToFileURL(process.argv[1]).href` (from `node:url`); the common form ``import.meta.url === `file://${process.argv[1]}` `` is false on Windows and `npm start` would exit silently.

## 11. Risks & Open Questions

| # | Risk or question | Impact | Mitigation / default |
|---|------------------|--------|----------------------|
| RK-1 | NFR-11 says "0 server components are needed to use the page", while ES modules cannot load from `file://`. | A reader could think `StaticServer` is an application server, or a verifier could fail NFR-11 on a literal reading. | Default: the application is static files that any static host serves; `StaticServer` is a local convenience for development and verification only, has no logic, and is not required in deployment. **Resolved — requirements v2 applies the wording** (DR-1 option A, decided at G3 (human); see the wording item below). Option B (a build step that bundles to a classic script, T-2 (d)) was not chosen. |
| RK-2 | Limits (A-4) and message texts (A-1) are unconfirmed (O-1, O-3). | Wording or limit change. | Texts live only in `ValidationMessages`, limits only in `InputValidator`; a test keeps M-5/M-6 aligned with the limits. |
| RK-3 | `img-src data:` in the CSP and the `data:,` favicon behave slightly differently by browser. | A console error for the favicon in one browser would break the NFR-6 "0 console errors" target. | Decision (DR-13): keep `<link rel="icon" href="data:,">` and accept this risk; check in the manual browser pass. The earlier idea of a `204` for `/favicon.ico` in `StaticServer` is dropped because it would not help any other static host. |
| RK-4 | `String.prototype.trim()` removes more characters than ASCII spaces (for example NBSP). | `" 5 "` with NBSP is accepted. This is consistent with "whitespace" in FR-5/FR-6. | Documented; a test pins the behaviour for NBSP. |
| RK-5 | `role="alert"` does not announce again when the same message text is set twice, and live regions that change from `hidden` (`display:none`) to visible are announced inconsistently by screen readers (`role="status"` for the total often is not). | A screen-reader user who clicks twice without changing input may hear a message only once, and may not hear the total. | **Accepted risk** (DR-19, decided at G3 (human)): the message and total stay visible and are linked by `aria-describedby`; NFR-3 is met. A screen-reader spot check is on the manual checklist (section 9.2). |
| RK-6 | Browser checks (layout, keyboard, engines, paint time) are manual. | A layout defect could pass automated tests. | Manual checklist (section 9.2), reported honestly in verification. |
| RK-7 | `node --test` default discovery depends on file names (`*.test.js`). | A mis-named test file would be skipped silently. | Automatic guard in `nfr-static-checks.test.js` (DR-18): fails on a `tests/` file outside `fixtures/` not ending in `.test.js`, or on a missing file from section 9.1. The manual comparison by the verifier is no longer the only control. |
| RK-8 | `inputmode="decimal"` can show a comma keypad on comma-decimal locales; R-1 rejects `19,99` with M-3, which does not say that `.` is the separator (A-7). | A likely real-world complaint, no wrong total. | **Accepted risk** (DR-17, decided at G3 (human)). Record it as a known limitation in the README and the manual checklist. Changing the M-3 text needs a Product Owner decision (O-1) and is not done here. |
| RK-9 | The dev server binds to `127.0.0.1`, so a phone cannot reach it; WebKit is unavailable on Windows and Linux. | Chrome Android and Safari iOS (NFR-11) may be verified only by emulation. | **Accepted** (DR-7, decided at G3 (human)): verify via a static host reachable from the phone or via device emulation; the report states "not verified on a physical device" if not done. A `--host` flag is rejected (section 9.2). |

### Requirement wording for NFR-11, NFR-2, NFR-13 (decided at G3 (human); applied in requirements v2 by the requirements-analyst)

`docs/requirements.md` is not edited by the architect. The human approved the wording at G3 and requirements v2 applies it (DR-1, DR-2). The text is kept here for traceability:

- **Former NFR-11 target (v1):** "0 server components are needed to use the page".
- **Wording applied in v2:** "The page consists of static files only: no application server, API, database or build-time server is needed. Any static file host serves it; local use needs a static file server because browsers do not load ES modules from `file://`."
- **NFR-2 and NFR-13 "Verified by" wording** overstated automation. Applied in v2: NFR-2 "automated timing check of the click-to-display logic in Node; browser paint time and layout checked manually"; NFR-13 "automated static checks of native-button and focus-style rules in Node; real Tab order and focus ring checked manually in a browser".
- Option B (bundle to a classic script) was not chosen, so T-1 (a) and section 10 stand.

No OPEN QUESTIONS block is needed: none of these changes the component design.

### Carried to implementation plan

These items are not applied in this document; they are open items for the implementation plan:

- **DR-20, DR-21, DR-22, DR-23** (review findings not applied at architecture level).
- **NFR-12:** the 30-second full-suite check (run `npm test` and confirm it completes within 30 seconds).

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
| NFR-2 | `BillController`, `InputValidator` (linear regex, digit-count guard), `BillCalculator`, `MoneyFormatter`; Test suite (`nfr-reliability.test.js`, logic-path timing only) |
| NFR-3 | `ValidationMessages`, `BillRenderer` (`role="alert"`, `aria-invalid`), `index.html` (`aria-describedby`, message placement) |
| NFR-4 | `styles.css`, `index.html` (viewport meta) |
| NFR-5 | `MoneyFormatter`, `BillRenderer`, `styles.css` |
| NFR-6 | `InputValidator` (total on any string), `BillController`, `App` |
| NFR-7 | `BillRenderer` (`textContent` only), `index.html` (CSP), `App` |
| NFR-8 | `index.html` (CSP `connect-src 'none'`), Test suite (`nfr-static-checks.test.js` source scan, `nfr-reliability.test.js` secret-leak test) |
| NFR-9 | `InputValidator` (validate before arithmetic), `BillController`, `App` (no storage API) |
| NFR-10 | `BillController` (stateless), `BillCalculator`, `MoneyFormatter` (pure) |
| NFR-11 | `index.html`, `App` (plain ES module, no build), `StaticServer` (local verification tooling; wording conflict resolved in requirements v2, RK-1) |
| NFR-12 | `InputValidator`, `BillCalculator`, `MoneyFormatter`, `BillController`, `BillRenderer` (DOM injected), Test suite |
| NFR-13 | `index.html` (native controls, tab order = source order), `styles.css` (`:focus-visible`) |

Coverage gaps: none. Gaps in automated verification (not in design): see the single list in section 9.2 (NFR-2, NFR-4, NFR-5, NFR-8, NFR-11, NFR-13 are only partly automated; the rest is a manual checklist). Component names in this table are the names in section 4 (DR-3, DR-5).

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
| 2 | 2026-12-01 | **NFR-11 / deployment model.** T-2 and section 10 now state "static files only; any static file host serves it; local use needs a static file server (`npm start`)"; option (e) `--host` added and rejected; RK-1 kept visible with a labelled item "Requirement wording change proposed for NFR-11 (owner: requirements-analyst)" holding the proposed text (resolved in v2.1). `requirements.md` not edited. | DR-1 (human default option A; decided at G3 (human), see v2.1) |
| 2 | 2026-12-01 | **Partly automated NFRs.** Section 9.2 is the single list (NFR-2, 4, 5, 8, 11, 13); section 12 points to it; automated vs manual stated exactly (Node logic timing and static source checks vs browser paint, Tab order, layout); NFR-5 manual row marked optional; rewording of NFR-2/NFR-13 "Verified by" proposed in the RK-1 item. | DR-2 |
| 2 | 2026-12-01 | **Single coverage map.** "Covers" column removed from section 4; section 12 is the only requirement-to-component map; component names unchanged. | DR-3 |
| 2 | 2026-12-01 | **ID clash.** Architecture risks renamed RK-1..RK-7 everywhere (T-2, T-4, section 9, section 11); requirement rules R-1..R-6 untouched; ID conventions added to section 1. New risks RK-8, RK-9. | DR-4 |
| 2 | 2026-12-01 | **Section 12 names.** NFR-8: `index.html`, Test suite; NFR-11: `index.html`, `App`, `StaticServer`; `StaticServer` removed from NFR-8 (the page, not the dev server, makes no network requests). | DR-5, DR-12 |
| 2 | 2026-12-01 | **Validation pseudocode.** Section 5.2 adds pseudocode (stripped whole part, `MAX_WHOLE_DIGITS_PRICE`/`MAX_DIGITS_QUANTITY`, equal-length exact compare, zero detection on bounded `BigInt`, `BigInt("")` pitfall, `cents`/`quantity` result fields); section 9.1 lists the pinned boundary cases and the `"5\n"` / `"5\n6"` cases. | DR-6 |
| 2 | 2026-12-01 | **Mobile/WebKit verification.** Section 9.2 documents verification on a reachable static host or device emulation, and the report must say "not verified on a physical device" otherwise; `--host` rejected (RK-9). Decided at G3 (human), see v2.1. | DR-7 |
| 2 | 2026-12-01 | **StaticServer spec.** Exact allow-list built at start-up (no name pattern at request time), pathname-only matching with query stripped, no percent-decoding, pinned MIME table incl. `text/javascript` for `.js`, `Cache-Control: no-store`, 500 on read error, Windows device names not reachable; handler split into `static-handler.mjs` (no side effects) and CLI-only `serve.mjs`, so no run-directly guard is needed (the `pathToFileURL` form is specified in section 10 if the CLI ever becomes importable); handler tested with fake `req`/`res` and injected `readFile`, at most one loopback smoke test. | DR-8, DR-9, DR-12 |
| 2 | 2026-12-01 | **App testability.** `App` exports `createApp(doc)` and auto-runs only when `document` exists; `tests/app.test.js` added to sections 9 and 10. | DR-10 |
| 2 | 2026-12-01 | **Timing test.** Warm-up plus median of N = 20 with the single 100 ms threshold; section 9 "no clock" sentence reworded. The optional `BigInt` spy is not adopted: the boundary tests in DR-6 cover the guard. | DR-11 |
| 2 | 2026-12-01 | **Architecture-level Low findings.** CSP asserted as the exact string, first in `<head>`, no inline styles, favicon decision (keep `data:,`, accept RK-3) (DR-13); file URL/`\r?\n` rules for tests, `.gitattributes` deferred to the implementation plan (DR-14); numeric CSS parsing dropped (DR-15); README/CHANGELOG sync test (DR-16, `traceability.md` refresh is docs-sync's job); test-file naming guard replaces manual mitigation of RK-7 (DR-18). | DR-13, DR-14, DR-15, DR-16, DR-18 |
| 2 | 2026-12-01 | **Accepted risks.** Comma keypad recorded as RK-8 (DR-17); live-region `hidden` toggle added to RK-5 with a screen-reader spot check (DR-19). Both decided at G3 (human), see v2.1. | DR-17, DR-19 |
| 2.1 | 2026-12-01 | **G3 decisions applied (minor revision).** Header now "Based on: docs/requirements.md v2", Version 2.1. Every "pending human confirmation at G3" marker replaced with "decided at G3 (human)". RK-1 -> Resolved (requirements v2 applies the NFR-11/NFR-2/NFR-13 wording; option A); RK-5 and RK-8 -> accepted risks; RK-9 -> accepted (`--host` stays rejected); wording item in section 11 relabelled as applied in v2. T-2, section 9.2 and section 10 wording updated. New "Carried to implementation plan" list in section 11 (DR-20, DR-21, DR-22, DR-23, NFR-12 30-second suite check; not applied here). No component, section 12 or diagram changes. | Human decisions at G3 (DR-1, DR-7, DR-17, DR-19) |
