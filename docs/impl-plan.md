# Implementation Plan — Calculate Total Bill

Based on: architecture.md v2.1, requirements.md v2 (17 FR, 13 NFR), design-review.md (Rounds 1-2, G3 closure)   Version: 1   Status: Approved

Conventions used in this plan:

- Task IDs are `T-nn`. They are not the architecture technology choices `T-1` to `T-11` (written without a leading zero in `docs/architecture.md`). Requirement rules `R-1` to `R-6`, messages `M-1` to `M-6`, architecture risks `RK-n` and review findings `DR-n` keep the meaning they have upstream.
- "Test:" in a Description cell is the test criterion of that task. Tests are `node:test` + `node:assert/strict`, hermetic, run by `npm test` (`node --test`, no path argument). Test names start with the requirement ID (for example `FR-9 price 0.10 times 3 is exactly 0.30`).
- Component names are the names in architecture section 4. `StaticServer` = `scripts/static-handler.mjs` + `scripts/serve.mjs`. `tests/static-server.test.js` tests `scripts/static-handler.mjs` (and spawns `scripts/serve.mjs` for argument errors only).
- Each task is one logical commit (about 2 hours or less). Git is initialised (Stage 0) on the branch `feature/calculate-total-bill` (see section 6, RK-P1, closed).
- `docs/impl-plan.md` is changed by the implementer in the Status column only.

## 1. Task List

| ID | Group | Title | Description / done-when | Covers | Component | Depends on | Status | Blocked? |
|----|-------|-------|--------------------------|--------|-----------|------------|--------|----------|
| T-01 | P0 | Scaffold `package.json` | Create `package.json` with `"private": true`, `"type": "module"`, `"engines": { "node": ">=20" }`, scripts `test` = `node --test` (no path, no glob, no quotes; architecture T-10) and `start` = `node scripts/serve.mjs`. No `dependencies`, no `devDependencies`, no lock file. Done-when: the file parses as JSON and the two script strings match exactly. Test: asserted later by T-31 (script names, no dependencies) and T-38 (README mentions each script). | NFR-11, NFR-12 | — | — | Done | No |
| T-02 | P0 | Add `.gitattributes` | Decision for architecture section 9 (DR-14): add `.gitattributes` with the single line `* text=auto`. Done-when: the file exists with that content. Test: none needed; the file-reading tests already tolerate CRLF (`\r?\n`, T-28 to T-31), so the file is a convenience, not a dependency. | NFR-12 | — | — | Done | No |
| T-03 | P0 | Create `README.md` and `CHANGELOG.md` stubs (DR-21) | `README.md` stub: title `# Calculate Total Bill` plus one sentence that the full text is written in T-36. `CHANGELOG.md` stub: `# Changelog`, a Keep a Changelog sentence, and an empty `## [Unreleased]` heading. No invented facts. Done-when: both files exist and are non-empty. Test: no sync test exists yet (the docs-sync assertions are added only in T-38, after the final README and CHANGELOG exist in T-36 and T-37), so `npm test` cannot be red because of the docs. | NFR-12 | — | — | Done | No |
| T-04 | P0 | Record the secrets-handling baseline | Confirm `.gitignore` already has `.env`, `.env.*` and `!.env.example`; edit it only if one is missing. Do **not** create `.env.example`: architecture section 6.4 says no environment variable is read anywhere. Done-when: `.gitignore` content verified and no `.env.example` exists. Test: the `process.env` source scan and the secret-pattern scan in T-29 enforce the decision; the secret-leak test in T-34 covers output and logs. | NFR-8 | — | — | Done | No |
| T-05 | P0 | Create fixture `tests/fixtures/invalid-inputs.js` and check test discovery | Named exports with fake data only: `EMPTY_VALUES` (`""`, spaces, tab, newline), `INVALID_PRICES` and `INVALID_QUANTITIES` as `{ input, messageId }` entries built from the FR-5 to FR-8 lists (`-5`, `abc`, `1e3`, `Infinity`, `NaN`, `1,000`, `+5`, `5.`, `.5`, `1 0`, `10.999`, `0`, `0.00`, `0.001`; quantity `2.5`, `-3`, `3.0`, `0x10`, `\u0663` written as an escape, `0`), `ABOVE_MAX_PRICES`, `ABOVE_MAX_QUANTITIES` (`10001`), and `LONG_INPUTS` generated with `"9".repeat(1000)` and `"x".repeat(10000)` (nothing pasted). Done-when: the file imports nothing from `src/`. Test (discovery): run `npm test` on Node 20 or later; it exits 0 and does not execute the fixture (no test is reported for `tests/fixtures/`). Record the Node version. If an empty run exits non-zero on the installed Node, note it and let T-06 be the first runnable check. | NFR-6, NFR-12 | Test suite | T-01 | Done | No |
| T-06 | P1 | Implement `ValidationMessages` and its literal tests | Create `src/validation-messages.js` exporting a frozen `VALIDATION_MESSAGES` keyed `M-1` to `M-6` with the exact texts of architecture section 6.2. Create `tests/validation-messages.test.js`. Test: the six literals are asserted once each (the contract pin); each text is at most 80 characters; M-1, M-3, M-5 contain `price` and M-2, M-4, M-6 contain `quantity`; none contains a technical term (`error`, `exception`, `null`, `undefined`, `NaN`, `BigInt`, `stack`); `Object.isFrozen` is true and assigning a key throws in strict mode. | FR-11, NFR-3 | `ValidationMessages` | T-01 | Done | No |
| T-07 | P1 | Implement `MoneyFormatter` and its tests | Create `src/money-formatter.js` exporting `formatCents(cents)` for `BigInt` cents: `digits = cents.toString().padStart(3, "0")`, split whole and fraction, group the whole part with `,` every 3 digits from the right, return `whole + "." + fraction`. No `toLocaleString`, no `Intl`, no `Number`. Create `tests/money-formatter.test.js`. Test: `1n` → `0.01`, `150n` → `1.50`, `30000n` → `300.00`, `99999n` → `999.99`, `100000n` → `1,000.00`, `100000000n` → `1,000,000.00`, `1000000000000n` → `10,000,000,000.00`; locale independence (stub `Number.prototype.toLocaleString` and `BigInt.prototype.toLocaleString` to return comma-decimal text, run the cases, restore in `finally`, output unchanged); the NFR-5 pattern `^Total Amount: \d{1,3}(,\d{3})*\.\d{2}$` matches `"Total Amount: " + formatCents(x)` for at least 10 sample values. | FR-14, NFR-5, NFR-10, NFR-12 | `MoneyFormatter` | T-01 | Done | No |
| T-08 | P1 | Implement `InputValidator` constants and `validatePrice`, with tests | Create `src/input-validator.js`: export `MAX_PRICE_CENTS = 100000000n` and `MAX_QUANTITY = 10000n`; keep `MAX_WHOLE_DIGITS_PRICE = 7` module-private; implement `validatePrice(raw)` exactly as the pseudocode in architecture section 5.2 (non-string is empty, `trim()`, regex `^([0-9]+)(?:\.([0-9]{1,2}))?$` before any `BigInt`, digit-count guard, right-pad the fraction, zero check on the bounded `BigInt`, exact compare; never call `BigInt("")`). Returns `{ isValid: true, cents }` or `{ isValid: false, messageId, message }` with the text taken from `ValidationMessages`. Create `tests/input-validator.test.js` (price part). Test: empty and whitespace → M-1; every `INVALID_PRICES` entry → M-3; `0.01` → `1n`, `19.99` → `1999n`, `0.10` → `10n`, `5.5` → `550n`, `  25.50  ` → `2550n`, `1000000` and `1000000.00` → `100000000n`; `1000000.01` → M-5; a 1,000-digit price → M-5; each result's `message` equals `VALIDATION_MESSAGES[messageId]`. | FR-5, FR-7, FR-9, NFR-9, NFR-12 | `InputValidator` | T-01, T-05, T-06 | Done | No |
| T-09 | P1 | Implement `validateQuantity`, with tests | In `src/input-validator.js` add `validateQuantity(raw)` per architecture section 5.2: `MAX_DIGITS_QUANTITY = 5` (module-private), regex `^[0-9]+$`, strip leading zeros, guard, explicit `"0"` when the stripped string is empty, zero check, exact compare against `MAX_QUANTITY`. Returns `{ isValid: true, quantity }` (`BigInt`) or the invalid result. Add the quantity part to `tests/input-validator.test.js`. Test: empty and whitespace → M-2; every `INVALID_QUANTITIES` entry (`2.5`, `-3`, `abc`, `1e3`, `3.0`, `1,000`, `+3`, `0x10`, `\u0663`, `0`) → M-4; `1` → `1n`; `10000` → `10000n`; `10001` → M-6; `007` → `7n`; a 1,000-digit quantity → M-6. | FR-6, FR-8, NFR-9, NFR-12 | `InputValidator` | T-08 | Done | No |
| T-10 | P1 | Add the pinned boundary and robustness tests for `InputValidator` (DR-6) | Test-only task in `tests/input-validator.test.js`; fix `src/input-validator.js` only if a case fails. Test: the full pinned table of architecture section 9.1 (`"0".repeat(1000) + "5"` → `500n`; `0.5` → `50n`; `.5`, `0.00`, `000` → M-3; `1000000.00` valid; `1000000.01`, `1000000.1`, `9999999`, `10000000` → M-5; `1000000.001` → M-3; quantity `99999`, `100000` → M-6; `10000` valid; `10001` → M-6; `007` → `7n`; `000`, `0` → M-4); precedence (`"9".repeat(1000) + "x"` → M-3 and M-4, not M-5 and M-6); non-string values (`undefined`, `null`, `42`, `{}`) → M-1 and M-2 without throwing; `"5\n"` valid and `"5\n6"` → M-3 and M-4; NBSP-wrapped `"\u00A05\u00A0"` valid (RK-4); a 10,000-character string in each field returns a result and does not throw; returned `cents` and `quantity` are of type `bigint`. | FR-5, FR-6, FR-7, FR-8, NFR-2, NFR-6, NFR-9, NFR-12 | `InputValidator` | T-05, T-09 | Done | No |
| T-11 | P1 | Implement `BillCalculator` and its tests | Create `src/bill-calculator.js` exporting `calculateTotalCents(priceCents, quantity)` that returns `priceCents * quantity`, and throws `TypeError` when either argument is not a `BigInt`. Create `tests/bill-calculator.test.js`. Test: `1999n × 3n` → `5997n` (19.99 × 3 = 59.97); `10n × 3n` → `30n` (0.10 × 3 = 0.30, not a float result); `100000000n × 10000n` → `1000000000000n`; `1n × 1n` → `1n`; `Number`, string, `undefined` and `null` in either position → `TypeError`; same arguments twice give equal results. | FR-9, NFR-10, NFR-12 | `BillCalculator` | T-01 | Done | No |
| T-12 | P1 | Add the limit-to-message sync test (architecture T-7) | Add a test to `tests/validation-messages.test.js`; no `src/` change. Test: M-5 contains `formatCents(MAX_PRICE_CENTS)` (`1,000,000.00`); M-6 contains `formatCents(MAX_QUANTITY * 100n)` with the trailing `.00` removed (`10,000`); the test fails if either limit constant changes without the message. | FR-11, NFR-3 | `ValidationMessages` | T-06, T-07, T-09 | Done | No |
| T-13 | P2 | Create fixture `tests/fixtures/fake-dom.js` | Minimal fake element: `value`, `textContent`, `hidden`, `setAttribute`, `removeAttribute`, `getAttribute`, `addEventListener` (records listeners), `click()` (calls the click listeners). The `innerHTML` setter always throws. Option `trapValue` makes the `value` setter throw after construction. Also `createFakeDocument(elementsById)` with `getElementById(id)` (returns `null` when absent) and `createPageFakes()` that builds the six elements for the ids `price-input`, `quantity-input`, `calculate-button`, `price-error`, `quantity-error`, `total-output`. Fake data only; imports nothing from `src/`. Done-when: the file is importable from a test. Test: its traps and click behaviour are asserted in T-15, T-17 and T-20 (the fixture has no test file of its own). | NFR-7, NFR-12 | Test suite | T-01 | Done | No |
| T-14 | P2 | Implement `BillRenderer` (`showTotal`, `showErrors`) with core tests | Create `src/bill-renderer.js`: class `BillRenderer` taking `{ priceInput, quantityInput, priceErrorElement, quantityErrorElement, totalElement }`. `showTotal(text)` sets the total `textContent` to `"Total Amount: " + text`, un-hides it, clears and hides both messages, removes `aria-invalid` from both inputs. `showErrors({ priceMessage, quantityMessage })` clears and hides the total, and for each field sets `textContent`, un-hides the element and sets `aria-invalid="true"` when the message is not `null`, or clears, hides and removes `aria-invalid` when it is `null`. `textContent` only; never writes `value`; never builds message text. Create `tests/bill-renderer.test.js`. Test: `showTotal("300.00")` gives exactly `Total Amount: 300.00` (literal pinned once); the NFR-5 pattern matches for the 10 sample values; `showTotal` clears both messages; `showErrors` removes the previous total (FR-12); one message set and the other `null` leaves the other cleared and hidden (FR-13); `aria-invalid` is set and removed per field. | FR-11, FR-12, FR-13, FR-14, FR-17, NFR-3, NFR-5, NFR-7 | `BillRenderer` | T-07, T-13 | Done | No |
| T-15 | P2 | Add the `BillRenderer` hardening tests | Test-only task in `tests/bill-renderer.test.js`; fix `src/bill-renderer.js` only if a case fails. Test: assignment to `innerHTML` on every fake element throws, so any use of it fails the test; hostile text `<img src=x onerror=alert(1)>` passed as a message is stored verbatim as `textContent` and creates no element (NFR-7); two `showTotal` calls update the same total element and no other element receives text (FR-10); constructing the renderer changes no element: results hidden and empty (FR-17); the `value` of both inputs is never assigned (trap setter, FR-15). | FR-10, FR-15, FR-17, NFR-7 | `BillRenderer` | T-14 | Done | No |
| T-16 | P2 | Implement `BillController` with core tests | Create `src/bill-controller.js`: class `BillController` taking `{ priceInput, quantityInput, calculateButton, renderer }`, no state. `bind()` adds exactly one `click` listener to the button, which calls the public `handleCalculateClick()`. `handleCalculateClick()` reads both `value`s, calls `validatePrice` and `validateQuantity` on every click (no short circuit), then either calls `calculateTotalCents` and `formatCents` and `renderer.showTotal(text)`, or calls `renderer.showErrors({ priceMessage, quantityMessage })` with the message text or `null`, without calling the calculator or formatter. Create `tests/bill-controller.test.js` with a fake renderer. Test: `100` / `3` → `showTotal("300.00")` once; empty price → `showErrors` with M-1 and `null`; empty quantity → `null` and M-2; both invalid → both messages in one call; `bind()` adds exactly one click listener; no click → no renderer call. | FR-3, FR-4, FR-10, FR-11, FR-16, NFR-9, NFR-12 | `BillController` | T-07, T-09, T-11, T-13 | Done | No |
| T-17 | P2 | Add the `BillController` statelessness and read-only tests | Test-only task in `tests/bill-controller.test.js`; fix `src/bill-controller.js` only if a case fails. Test: `value` is never assigned on either input across success and failure, including `  25.50  `, using the trap setter (FR-15); on every failure path the fake renderer's `showTotal` is not called (no calculation, FR-4 N and NFR-9); changing the plain `value` properties between clicks gives the new total (`100` / `4` → `"400.00"`, price `50` → `"150.00"`, quantity `0` → M-4 call); 10 clicks with unchanged inputs give 10 identical `showTotal("300.00")` calls (FR-16); calling `handleCalculateClick()` directly behaves like a click. | FR-4, FR-15, FR-16, NFR-9, NFR-12 | `BillController` | T-16 | Done | No |
| T-18 | P2 | Write `index.html` | Create `index.html` per architecture sections 4 and 6.3. `<head>` order: first element is `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self'; img-src data:; connect-src 'none'; base-uri 'none'; form-action 'none'">`, then charset (within the first 1024 bytes), viewport `width=device-width, initial-scale=1`, `<title>`, `<link rel="icon" href="data:,">`, `<link rel="stylesheet" href="styles.css">`, `<script type="module" src="src/app.js">`. Body: one `<h1>`, `<label for="price-input">Item price</label>` plus `<input type="text" inputmode="decimal" autocomplete="off" id="price-input" aria-describedby="price-error">`, the same for `quantity-input` (`inputmode="numeric"`, label `Item quantity`, `aria-describedby="quantity-error"`), `<button type="button" id="calculate-button">Calculate Total</button>`, `<p role="alert" hidden id="price-error">`, `<p role="alert" hidden id="quantity-error">`, `<p role="status" hidden id="total-output">`, all empty. No `<form>`, no `value` attribute, no `style` attribute, no `<style>`, no inline handler, no `http://` or `https://`. Test: automated assertions are written in T-28 to T-30; until then verify by a text search for each forbidden item and a check that the six ids match architecture section 6.3. | FR-1, FR-2, FR-3, FR-10, FR-17, NFR-1, NFR-3, NFR-7, NFR-8, NFR-11, NFR-13 | `index.html` | — | Done | No |
| T-19 | P2 | Write `styles.css` | Create one hand-written mobile-first file per architecture section 6.3: `box-sizing: border-box`; single column `max-width: 32rem`, `width: 100%`, side padding; `font-size: 1rem` or larger on inputs, button, labels, messages and total; inputs and button `min-height: 2.75rem`, button `min-width: 2.75rem` and `width: 100%` on narrow screens; `overflow-wrap: anywhere` on messages and total; explicit `[hidden] { display: none }`; `:focus-visible { outline: 3px solid <high-contrast colour>; outline-offset: 2px }`; message colour with at least 4.5:1 contrast; system font stack; no `@import`, no external URL, no `outline: none` or `outline: 0`. Test: static assertions in T-30; numeric layout values are not parsed (DR-15) and are checked by the manual checklist (T-35). | NFR-1, NFR-4, NFR-5, NFR-13 | `styles.css` | T-18 | Done | No |
| T-20 | P2 | Implement `App` (`createApp(doc)`) and `tests/app.test.js` | Create `src/app.js` exporting `createApp(doc)`: looks up `price-input`, `quantity-input`, `calculate-button`, `price-error`, `quantity-error`, `total-output` with `doc.getElementById`, builds `BillRenderer` and `BillController`, calls `bind()`. If an element is `null`, throws `Error("Missing element: <id>")` naming that id. The last statement is `if (typeof document !== "undefined") createApp(document);`. Test: all six ids found → exactly one click listener and no text or `hidden` change at load (FR-17); a missing `price-input` and a missing `total-output` each throw `Missing element: <id>` with the right id; the set of ids the fake document is asked for equals the set of `id="…"` values in `index.html` (file read with `fileURLToPath(new URL("../index.html", import.meta.url))`); importing `src/app.js` with no `document` global does not throw; clicking the fake button after `createApp` shows the total for `100` / `3`. | FR-3, FR-17, NFR-6, NFR-7, NFR-9 | `App` | T-14, T-16, T-18 | Done | No |
| T-21 | P2 | `StaticServer`: `DEFAULT_PORT` and `buildAllowList(rootDir)` in `scripts/static-handler.mjs`, with tests in `tests/static-server.test.js` | Create `scripts/static-handler.mjs` (no side effect on import; no `process.cwd()`): export `DEFAULT_PORT = 8080` and `buildAllowList(rootDir)`, which returns a map from exact pathname to `{ filePath, contentType }`: `/` and `/index.html` → `index.html`, `/styles.css`, and one `/src/<name>.js` per `src` directory entry matching `/^[a-z0-9-]+\.js$/`. Fixed table: `.html` → `text/html; charset=utf-8`, `.css` → `text/css; charset=utf-8`, `.js` → `text/javascript; charset=utf-8`. A missing `src` directory throws an `Error` with a short message (no path, no stack text). Create `tests/static-server.test.js` (**tests `scripts/static-handler.mjs`**). Test: with the real root the keys are exactly `/`, `/index.html`, `/styles.css` and the `/src/*.js` files that exist; `tests/`, `docs/`, `scripts/`, `package.json` are never keys; a temporary directory (`os.tmpdir()`, removed in `after`) holding `app.js`, `bill-controller.js`, `Upper.js`, `snake_case.js`, `data.json`, `notes.txt` yields only the two kebab-case `.js` names; an empty temporary directory throws the short error. | NFR-11 | `StaticServer` | T-01 | Done | No |
| T-22 | P2 | `StaticServer`: `createRequestHandler({ allowList, readFile })` and its tests in `tests/static-server.test.js` | In `scripts/static-handler.mjs` add `createRequestHandler`. Method other than GET or HEAD → `405` with `Allow: GET, HEAD`. Pathname = `req.url` cut at the first `?` or `#`, never percent-decoded; exact map lookup; a miss or a non-string `url` → `404` plain text. Read through the injected `readFile` inside `try/catch`; failure → `500` with the body `Internal Server Error`. Every response (200, 404, 405, 500) carries `X-Content-Type-Options: nosniff` and `Cache-Control: no-store`; 200 carries the pinned `Content-Type`; HEAD sends the same headers and no body. Test (fake `req`/`res`, no socket): `/`, `/index.html`, `/styles.css`, `/src/app.js` → `200` with the pinned types (`text/javascript; charset=utf-8` for `.js`); `/index.html?v=1` → `200`; `/package.json`, `/tests/x.js`, `/src/../package.json`, `/%2e%2e/package.json`, `/src/a%2fb.js`, `/src/con.js`, `/src/APP.js`, `/src\app.js` → `404`; `POST` → `405` with the `Allow` header; `HEAD` → headers, empty body; `readFile` that rejects → `500`, body equals `Internal Server Error`, contains no stack text (`at `) and no file path. | NFR-11 | `StaticServer` | T-21 | Done | No |
| T-23 | P2 | `StaticServer`: strict `parsePort(argv)` (DR-23) and its tests in `tests/static-server.test.js` | In `scripts/static-handler.mjs` add `parsePort(argv)` for the argument array after the script name. Planning decision (expected failures are results, not exceptions): it returns `{ ok: true, port }` or `{ ok: false, message }` with a short plain sentence. Rules: no arguments → `DEFAULT_PORT`; the only accepted option is `--port <value>`; the value must match `^[0-9]{1,5}$` and then be 1 to 65535; never `Number(value)` on the raw text. A missing value, an unknown argument (including `--host`), a repeated `--port` and extra arguments are errors. Test: `[]` → 8080; `1`, `80`, `00080` (→ 80), `65535` valid; invalid: `0`, `65536`, `abc`, `""`, `1e3`, `0x50`, `8080.5`, `-1`, ` 80`, `000080` (6 digits), `--port` with no value, `--host`, `--host 0.0.0.0`, `--port 9000 extra`, `--port 1 --port 2`; each error message is one line with no stack text. | NFR-11 | `StaticServer` | T-21 | Done | No |
| T-24 | P2 | `StaticServer`: `LISTEN_HOST`, `startServer({ port, rootDir })` and the loopback test (DR-20) | In `scripts/static-handler.mjs` add `export const LISTEN_HOST = "127.0.0.1"` and `startServer({ port, rootDir })`: `rootDir` defaults to `fileURLToPath(new URL("..", import.meta.url))` (never `process.cwd()`); builds the allow-list (a missing `src` rejects with the short error); `http.createServer` with `createRequestHandler` and `fs.promises.readFile`; `listen(port, LISTEN_HOST)`; resolves with the listening server, rejects on the `error` event (`EADDRINUSE`, `EACCES`). Add to `tests/static-server.test.js` the one loopback smoke test (ephemeral port, server closed in `after`). Test (fails if the bind host changes): `LISTEN_HOST === "127.0.0.1"` (literal); `startServer({ port: 0 })` gives `server.address().address === "127.0.0.1"`; a `GET /` to `127.0.0.1` returns `200`; a second `startServer` on the same port rejects with code `EADDRINUSE`; `startServer({ port: 0, rootDir: <empty temp dir> })` rejects with the short error; source scan of `scripts/static-handler.mjs` and `scripts/serve.mjs`: no `0.0.0.0`, no `process.cwd`, `serve.mjs` has no `listen(`, and every `listen(` in the handler passes `LISTEN_HOST`. | NFR-11 | `StaticServer` | T-18, T-20, T-21, T-22 | Done | No |
| T-25 | P2 | `StaticServer`: CLI `scripts/serve.mjs` and its argument-error tests | Create `scripts/serve.mjs` (CLI only, never imported): `parsePort(process.argv.slice(2))`; on `{ ok: false }` print the message to stderr and set `process.exitCode = 1`; otherwise `await startServer({ port })` and print `http://127.0.0.1:<port>/` (host from `LISTEN_HOST`, port from `server.address()`). A start-up rejection prints one short line chosen by `error.code` or the short error (port in use, permission denied, `src` not found, generic fallback), sets exit code 1 and never prints a stack trace or a path. Add to `tests/static-server.test.js` tests that run `child_process.spawnSync(process.execPath, [<serve.mjs path>, …args])` (argument array, no shell, no socket opened). Test: `--port abc`, `--port 0`, `--port` (no value), `--host 0.0.0.0` each exit with status 1, empty stdout, one non-empty stderr line, no `at ` stack lines and no absolute repository path. The port-in-use and run-from-another-directory behaviours are manual items in T-35. | NFR-11 | `StaticServer` | T-23, T-24 | Done | No |
| T-26 | P2 | Write `tests/scenarios.integration.test.js`, source scenarios 1 to 6 | Real `InputValidator`, `BillCalculator`, `MoneyFormatter`, `BillController`, `BillRenderer` on `createPageFakes()` elements; set `value`, call `button.click()`, assert exact visible text, `hidden` state and messages. Test: S1 `100` / `3` → `Total Amount: 300.00`; S2 empty price → M-1, no total; S3 empty quantity → M-2, no total; S4 `-5` / `3` → M-3 and `100` / `-3` → M-4; S5 `100` / `2.5` → M-4; S6 `100` / `3` then quantity `4` → `400.00`, then price `50` → `150.00`; FR-4 N (values typed, no click, no total) and B (`0.01` × `1` → `Total Amount: 0.01`); FR-9 (`0.10` × `3` → `0.30`, `19.99` × `3` → `59.97`, `1000000.00` × `10000` → `10,000,000,000.00`); FR-14 (`1.5` × `1` → `1.50`, `333.33` × `3` → `999.99`, `1000` × `1` → `1,000.00`). | FR-4, FR-5, FR-6, FR-7, FR-8, FR-9, FR-11, FR-14, FR-16 | Test suite | T-13, T-14, T-17 | Done | No |
| T-27 | P2 | Add the cross-cutting integration cases to `tests/scenarios.integration.test.js` | Same file, same real wiring, built through `createApp(fakeDocument)` so the composition root is exercised. Test: FR-11 both messages together for `abc` / `2.5` (M-3 + M-4), empty / empty (M-1 + M-2), `1000000.01` / `10001` (M-5 + M-6), no total; FR-12 a shown total is removed after quantity becomes `2.5`, and stays when nothing changes; FR-13 M-3 and M-4 shown, fix only the price → M-3 removed, M-4 remains, no total; M-3 is not duplicated by a second click; FR-15 `value` of both inputs unchanged after success and failure, including `  25.50  `; FR-16 10 repeated clicks give the same display; FR-10 repeated clicks write only to the one total element; FR-17 after `createApp` no total, no message, inputs empty, no `Total Amount` text. | FR-10, FR-11, FR-12, FR-13, FR-15, FR-16, FR-17 | Test suite | T-20, T-26 | Done | No |
| T-28 | P3 | Create `tests/nfr-static-checks.test.js`: file helper and page-structure checks | Create the test file with a helper that reads project files with `new URL("../<name>", import.meta.url)` and `fileURLToPath` (DR-14) and uses `\r?\n` or `\s` in patterns. Test: NFR-1 exactly 2 `<input`, exactly 1 `<button`, exactly 1 total element (`id="total-output"`), at most 2 message elements, and each input has a `<label for>` whose value equals the input id; FR-1 and FR-2 label texts `Item price` and `Item quantity`, no `value` attribute on any input; FR-3 button text `Calculate Total`, `type="button"`, no `<form`; **NFR-13 keyboard (nit c)**: the control is a native `<button type="button">`, no `tabindex` with a value above 0, and no keyboard-trap pattern (`keydown`, `keyup`, `keypress`, `preventDefault`, `.focus(`, `.blur(` absent from `src/*.js`). | FR-1, FR-2, FR-3, NFR-1, NFR-13 | `index.html` | T-18 | Done | No |
| T-29 | P3 | `nfr-static-checks`: security and secrets scans | Add to `tests/nfr-static-checks.test.js`. Test: NFR-7 none of `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `eval`, `new Function` (word-boundary patterns) in `src/*.js` and `index.html`; NFR-8 none of `fetch`, `XMLHttpRequest`, `WebSocket`, `sendBeacon` in `src/*.js`, no `http://` or `https://` in `index.html` and `styles.css`, none of `ghp_`, `AKIA`, `-----BEGIN` in `src/`, `scripts/`, `index.html`, `styles.css`, `package.json`; no `process.env` in `src/` and `scripts/` (architecture section 6.4, no environment variables); the CSP `content` equals the exact string of architecture section 8 and its `<meta>` is the first element after `<head>` and before any `<script` or `<link` (DR-13); NFR-9 none of `localStorage`, `sessionStorage`, `document.cookie`, `indexedDB` in `src/*.js`. Note: source comments must not contain the forbidden words, or the scan fails. | NFR-7, NFR-8, NFR-9 | Test suite | T-18, T-20, T-25, T-28 | Done | No |
| T-30 | P3 | `nfr-static-checks`: CSS and head rules | Add to `tests/nfr-static-checks.test.js`. Test: NFR-4 (static part) viewport meta with `width=device-width, initial-scale=1`; `styles.css` has a `[hidden]` rule with `display: none`; no `style=` attribute and no `<style` element in `index.html`; no `@import` in `styles.css`; favicon link `href="data:,"`; NFR-13 `styles.css` has a `:focus-visible` rule, and `outline\s*:\s*(none or 0)` appears in neither `styles.css` nor `index.html`; no inline event-handler attribute (`\son[a-z]+=`) in `index.html`. Numeric font sizes, heights and widths are not parsed (DR-15); they are in the manual checklist. | NFR-4, NFR-13 | `styles.css` | T-18, T-19, T-28 | Done | No |
| T-31 | P3 | `nfr-static-checks`: NFR-11 static scan, no server-side logic and no build step (docs-sync nit a) | Add to `tests/nfr-static-checks.test.js`; this check is not listed in architecture section 9.1, which the plan adds. Test: every import in `src/*.js` is a relative path starting with `./` and ending in `.js`; no `node:` specifier, no `require(`; `src/` never imports from `scripts/`; `index.html` has exactly one `<script` and it is `type="module"` with `src` `src/app.js` (or `./src/app.js`); `package.json` has no `dependencies` or `devDependencies`, `"type": "module"`, engines `node` `>=20`, and its `scripts` keys are exactly `test` and `start` (no `build`); none of `vite.config.*`, `webpack.config.*`, `rollup.config.*`, `babel.config.*`, `.babelrc`, `tsconfig.json` exists in the project root. | NFR-11 | `index.html` | T-20, T-25, T-28 | Done | No |
| T-32 | P3 | Create `tests/nfr-reliability.test.js`: NFR-6 and NFR-10 | Real controller, renderer, validators on fake elements. Test: NFR-6 every `INVALID_PRICES`, `INVALID_QUANTITIES`, `EMPTY_VALUES`, above-max and `LONG_INPUTS` entry, and a 10,000-character string in each field, causes no exception, shows the expected message (specific text, not just "no exception"), calls `console.error` zero times (stubbed and restored), and the next valid click (`100` / `3`) shows `Total Amount: 300.00`; NFR-10 100 repeated runs of the same input pair give 100 identical display snapshots, also when valid and invalid attempts alternate (snapshot of every element's `textContent` and `hidden`). | NFR-6, NFR-10 | Test suite | T-10, T-13, T-15, T-17 | Done | No |
| T-33 | P3 | `nfr-reliability`: NFR-2 timing, median of 20 (DR-11, DR-22) | Add to `tests/nfr-reliability.test.js`. For each input pair the test does one untimed warm-up click, then 20 timed clicks with `performance.now()` around `button.click()` (controller to renderer on fake elements), and asserts the **median** is at most 100 ms; 100 ms is the only threshold. Input pairs: `1000000.00` × `10000` (valid), a 1,000-digit price (invalid), a 10,000-character price and quantity (invalid). The title states "logic path only, not browser paint, median of 20 runs". Test: the four assertions pass; no `setTimeout`, no retry loop, no randomness. | NFR-2 | `BillController` | T-32 | Done | No |
| T-34 | P3 | `nfr-reliability`: secret-leak test | Add to `tests/nfr-reliability.test.js`. Set `process.env.FAKE_TOKEN` to `ghp_FAKE0123456789` and use the same string as a price input and as a quantity input; stub `console.log`, `console.info`, `console.warn`, `console.error` and `console.debug`; run one valid and one invalid calculation; restore everything in `finally`. Test: the token appears in no `textContent`, no attribute on any fake element and no captured console call; the invalid-input run shows M-3 or M-4 text that does not echo the token. | NFR-8 | Test suite | T-32 | Done | No |
| T-35 | P3 | Write the manual verification checklist `docs/manual-checklist.md` | Start with `# Manual Checklist — Calculate Total Bill` and a metadata line. A table with columns Check, Requirement, Steps, Expected, Result (initial value `Not run`). Items: layout at 320, 375, 768, 1280, 1920 px (no horizontal scroll, no overlap or clipping, text ≥ 16 px, button ≥ 44 × 44 CSS px; NFR-4); Tab order input, input, button, Enter and Space activate the button, focus ring visible (NFR-13); one browser per engine (Chromium, Gecko, WebKit) via `npm start`, scenarios 1 to 6 (NFR-11); Chrome Android and Safari iOS through a reachable static host or device emulation, else the report says "not verified on a physical device" (A-17, DR-7); network tab shows 0 requests after load and during a calculation (NFR-8); console shows 0 errors including the `data:,` favicon (NFR-6, RK-3); **NFR-2 browser spot check (nit b)**: requirements v2 says a manual spot check confirms perceived delay, so it is a checklist item here although architecture section 9.2 calls it optional; NFR-5 optional on-screen read; comma-decimal locale device: `19,99` gives M-3 (RK-8, DR-17); screen-reader spot check of messages and total (RK-5, DR-19); `node scripts/serve.mjs` run from another working directory still serves the page (DR-20); port already in use prints a short message and exits with code 1 (DR-23). A closing section lists the accepted limitations A-17, A-18 (a) and (b), DR-17, DR-19 and states that the verification report must repeat them and must say "median of 20 runs" for NFR-2 (DR-22). Done-when: every row names its requirement and an expected result. Test: not automated by design (architecture section 9.2); T-38 asserts only that README links to this file. | NFR-2, NFR-3, NFR-4, NFR-5, NFR-6, NFR-8, NFR-11, NFR-13 | Test suite | T-19, T-20, T-25 | Done | No |
| T-36 | P3 | Write the final `README.md` | Replace the stub. Sections: purpose; run (`npm start`, open `http://127.0.0.1:8080/`, `npm start -- --port 9000`, `node scripts/serve.mjs --port 9000`; `file://` is not supported because browsers block ES modules there; static files only, any static host serves the page; the dev server binds to `127.0.0.1` only and has no `--host`); test (`npm test`, no install step, hermetic, NFR-2 is a median of 20 runs of the logic path only, browser checks are manual and listed in `docs/manual-checklist.md`); configuration (no environment variables are read, no `.env.example`; the only option is `--port`); project structure listing every file under `src/`, `scripts/`, `tests/`; known limitations: RK-8 and DR-17 (comma keypad, M-3 text unchanged pending Product Owner decision O-1), RK-5 and DR-19 (live-region announcement), A-17 and RK-9 (mobile and WebKit not verified on a physical device unless done). Done-when: every statement matches the code as built (ports, scripts, file names); no secret and no absolute local path. Test: T-38. | FR-7, FR-11, NFR-2, NFR-3, NFR-8, NFR-11 | — | T-25, T-27, T-35 | Done | No |
| T-37 | P3 | Write the final `CHANGELOG.md` | Replace the stub. Keep a Changelog format with `## [Unreleased]` and the subsections `### Added` (the calculator page, validation rules and messages, exact money arithmetic and formatting, the local static server, the test suite) and `### Security` (CSP, `textContent` only, loopback-only server). No invented version or date. Test: T-38. | NFR-8, NFR-11 | — | T-36 | Done | No |
| T-38 | P3 | `nfr-static-checks`: documentation-sync assertions (DR-16, DR-21) | Add to `tests/nfr-static-checks.test.js`, sequenced after the final README and CHANGELOG exist. Test: `README.md` contains `npm start` and `npm test` (one per `package.json` script key); the default port taken from the exported `DEFAULT_PORT` of `scripts/static-handler.mjs`; `file://`; `127.0.0.1`; the file name of every `src/*.js` file; the link `docs/manual-checklist.md` and that file exists; the keywords `comma`, `screen reader`, `physical device` (disclosure of RK-8, RK-5, A-17); the sentence that no environment variables are read; `CHANGELOG.md` has a `## [Unreleased]` heading and at least one of `### Added`, `### Changed`, `### Fixed`, `### Security`. | NFR-11, NFR-12 | Test suite | T-21, T-31, T-36, T-37 | Done | No |
| T-39 | P3 | `nfr-static-checks`: test-file naming, presence and requirement-ID guard (DR-18, DR-21) | Add to `tests/nfr-static-checks.test.js` a pure function `findTestFileProblems(entries)` and use it on `readdirSync` of `tests/`. A hard-coded array (not parsed from `docs/`) lists the 11 expected files: `validation-messages`, `input-validator`, `bill-calculator`, `money-formatter`, `bill-renderer`, `bill-controller`, `app`, `scenarios.integration`, `nfr-reliability`, `nfr-static-checks`, `static-server`, each with the suffix `.test.js`, plus the fixtures `fake-dom.js` and `invalid-inputs.js`. Test: every file in `tests/` outside `fixtures/` ends in `.test.js`; every expected file exists and imports `node:test`; negative self-tests call `findTestFileProblems` with synthetic lists (a file named `x.js` is flagged, a missing expected file is flagged); the ID guard reads the title string of every `test(` and `it(` call in `tests/*.test.js` and requires that each of FR-1 to FR-17 and NFR-1 to NFR-13 appears in at least one title. | NFR-12 | Test suite | T-07, T-10, T-11, T-12, T-15, T-17, T-20, T-25, T-27, T-33, T-34, T-38 | Done | No |
| T-40 | P3 | NFR-12 check: full suite at most 30 s with no network | Part 1, a test in `tests/nfr-static-checks.test.js`: no file under `tests/` other than `nfr-static-checks.test.js` contains `https://`, `http://` with a host other than `127.0.0.1`, or an import of `node:https`, `node:dns` or `node:tls`; `node:http` and `node:net` appear only in `tests/static-server.test.js`. Part 2, a recorded run: execute `npm test` three times and record, from the summary, tests, pass, fail, skipped, todo and `duration_ms`. Done-when: all three runs show 0 failures, 0 skipped, 0 todo and a duration at most 30000 ms; one run is made with the network disconnected where the machine allows it, otherwise the notes say "not run offline". The numbers go in the implementer's report for the verifier. | NFR-12 | Test suite | T-39 | Done | No |

## 2. Dependency Graph

```mermaid
flowchart TD
  subgraph P0["P0 Foundation"]
    T-01
    T-02
    T-03
    T-04
    T-05
  end
  subgraph P1["P1 Core domain rules"]
    T-06
    T-07
    T-08
    T-09
    T-10
    T-11
    T-12
  end
  subgraph P2["P2 UI, server, integration"]
    T-13
    T-14
    T-15
    T-16
    T-17
    T-18
    T-19
    T-20
    T-21
    T-22
    T-23
    T-24
    T-25
    T-26
    T-27
  end
  subgraph P3["P3 Hardening and docs"]
    T-28
    T-29
    T-30
    T-31
    T-32
    T-33
    T-34
    T-35
    T-36
    T-37
    T-38
    T-39
    T-40
  end
  T-01 --> T-05
  T-01 --> T-06
  T-01 --> T-07
  T-01 --> T-11
  T-01 --> T-13
  T-01 --> T-21
  T-01 --> T-08
  T-05 --> T-08
  T-06 --> T-08
  T-08 --> T-09
  T-05 --> T-10
  T-09 --> T-10
  T-06 --> T-12
  T-07 --> T-12
  T-09 --> T-12
  T-07 --> T-14
  T-13 --> T-14
  T-14 --> T-15
  T-07 --> T-16
  T-09 --> T-16
  T-11 --> T-16
  T-13 --> T-16
  T-16 --> T-17
  T-18 --> T-19
  T-14 --> T-20
  T-16 --> T-20
  T-18 --> T-20
  T-21 --> T-22
  T-21 --> T-23
  T-18 --> T-24
  T-20 --> T-24
  T-21 --> T-24
  T-22 --> T-24
  T-23 --> T-25
  T-24 --> T-25
  T-13 --> T-26
  T-14 --> T-26
  T-17 --> T-26
  T-20 --> T-27
  T-26 --> T-27
  T-18 --> T-28
  T-18 --> T-29
  T-20 --> T-29
  T-25 --> T-29
  T-28 --> T-29
  T-18 --> T-30
  T-19 --> T-30
  T-28 --> T-30
  T-20 --> T-31
  T-25 --> T-31
  T-28 --> T-31
  T-10 --> T-32
  T-13 --> T-32
  T-15 --> T-32
  T-17 --> T-32
  T-32 --> T-33
  T-32 --> T-34
  T-19 --> T-35
  T-20 --> T-35
  T-25 --> T-35
  T-25 --> T-36
  T-27 --> T-36
  T-35 --> T-36
  T-36 --> T-37
  T-21 --> T-38
  T-31 --> T-38
  T-36 --> T-38
  T-37 --> T-38
  T-07 --> T-39
  T-10 --> T-39
  T-11 --> T-39
  T-12 --> T-39
  T-15 --> T-39
  T-17 --> T-39
  T-20 --> T-39
  T-25 --> T-39
  T-27 --> T-39
  T-33 --> T-39
  T-34 --> T-39
  T-38 --> T-39
  T-39 --> T-40
```

T-02, T-03 and T-04 have no dependants because they are standalone files. T-18 has no prerequisite. The graph has no cycle: every edge goes from a lower task ID to a higher one, and the table order is a valid topological order.

## 3. Blocked Tasks

| Task | Blocked until | Reason |
|------|---------------|--------|
| None | — | No task waits for a human decision or an external input. |

**OPEN QUESTIONS:** none. The planning decisions below were made with defaults; each is small and reversible, and the human can overrule them at the plan gate.

| # | Decision taken in this plan | Default chosen | Where |
|---|------------------------------|----------------|-------|
| 1 | Architecture section 9 leaves `.gitattributes` to the plan | Add it with `* text=auto` | T-02 |
| 2 | `parsePort` return shape is not fixed by the architecture | Result object `{ ok, port }` or `{ ok, message }` (expected failures are results, `js-implementation` section 4) | T-23 |
| 3 | The default port needs a named constant that the README check can import | Export `DEFAULT_PORT = 8080` from `static-handler.mjs` | T-21, T-38 |
| 4 | Port-in-use is a start-up error with exit code 1; a second socket test would exceed "at most one loopback smoke test" | Test it inside the single smoke test (two servers on loopback); the CLI message mapping is a manual checklist item | T-24, T-25, T-35 |
| 5 | NFR-2 browser spot check: architecture says optional, requirements v2 says it confirms perceived delay | Plan it as a checklist item (requirements v2 wins) | T-35 |
| 6 | NFR-11 static scan is missing from architecture section 9.1 | Added to `nfr-static-checks.test.js` | T-31 |
| 7 | A guard that every FR/NFR ID appears in a test title is not in the architecture | Added to the test-file guard (supports the testing instruction that every requirement has a named test) | T-39 |

## 4. Critical Path

The longest dependency chain is 14 tasks:

T-01 → T-06 → T-08 → T-09 → T-16 → T-20 → T-24 → T-25 → T-35 → T-36 → T-37 → T-38 → T-39 → T-40

Reading: scaffold → message owner → price validator → quantity validator → controller → `App` → `startServer` with the loopback test → CLI → manual checklist → README → CHANGELOG → docs-sync assertions → file guard → 30-second suite check. A delay in any of these delays the finish. The next-longest chain is 13 tasks: T-01 → T-06 → T-08 → T-09 → T-16 → T-17 → T-26 → T-27 → T-36 → T-37 → T-38 → T-39 → T-40.

Sequencing rules that shape the path (DR-21):

- The README and CHANGELOG stubs exist from T-03, so no check can fail for a missing file.
- The documentation assertions are added in T-38, after the final text exists (T-36, T-37), and the file guard in T-39, after every test file exists. `npm test` is therefore green after each task.

## 5. Test Strategy per Task Group

| Group | Strategy (techniques from `.github/skills/testing-strategy/SKILL.md`) |
|-------|-----------------------------------------------------------------------|
| P0 | Check by inspection and one command: `npm test` on the empty project and with the fixture present proves that discovery skips `tests/fixtures/`. The fixture holds only generated or fake data (equivalence classes of invalid input). |
| P1 | Unit tests per module, in the same task as the code. Positive, negative and boundary values taken from the FR-5 to FR-9 and FR-14 acceptance criteria; every pinned boundary of architecture section 9.1 (limits, digit-count guard, `"5\n"`, NBSP, 1,000 zeros); non-string input; literals of M-1 to M-6, the limits and `300.00` pinned once, imported everywhere else. These tasks give the 100 % P/N/B automation required by NFR-12. |
| P2 | Unit tests with fake elements (`fake-dom.js`) and a fake renderer; trap setters for `innerHTML` and `value`; handler tests with fake `req`/`res` and an injected `readFile`; exactly one loopback smoke test (ephemeral port, `127.0.0.1`) plus spawn tests for argument errors (no socket); integration tests of source scenarios 1 to 6 and the cross-cutting FR-10 to FR-17 cases. HTML and CSS tasks carry inline text-search criteria; their automated assertions come in P3. |
| P3 | Source-scan tests (static, CRLF-tolerant, read through `fileURLToPath`); reliability tests (NFR-6, NFR-10, secret leak); one timing test (warm-up, median of 20, single 100 ms threshold, logic path only); documentation-sync assertions after the docs exist; the test-file and requirement-ID guard with negative self-tests; the 30-second, no-network run. Partly automated NFRs (2, 4, 5, 8, 11, 13) have a manual part in `docs/manual-checklist.md`; it is not automated and is not a hidden gate. |

Rules for every group: no network, no randomness, no ordering assumptions, every test creates its own state, tests are never weakened to pass, and test names start with the requirement ID.

## 6. Risks to Delivery

| # | Risk | Impact | Mitigation |
|---|------|--------|------------|
| RK-P1 | **Closed / Resolved at Stage 0.** The workspace was not a git repository when this plan was first written. | None remaining: "one task, one commit" can be enforced, and `.gitattributes` (T-02) takes effect. | Evidence: git was initialised at Stage 0; the repository exists on the branch `feature/calculate-total-bill` and `.gitignore` is present. The tests still do not depend on `.gitattributes` (they accept CRLF). |
| RK-P2 | `node --test` with no test file may exit non-zero on some Node versions. | The T-05 discovery check could report a false failure. | T-05 records the result; T-06 adds the first real test immediately after. |
| RK-P3 | Source scans (T-29, T-31) also match comments. A comment that says `fetch` or `eval` fails the build. | Slow, annoying failures. | Implementers keep forbidden words out of comments; T-29 says so. |
| RK-P4 | Seven tasks edit `tests/nfr-static-checks.test.js` (T-28 to T-31, T-38, T-39, T-40). | Merge conflicts or a half-edited file. | The dependency order forces a single editor at a time; each task adds only its own `describe` block. |
| RK-P5 | The timing test may be slow on a loaded machine. | A flaky test erodes trust. | Warm-up, median of 20, only the 100 ms threshold (DR-11); no retries. |
| RK-P6 | The loopback smoke test may be blocked in a restricted sandbox. | T-24 fails for an environment reason. | Ephemeral port 0 on `127.0.0.1` only; if blocked, report it to the human. Never weaken the test or skip it silently. |
| RK-P7 | Documentation keyword checks (T-38) are brittle. | A harmless rewording turns the suite red. | Only short keywords and file names are checked, and the failure message names the missing item. |
| RK-P8 | Browser, WebKit and physical-device checks are manual. | A layout or focus defect can pass the automated suite. | `docs/manual-checklist.md` (T-35) and the verification report. A-17, A-18, DR-17 and DR-19 are disclosed in the README (T-36) and must be repeated in the verification report. |
| RK-P9 | `BigInt` or `Intl` behaviour assumed in tests could differ by Node version. | Test failures on one Node line. | Only `BigInt`, `String.prototype.padStart`, and `node:test` are used; no `Intl`. Engines `>=20`. |

## 7. Requirement → Task Coverage

| Requirement | Tasks |
|-------------|-------|
| FR-1 | T-18, T-28 |
| FR-2 | T-18, T-28 |
| FR-3 | T-16, T-18, T-20, T-28 |
| FR-4 | T-16, T-17, T-26 |
| FR-5 | T-08, T-10, T-26 |
| FR-6 | T-09, T-10, T-26 |
| FR-7 | T-08, T-10, T-26, T-36 |
| FR-8 | T-09, T-10, T-26 |
| FR-9 | T-08, T-11, T-26 |
| FR-10 | T-15, T-16, T-18, T-27 |
| FR-11 | T-06, T-12, T-14, T-16, T-26, T-27, T-36 |
| FR-12 | T-14, T-27 |
| FR-13 | T-14, T-27 |
| FR-14 | T-07, T-14, T-26 |
| FR-15 | T-15, T-17, T-27 |
| FR-16 | T-16, T-17, T-26, T-27 |
| FR-17 | T-14, T-15, T-18, T-20, T-27 |
| NFR-1 | T-18, T-19, T-28 |
| NFR-2 | T-10, T-33, T-35, T-36 |
| NFR-3 | T-06, T-12, T-14, T-18, T-35, T-36 |
| NFR-4 | T-19, T-30, T-35 |
| NFR-5 | T-07, T-14, T-19, T-35 |
| NFR-6 | T-05, T-10, T-20, T-32, T-35 |
| NFR-7 | T-13, T-14, T-15, T-18, T-20, T-29 |
| NFR-8 | T-04, T-18, T-29, T-34, T-35, T-36, T-37 |
| NFR-9 | T-08, T-09, T-10, T-16, T-17, T-20, T-29 |
| NFR-10 | T-07, T-11, T-32 |
| NFR-11 | T-01, T-18, T-21, T-22, T-23, T-24, T-25, T-31, T-35, T-36, T-37, T-38 |
| NFR-12 | T-01, T-02, T-03, T-05, T-07, T-08, T-09, T-10, T-11, T-13, T-16, T-17, T-38, T-39, T-40 |
| NFR-13 | T-18, T-19, T-28, T-30, T-35 |

Coverage check: 17 of 17 FR and 13 of 13 NFR have at least one task. Uncovered requirements: none.

### Carried items and notes → tasks

| Item | Task(s) |
|------|---------|
| DR-20 loopback bind testable: `LISTEN_HOST`, `startServer({ port, rootDir })`, `rootDir` from `import.meta.url`, test that fails if the host changes | T-24 (code and test), T-25 (CLI uses it) |
| DR-21 docs checks must not turn `npm test` red; hard-coded expected test-file list | T-03 (stubs), T-36 and T-37 (final docs), T-38 (docs assertions after them), T-39 (hard-coded list, last) |
| DR-22 median of 20 runs, any valid or invalid input | T-33 (test and title), T-35 and T-36 (wording in checklist and README) |
| DR-23 strict `parsePort` (`^[0-9]{1,5}$`, 1 to 65535), CLI errors, missing `src` | T-23, T-25, T-24 (missing `src`) |
| NFR-12 full suite at most 30 s, no network | T-40 |
| Nit (a) NFR-11 static scan not in architecture section 9.1 | T-31 |
| Nit (b) NFR-2 browser spot check, optional in architecture, required wording in requirements v2 | T-35 |
| Nit (c) NFR-13 keyboard-trap wording: `type="button"`, no positive `tabindex`, no trap | T-28 |
| Nit (d) `static-server.test.js` tests `scripts/static-handler.mjs` | T-21 to T-25 (titles say so) |
| Nit (e) A-17, A-18, DR-17, DR-19 disclosed in README and later in the verification report; manual checklist is documented, not automated | T-35, T-36 |

---

Revision note (2026-12-01): mechanical corrections after docs-sync. Stale git statement reworded and RK-P1 closed; RK-P4 count corrected to seven; section 4 next-longest chain corrected to 13 tasks. No task, ID, dependency, group or coverage changed.
