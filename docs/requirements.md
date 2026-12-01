# Requirements — Calculate Total Bill

Source: user-story/user-story.txt   Version: 2   Status: Approved

## 1. User Story

**As a** billing application user,
**I want to** enter the item price and quantity,
**So that** I can calculate the total bill amount easily.

**Background (verbatim summary of source §2):** The billing application allows users to calculate the total cost of purchased items. Users need a simple interface where they can enter the price of an item and its quantity. The application should automatically calculate and display the total amount based on the entered values.

**Source functional requirements (source §3), kept in the same order as FR-1 to FR-11:**
1. The application must provide an input field to enter the item price.
2. The application must provide an input field to enter the item quantity.
3. The application must provide a **Calculate Total** button.
4. Users must be able to calculate the total amount by entering the price and quantity and clicking the Calculate Total button.
5. The item price must not be empty.
6. The item quantity must not be empty.
7. The item price must accept only positive numeric values.
8. The item quantity must accept only positive whole numbers.
9. The application must calculate the total using the formula: Total Amount = Item Price × Quantity.
10. The calculated total amount must be displayed immediately after clicking the Calculate Total button.
11. The application must display an appropriate validation message for invalid inputs.

**Source acceptance criteria (source §4):**
- Scenario 1 — Successfully calculate the total amount: price 100, quantity 3, click Calculate Total → total 300 is calculated and displayed.
- Scenario 2 — Prevent calculation with empty price: price empty, quantity 3, click → no calculation, validation message shown.
- Scenario 3 — Prevent calculation with empty quantity: price 100, quantity empty, click → no calculation, validation message shown.
- Scenario 4 — Prevent negative values: negative price or quantity, click → no calculation, validation message shown.
- Scenario 5 — Prevent invalid decimal quantity: price 100, quantity 2.5, click → no calculation, validation message shown.
- Scenario 6 — Recalculate total amount: after a successful calculation, change price or quantity, click again → total uses the updated values and the new amount is displayed.

**Source non-functional requirements (source §5), kept in the same order as NFR-1 to NFR-6:**
1. The application should have a simple and user-friendly interface.
2. Calculations should be performed without noticeable delay.
3. Validation messages should be clear and understandable.
4. The application should work on desktop and mobile layouts.
5. The calculated amount should be displayed in a readable format.
6. The application should handle invalid inputs without crashing.

**Source dependencies and assumptions (source §7):** single-user billing calculator; browser supports JavaScript; price is entered in a valid currency unit; quantity is a positive whole number; no backend or external database.

## 2. Scope

In scope:
- One single-page browser application with an item price input, an item quantity input, a **Calculate Total** button, a validation message area per input, and a total amount display.
- Input validation, calculation of Total Amount = Item Price × Quantity, and display of the result.
- Layout that works on desktop and mobile screen widths.

Out of scope (from source §6):
- Adding multiple items to a bill.
- Applying discounts or coupons.
- Calculating GST or other taxes.
- Generating PDF invoices.
- Saving billing history.
- User authentication.
- Server-side database integration.

Also out of scope (derived, not in the source): currency selection or conversion, locale-specific number formats, persistence of any entered value, and printing or exporting the total.

## 3. Functional Requirements

Notation in the acceptance column: **P** = positive, **N** = negative, **B** = boundary. Message IDs (M-1 to M-6) and the input format rules (R-1 to R-6) are defined in section 5. "Source" gives the traceability to the user story: `S-FR n` = source functional requirement n, `AC-n` = source Scenario n, `Derived` = added by the analyst to remove ambiguity.

| ID | Requirement | Priority (MoSCoW) | Acceptance criteria (Given/When/Then) |
|----|-------------|-------------------|----------------------------------------|
| FR-1 (S-FR 1) | The system shall provide exactly one text input field for the item price, with the visible label `Item price`. | Must | **P:** Given the page has loaded, When I view the page, Then exactly one input labelled `Item price` is shown.<br>**N:** Given the page has loaded, When I view the page, Then no second price input exists.<br>**B:** Given the page has loaded, When I view the price input, Then it is empty. |
| FR-2 (S-FR 2) | The system shall provide exactly one text input field for the item quantity, with the visible label `Item quantity`. | Must | **P:** Given the page has loaded, When I view the page, Then exactly one input labelled `Item quantity` is shown.<br>**N:** Given the page has loaded, When I view the page, Then no second quantity input exists.<br>**B:** Given the page has loaded, When I view the quantity input, Then it is empty. |
| FR-3 (S-FR 3) | The system shall provide exactly one button with the visible text `Calculate Total`. | Must | **P:** Given the page has loaded, When I view the page, Then one button labelled `Calculate Total` is shown and enabled.<br>**N:** Given the page has loaded, When I view the page, Then no other button that triggers a calculation exists.<br>**B:** Given the button has keyboard focus, When I press Enter or Space, Then it behaves the same as a mouse click. |
| FR-4 (S-FR 4, AC-1) | The system shall calculate and display the total amount when the user selects the `Calculate Total` button with a valid price and a valid quantity. | Must | **P:** Given price `100` and quantity `3`, When I click `Calculate Total`, Then the total `300.00` is displayed.<br>**N:** Given price `100` and quantity `3` are typed, When I have not clicked `Calculate Total`, Then no total is displayed.<br>**B:** Given price `0.01` and quantity `1`, When I click `Calculate Total`, Then the total `0.01` is displayed. |
| FR-5 (S-FR 5, AC-2) | The system shall reject an empty item price (empty, or only whitespace) and shall not calculate a total. | Must | **P:** Given price `100` and quantity `3`, When I click `Calculate Total`, Then no price message is shown.<br>**N:** Given price is empty and quantity is `3`, When I click `Calculate Total`, Then message M-1 is shown next to the price input and no total is displayed.<br>**B:** Given price is `   ` (3 spaces) and quantity is `3`, When I click `Calculate Total`, Then message M-1 is shown and no total is displayed. |
| FR-6 (S-FR 6, AC-3) | The system shall reject an empty item quantity (empty, or only whitespace) and shall not calculate a total. | Must | **P:** Given price `100` and quantity `3`, When I click `Calculate Total`, Then no quantity message is shown.<br>**N:** Given price is `100` and quantity is empty, When I click `Calculate Total`, Then message M-2 is shown next to the quantity input and no total is displayed.<br>**B:** Given price is `100` and quantity is `   ` (3 spaces), When I click `Calculate Total`, Then message M-2 is shown and no total is displayed. |
| FR-7 (S-FR 7, AC-4) | The system shall accept an item price only if it follows rules R-1 to R-3 (positive decimal number, at most 2 decimal places, from 0.01 to 1,000,000.00 inclusive). For any other non-empty price the system shall not calculate a total and shall show M-3 (not a valid positive number) or M-5 (above the maximum). | Must | **P:** Given price `19.99` and quantity `1`, When I click `Calculate Total`, Then the total `19.99` is displayed.<br>**N:** Given quantity `3` and price `-5`, When I click `Calculate Total`, Then M-3 is shown next to the price input and no total is displayed.<br>**N:** Given quantity `3` and price `abc`, `1e3`, `Infinity`, `NaN`, `1,000`, `+5`, `5.`, `.5`, `1 0` or `10.999` in turn, When I click `Calculate Total`, Then M-3 is shown and no total is displayed for each.<br>**B:** Given quantity `1` and price `0`, `0.00`, `0.001` in turn, When I click `Calculate Total`, Then M-3 is shown for each.<br>**B:** Given quantity `1` and price `0.01` or `1000000` or `1000000.00`, When I click `Calculate Total`, Then the total is displayed (`0.01`, `1,000,000.00`, `1,000,000.00`).<br>**B:** Given quantity `1` and price `1000000.01`, When I click `Calculate Total`, Then M-5 is shown and no total is displayed.<br>**B:** Given quantity `1` and a price of 1,000 digits `9999…9`, When I click `Calculate Total`, Then M-5 is shown and no total is displayed.<br>**B:** Given quantity `1` and price `  25.50  ` (leading and trailing spaces), When I click `Calculate Total`, Then the spaces are ignored and the total `25.50` is displayed. |
| FR-8 (S-FR 8, AC-4, AC-5) | The system shall accept an item quantity only if it follows rules R-4 to R-6 (whole number written with digits only, from 1 to 10,000 inclusive). For any other non-empty quantity the system shall not calculate a total and shall show M-4 (not a valid positive whole number) or M-6 (above the maximum). | Must | **P:** Given price `100` and quantity `3`, When I click `Calculate Total`, Then the total `300.00` is displayed.<br>**N:** Given price `100` and quantity `2.5`, When I click `Calculate Total`, Then M-4 is shown next to the quantity input and no total is displayed (AC-5).<br>**N:** Given price `100` and quantity `-3`, When I click `Calculate Total`, Then M-4 is shown and no total is displayed (AC-4).<br>**N:** Given price `100` and quantity `abc`, `1e3`, `3.0`, `1,000`, `+3`, `0x10` or `٣` (Arabic-Indic digit) in turn, When I click `Calculate Total`, Then M-4 is shown and no total is displayed for each.<br>**B:** Given price `100` and quantity `0`, When I click `Calculate Total`, Then M-4 is shown.<br>**B:** Given price `100` and quantity `1` or `10000`, When I click `Calculate Total`, Then the total `100.00` or `1,000,000.00` is displayed.<br>**B:** Given price `100` and quantity `10001`, When I click `Calculate Total`, Then M-6 is shown and no total is displayed.<br>**B:** Given price `100` and quantity `007`, When I click `Calculate Total`, Then it is read as 7 and the total `700.00` is displayed. |
| FR-9 (S-FR 9) | The system shall compute Total Amount = Item Price × Quantity using exact decimal arithmetic, so that the displayed result equals the mathematically exact product (no binary floating-point error). | Must | **P:** Given price `100` and quantity `3`, When I click `Calculate Total`, Then the total is `300.00`.<br>**P:** Given price `19.99` and quantity `3`, When I click `Calculate Total`, Then the total is `59.97`.<br>**N:** Given price `0.10` and quantity `3`, When I click `Calculate Total`, Then the total is `0.30` and not `0.30000000000000004`.<br>**B:** Given price `1000000.00` and quantity `10000`, When I click `Calculate Total`, Then the total is `10,000,000,000.00`.<br>**B:** Given price `0.01` and quantity `1`, When I click `Calculate Total`, Then the total is `0.01`. |
| FR-10 (S-FR 10) | The system shall display the total in the same interaction as the button click, without a page reload and without any further user action. | Must | **P:** Given price `100` and quantity `3`, When I click `Calculate Total`, Then the total is visible on the same page with no other action and the page URL and page state are unchanged.<br>**N:** Given price is empty, When I click `Calculate Total`, Then no total appears now or later without a further click.<br>**B:** Given price `100` and quantity `3`, When I click `Calculate Total` twice quickly, Then the same total `300.00` is shown once, with no duplicate result element. |
| FR-11 (S-FR 11, AC-2 to AC-5) | The system shall display a validation message, using the exact text in section 5.3, next to each input that fails validation. When both inputs are invalid, the system shall show both messages. | Must | **P:** Given price `100` and quantity `3`, When I click `Calculate Total`, Then no validation message is visible.<br>**N:** Given price `abc` and quantity `2.5`, When I click `Calculate Total`, Then M-3 is shown next to the price input and M-4 next to the quantity input, and no total is displayed.<br>**N:** Given price is empty and quantity is empty, When I click `Calculate Total`, Then M-1 and M-2 are both shown.<br>**B:** Given price `1000000.01` and quantity `10001`, When I click `Calculate Total`, Then M-5 and M-6 are both shown. |
| FR-12 (Derived, AC-2 to AC-5) | The system shall remove any previously displayed total when a calculation attempt fails validation, so a stale total is never shown next to a validation message. | Must | **P:** Given a total `300.00` is displayed and I change quantity to `2.5`, When I click `Calculate Total`, Then the total `300.00` is no longer displayed and M-4 is shown.<br>**N:** Given a total `300.00` is displayed and I change nothing, When I click `Calculate Total`, Then `300.00` is still displayed and no message is shown.<br>**B:** Given no total has ever been displayed and price is empty, When I click `Calculate Total`, Then no total area content is shown. |
| FR-13 (Derived) | The system shall remove each validation message once its input passes validation on a later click, and shall remove all validation messages when a calculation succeeds. | Must | **P:** Given M-1 is shown and I enter price `100` with quantity `3`, When I click `Calculate Total`, Then M-1 is removed and the total `300.00` is displayed.<br>**N:** Given M-3 is shown for price `abc` and quantity is `3`, When I click `Calculate Total` without changing price, Then M-3 is shown once (not duplicated).<br>**B:** Given M-3 and M-4 are shown and I correct only the price, When I click `Calculate Total`, Then M-3 is removed, M-4 remains, and no total is displayed. |
| FR-14 (Derived, S-FR 10) | The system shall display the total with no currency symbol, exactly 2 decimal places, `.` as the decimal separator, and `,` as the thousands separator, independent of the browser locale, preceded by the label `Total Amount`. | Must | **P:** Given price `100` and quantity `3`, When I click `Calculate Total`, Then the display reads `Total Amount: 300.00`.<br>**N:** Given the browser locale is set to one that uses `,` as the decimal separator, When I calculate price `1.5` and quantity `1`, Then the display reads `Total Amount: 1.50`.<br>**B:** Given price `333.33` and quantity `3`, When I click `Calculate Total`, Then the display reads `Total Amount: 999.99`.<br>**B:** Given price `999.99` and quantity `1`, When I click `Calculate Total`, Then the display reads `Total Amount: 999.99` (no separator); Given price `1000` and quantity `1`, Then it reads `Total Amount: 1,000.00`. |
| FR-15 (Derived, AC-6) | The system shall keep the values the user typed in both inputs after every calculation attempt, successful or not. | Must | **P:** Given price `100` and quantity `3`, When I click `Calculate Total`, Then the inputs still contain `100` and `3`.<br>**N:** Given price `abc` and quantity `3`, When I click `Calculate Total`, Then the inputs still contain `abc` and `3`.<br>**B:** Given price `  25.50  `, When I click `Calculate Total`, Then the input still contains the text exactly as typed, including spaces. |
| FR-16 (Derived, AC-6) | The system shall evaluate the current values of both inputs on every click of `Calculate Total`, so that a later click after a change shows the total for the updated values. | Must | **P:** Given `300.00` is displayed for price `100` and quantity `3`, When I change the quantity to `4` and click `Calculate Total`, Then `Total Amount: 400.00` is displayed.<br>**P:** Given `300.00` is displayed, When I change the price to `50` and click `Calculate Total`, Then `Total Amount: 150.00` is displayed.<br>**N:** Given `300.00` is displayed, When I change the quantity to `0` and click `Calculate Total`, Then M-4 is shown and `300.00` is not displayed.<br>**B:** Given a total is displayed, When I click `Calculate Total` 10 times with unchanged inputs, Then the same total is displayed after each click. |
| FR-17 (Derived) | The system shall show no total and no validation message when the page first loads. | Must | **P:** Given I open the page, When it finishes loading, Then no total and no validation message is visible.<br>**N:** Given I open the page, When it finishes loading, Then no calculation has been run (no `Total Amount` text, not even `0.00`).<br>**B:** Given I reload the page after a successful calculation, When it finishes loading, Then the inputs are empty and no total is shown. |

## 4. Non-Functional Requirements

Source mapping: NFR-1 to NFR-6 correspond to source NFR 1 to 6 in the same order. NFR-7 onward are derived.

| ID | Category (security, performance, reliability, usability, maintainability, portability) | Requirement | Measurable target |
|----|----|----|----|
| NFR-1 (S-NFR 1) | Usability | The system shall present a simple interface limited to what the story needs. | The page contains exactly 2 input fields, 1 button, 1 total display area, and at most 2 validation message areas (one per input). Each input has a visible text label that is programmatically associated with it. Verified by a DOM check. |
| NFR-2 (S-NFR 2) | Performance | The system shall show the result or the validation messages quickly after the click. | From the click event to the updated display: ≤ 100 ms for any input, including the largest valid values (`1000000.00` × `10000`) and a 1,000-digit input. Automated part: a timing check in Node of the click-to-display logic path (validation, calculation, formatting and rendering of the result or messages); the median of 20 runs shall be ≤ 100 ms for any valid or invalid input (a median, not every single run). Manual part: browser paint time and perceived delay are not measured by the automated check and are confirmed by a manual spot check in a real browser. |
| NFR-3 (S-NFR 3) | Usability | The system shall show clear validation messages in plain language. | Each message is exactly one of M-1 to M-6; each is ≤ 80 characters; each names the field (`price` or `quantity`) and states the rule; none contains a stack trace, code, or technical term. Each message is placed next to its input and is exposed to assistive technology as an alert or as the description of its input. Verified by test. |
| NFR-4 (S-NFR 4) | Portability / Usability | The system shall be usable on desktop and mobile layouts. | At every viewport width from 320 px to 1920 px: no horizontal scrolling, no overlapping or clipped controls, text size ≥ 16 CSS px, and button height and width ≥ 44 CSS px. Verified at 320, 375, 768, 1280 and 1920 px widths. |
| NFR-5 (S-NFR 5) | Usability | The system shall display the total in the readable format defined in FR-14. | 100% of displayed totals match the pattern `Total Amount: <digits with optional comma groups>.<2 digits>`, i.e. `^Total Amount: \d{1,3}(,\d{3})*\.\d{2}$`. Verified by test over at least 10 sample inputs. |
| NFR-6 (S-NFR 6) | Reliability | The system shall handle invalid input without crashing. | 0 uncaught exceptions and 0 console errors for every input in the invalid-input lists in FR-5 to FR-8 and for a 10,000-character string in each field. After each invalid attempt, a later valid attempt still returns the correct total. Verified by test. |
| NFR-7 (Derived) | Security | The system shall render all user-supplied text as plain text only. | 0 uses of HTML-parsing APIs on user text (for example `innerHTML`) and 0 uses of `eval` or `Function`. Given the input `<img src=x onerror=alert(1)>` in either field, no element is created from it and no script runs. Verified by test and code search. |
| NFR-8 (Derived) | Security | The system shall hold no secrets and send no data. | 0 secrets, tokens or credentials in the source, output, or logs. 0 network requests made by the page during any calculation (the story says no backend). Verified by code search and a network check. |
| NFR-9 (Derived) | Security / Reliability | The system shall validate all input before use and shall not store it. | Every value is checked against R-1 to R-6 before any arithmetic. 0 values written to local storage, session storage, cookies, or any other storage. Verified by test. |
| NFR-10 (Derived) | Reliability | The system shall give the same result for the same input. | For the same pair of inputs, 100 repeated calculations give 100 identical displays, in any order of valid and invalid attempts. Verified by test. |
| NFR-11 (Derived) | Portability | The system shall run in current browsers without a build-time server or backend. | Works in the latest 2 stable major versions of Chrome, Edge, Firefox and Safari on desktop, and Chrome on Android and Safari on iOS. The delivered application is static files only (HTML, CSS and ES modules): 0 application servers, APIs, databases or build-time servers are needed to use the page. Any static file host serves it; running it locally needs a static file server, because browsers do not load ES modules from `file://`. Verified on at least one browser per engine (Chromium, Gecko, WebKit); the automated part is the static source scan and the local file-server tests, and the browser checks are manual (see A-17 for Chrome on Android and Safari on iOS). |
| NFR-12 (Derived) | Maintainability / Testability | The system shall allow the validation and calculation rules to be tested without a browser or a network. | 100% of the P, N and B scenarios in section 3 for FR-5 to FR-9, FR-11 and FR-14 are automated tests run with `node --test` on Node.js ≥ 20, and the full suite runs in ≤ 30 seconds with no network. |
| NFR-13 (Derived) | Usability | The system shall be fully operable using the keyboard. | A user can focus both inputs and the button with the Tab key and trigger a calculation with Enter or Space on the button, with 0 mouse actions. The focused control shows a visible focus indicator. Automated part: static checks in Node that both inputs have labels, the calculate control is a native `<button>` with `type="button"`, no element has a positive `tabindex` or another keyboard trap, a `:focus-visible` style rule exists, and no `outline: none` or `outline: 0` removes the focus indicator. Manual part, in a real browser: Tab order (first input, second input, button), visibility of the focus ring, and activation with Enter and with Space. |

Error-handling coverage: API failure, missing file, and empty repository do not apply because the story has no backend, no file input, and no repository (source §6 and §7). Invalid and empty input are covered by FR-5 to FR-8, FR-11 and NFR-6.

## 5. Data & Interfaces

### 5.1 Inputs

| Input | Label | Type | Rules |
|-------|-------|------|-------|
| Item price | `Item price` | Text typed by the user | R-1 to R-3 |
| Item quantity | `Item quantity` | Text typed by the user | R-4 to R-6 |
| Action | `Calculate Total` button | Click, or Enter/Space when focused | Triggers validation, then calculation |

### 5.2 Input format rules

Leading and trailing whitespace is removed before the rules are applied. A value that is empty after this is "empty" (FR-5, FR-6). Rules are applied in this order: empty check, format and positivity, maximum.

| Rule | Applies to | Rule text |
|------|-----------|-----------|
| R-1 | Price | Format: ASCII digits `0-9`, optionally followed by `.` and 1 or 2 ASCII digits. No sign, no exponent, no thousands separator, no inner spaces, no other characters. `.5` and `5.` are invalid. Leading zeros are allowed. |
| R-2 | Price | Value shall be greater than 0 (minimum `0.01`). A value of `0` or `0.00` is invalid. |
| R-3 | Price | Value shall be at most `1,000,000.00`. A value above it is "above the maximum". |
| R-4 | Quantity | Format: ASCII digits `0-9` only. No sign, no decimal point, no exponent, no thousands separator, no inner spaces, no other characters. `3.0` is invalid. Leading zeros are allowed. |
| R-5 | Quantity | Value shall be greater than 0 (minimum `1`). `0` is invalid. |
| R-6 | Quantity | Value shall be at most `10,000`. A value above it is "above the maximum". |

A value that fails R-1, R-2, R-4 or R-5 gets the "not valid" message. A value that passes R-1 and R-2 (or R-4 and R-5) but fails R-3 (or R-6) gets the "above the maximum" message. The largest possible total is `10,000,000,000.00`.

### 5.3 Validation message catalogue

| ID | Shown when | Exact text | Placed next to |
|----|-----------|-----------|----------------|
| M-1 | Price is empty | `Enter the item price.` | Price input |
| M-2 | Quantity is empty | `Enter the item quantity.` | Quantity input |
| M-3 | Price fails R-1 or R-2 | `Item price must be a number greater than 0 with up to 2 decimal places.` | Price input |
| M-4 | Quantity fails R-4 or R-5 | `Item quantity must be a whole number greater than 0.` | Quantity input |
| M-5 | Price fails R-3 | `Item price must not exceed 1,000,000.00.` | Price input |
| M-6 | Quantity fails R-6 | `Item quantity must not exceed 10,000.` | Quantity input |

### 5.4 Outputs

- Total display: `Total Amount: <total>`, for example `Total Amount: 300.00` (FR-14). Shown only after a successful calculation.
- Validation messages: the text from 5.3, shown only for the failed input.
- No output is written to a file, storage, or a server.

### 5.5 External systems

None. The application has no backend, database, or external API. Missing data is never invented. Where a value is not available in the source, this document says `Not Found`.

### 5.6 Source scenario traceability

| Source scenario | Covered by |
|-----------------|-----------|
| Scenario 1 — Successful calculation | FR-4, FR-9, FR-10, FR-14 |
| Scenario 2 — Empty price | FR-5, FR-11, FR-12 |
| Scenario 3 — Empty quantity | FR-6, FR-11, FR-12 |
| Scenario 4 — Negative values | FR-7, FR-8, FR-11, FR-12 |
| Scenario 5 — Decimal quantity | FR-8, FR-11, FR-12 |
| Scenario 6 — Recalculate | FR-15, FR-16, FR-13 |

## 6. Assumptions

Owner to confirm all assumptions: Product Owner. Each was chosen because the source does not say; none contradicts the source.

| # | Assumption | Related requirements |
|---|-----------|----------------------|
| A-1 | The exact validation message texts are those in 5.3. The source only says "appropriate". | FR-11, NFR-3 |
| A-2 | The total is shown with 2 decimal places, no currency symbol, `.` decimal separator and `,` thousands separator. The source shows `300` and says "valid currency unit" without naming one. `300.00` is read as satisfying "300". | FR-14, NFR-5 |
| A-3 | The price can have at most 2 decimal places, so the total is always exact to 2 decimals and no rounding is needed. | FR-7, FR-9 |
| A-4 | Price maximum is 1,000,000.00 and quantity maximum is 10,000. The source gives no limits. The largest total (10,000,000,000.00) stays exactly representable. | FR-7, FR-8 |
| A-5 | `0` is invalid for both fields, because the source says "positive". | FR-7, FR-8 |
| A-6 | Non-numeric text, exponent notation (`1e3`), signs (`+5`), thousands separators, hexadecimal, non-ASCII digits, `Infinity` and `NaN` are invalid. Leading and trailing spaces are ignored; inner spaces are invalid. Leading zeros are accepted. | FR-7, FR-8 |
| A-7 | `.` is the only decimal separator, whatever the browser locale. | FR-14 |
| A-8 | A failed calculation removes the previous total. The source does not say whether to keep it. | FR-12 |
| A-9 | Typed values are kept after every click, successful or not. | FR-15 |
| A-10 | Validation runs only when the button is activated, not while typing. The source says the total is shown after clicking the button. | FR-4, FR-10 |
| A-11 | When both inputs are invalid, both messages are shown at once. | FR-11 |
| A-12 | "Without noticeable delay" means ≤ 100 ms. | NFR-2 |
| A-13 | "Desktop and mobile layouts" means any viewport width from 320 px to 1920 px, and the supported browsers are the ones in NFR-11. The source names no breakpoint and no browser. | NFR-4, NFR-11 |
| A-14 | Priorities: all source "must" items are `Must`. Source "should" NFRs are binding in this document because they are testable. | Section 3, section 4 |
| A-15 | Pressing Enter inside an input field does not need to trigger a calculation. Only the button does (source FR 4). | FR-3, FR-4 |
| A-16 | The application has no network, storage, or login. This follows source §7 item 5 and §6. | NFR-8, NFR-9 |
| A-17 | Chrome on Android and Safari on iOS (and WebKit generally) are verified either on a static file host that the phone can reach, or by browser device emulation. If neither is done, the verification report states "not verified on a physical device". Accepted by the human at G3 (DR-7). | NFR-11 |
| A-18 | Two known limitations are accepted as risks by the human at G3: (a) on comma-decimal locales the numeric keypad may show `,` and `19,99` is rejected with M-3, which does not say that `.` is the separator (DR-17); (b) screen readers may not announce the error or total message again when its text does not change, or may announce it inconsistently when it becomes visible (DR-19). Neither changes a calculated total. The message texts are not changed (see O-1). | FR-7, FR-11, NFR-3 |

## 7. Constraints

- Browser-only application. No backend and no database (source §7 item 5, §6).
- The browser must support JavaScript (source §7 item 2). Behaviour with JavaScript disabled is not specified and is not required.
- Single user, single item, single page (source §7 item 1, §6).
- Project conventions: ES-module JavaScript, Node.js ≥ 20 for tests, `node:test` as the test runner, and user text rendered as plain text only (`textContent`).
- Requirements state what the system does, not how. Design choices belong in `docs/architecture.md`.

## 8. Open Items

None of these block design. Each has a default recorded in section 6. Owner: Product Owner.

| # | Open item | Default used | Needed before |
|---|-----------|--------------|---------------|
| O-1 | Confirm the exact validation message texts (A-1). | Texts in 5.3 | Approval of this document |
| O-2 | Confirm the display format of the total: currency symbol, decimals, separators (A-2, A-7). | 2 decimals, no symbol, `,` grouping | Approval of this document |
| O-3 | Confirm the maximum price and quantity (A-4). | 1,000,000.00 and 10,000 | Approval of this document |
| O-4 | Confirm that a failed calculation clears the previous total (A-8). | Clear it | Approval of this document |
| O-5 | Confirm the supported browsers and the width range (A-13). | Section NFR-4 and NFR-11 | Approval of this document |
| O-6 | Confirm that prices with more than 2 decimal places are rejected (A-3). | Rejected with M-3 | Approval of this document |
| O-7 | Mobile and WebKit verification approach (A-17) and the accepted known limitations (A-18). Accepted by the human at G3; recorded so the verification report and README disclose them. | Static host or device emulation; otherwise "not verified on a physical device" | Verification report |

## 9. Clarification Log

| # | Question | Answer | Answered by | Date |
|---|----------|--------|-------------|------|
| 1 | Exact validation message texts | Not Found — no human answer received; default A-1 used | Not Found | 2026-12-01 |
| 2 | Decimal places, rounding, currency symbol and format of the total | Not Found — no human answer received; default A-2, A-3, A-7 used | Not Found | 2026-12-01 |
| 3 | Maximum price and quantity | Not Found — no human answer received; default A-4 used | Not Found | 2026-12-01 |
| 4 | Is `0` valid, and how are non-numeric text, whitespace, exponent notation and very large numbers handled? | Not Found — no human answer received; defaults A-5, A-6 used (`0` is invalid, as the story says "positive") | Not Found | 2026-12-01 |
| 5 | Is the previous total cleared when a later calculation fails? | Not Found — no human answer received; default A-8 used | Not Found | 2026-12-01 |
| 6 | Supported browsers and mobile breakpoint | Not Found — no human answer received; default A-13 used | Not Found | 2026-12-01 |
| 7 | DR-1: NFR-11 says "0 server components are needed to use the page", but ES modules need a local static file server. Option A (reword; static files only, any static host, local static server) or option B (bundle to a classic script)? | Option A accepted. NFR-11 reworded in Version 2. Option B rejected. | Human at G3 | 2026-12-01 |
| 8 | DR-2 / DR-22: Should NFR-2 and NFR-13 state which parts of their verification are automated and which are manual? | Yes. NFR-2 and NFR-13 reworded in Version 2 (NFR-2 target is the median of 20 runs ≤ 100 ms in Node; browser paint and Tab/focus behaviour are manual). | Human at G3 | 2026-12-01 |
| 9 | DR-7: How are Chrome on Android and Safari on iOS verified when the local server binds only to `127.0.0.1`? | Accepted: a reachable static host or browser device emulation; the report says "not verified on a physical device" if neither is done. No `--host` flag. Recorded as A-17 and O-7. | Human at G3 | 2026-12-01 |
| 10 | DR-17 and DR-19: Accept the comma-keypad limitation and the live-region announcement limitation as known risks? | Accepted as known limitations; recorded as A-18 and O-7. | Human at G3 | 2026-12-01 |

### Revision History

| Version | Date | Change | Trigger |
|---------|------|--------|---------|
| 1 | 2026-12-01 | First version, approved. | Requirements analysis of the user story |
| 2 | 2026-12-01 | Wording only: NFR-11 (static files only; local static server), NFR-2 (automated vs manual verification, median of 20 runs), NFR-13 (automated static checks vs manual keyboard checks). Added A-17, A-18, O-7 and Clarification Log rows 7 to 10. No other requirement changed; no ID renumbered. | Design review DR-1, DR-2, DR-22 and human approval at G3 |
