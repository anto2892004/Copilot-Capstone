# Traceability Matrix — Calculate Total Bill

Rebuilt by docs-sync from the current artifacts. Last rebuilt after: Stage 5 Implementation, group P1 (`docs/impl-plan.md`, Version 1, Approved, 40 tasks T-01 to T-40; T-01 to T-12 `Done`, T-13 to T-40 `Todo`). Design review basis: `docs/design-review.md` Version 2.1 (Rounds 1 and 2, G3 closure). Architecture basis: `docs/architecture.md` **Version 2.1, Approved** (based on requirements v2; G3 decisions applied). Requirements basis: `docs/requirements.md` **Version 2, Approved** (NFR-11, NFR-2, NFR-13 reworded; A-17, A-18, O-7 and Clarification Log rows 7 to 10 added; no ID renumbered).
Artifacts present: `user-story/user-story.txt`, `docs/requirements.md`, `docs/architecture.md`, `docs/design-review.md`, `docs/impl-plan.md`, the P0 scaffolding (`package.json` T-01, `.gitattributes` T-02, `README.md` and `CHANGELOG.md` stubs T-03, `.gitignore` verified unchanged T-04, `tests/fixtures/invalid-inputs.js` T-05), and the P1 code and tests: `src/validation-messages.js` (T-06), `src/money-formatter.js` (T-07), `src/input-validator.js` (T-08 to T-10), `src/bill-calculator.js` (T-11), with `tests/validation-messages.test.js` (T-06, T-12), `tests/money-formatter.test.js` (T-07), `tests/input-validator.test.js` (T-08 to T-10), `tests/bill-calculator.test.js` (T-11). `npm test` at this rebuild: 69 tests, 69 pass, 0 fail (9 in bill-calculator, 14 in validation-messages, 39 in input-validator, 7 in money-formatter). Not yet produced: `src/bill-renderer.js`, `src/bill-controller.js`, `src/app.js`, `index.html`, `styles.css`, `tests/fixtures/fake-dom.js`, the other test files, `scripts/serve.mjs` and `scripts/static-handler.mjs` (T-21 to T-25), `docs/manual-checklist.md` (T-35). No `.env.example` exists and none is planned: no environment variable is read (architecture section 6.4, T-04; confirmed absent).
In section 2, the Code column lists a file only where a plan task that covers the requirement created it, and the Test column lists a `*.test.js` file only where a test title in it starts with that requirement ID (taken by searching `tests/*.test.js` for `FR-<n>` and `NFR-<n>`; every one of the 69 titles carries an ID). Otherwise the cell stays `Not Found`. The fixture is test data, not a test, and the T-05 discovery run is a recorded run, not a test file.
The Architecture component column is taken from `docs/architecture.md` section 12 (component names as in section 4). The Plan task(s) column is taken from `docs/impl-plan.md` section 7 (identical to the `Covers` column of the section 1 task table; checked). `StaticServer` = `scripts/static-handler.mjs` + `scripts/serve.mjs` (local tooling, not part of the page); `App` = `src/app.js` exporting `createApp(doc)`; `Test suite` = `tests/`. `Not Found` means the downstream artifact does not exist yet (code and tests). Plan task IDs `T-nn` (two digits) are not the architecture technology choices `T-1` to `T-11`.

## 1. Source story to requirements

| Source item | Requirement(s) in `docs/requirements.md` | Status |
|-------------|------------------------------------------|--------|
| S-FR 1 | FR-1 | Covered |
| S-FR 2 | FR-2 | Covered |
| S-FR 3 | FR-3 | Covered |
| S-FR 4 | FR-4 | Covered |
| S-FR 5 | FR-5 | Covered |
| S-FR 6 | FR-6 | Covered |
| S-FR 7 | FR-7 | Covered |
| S-FR 8 | FR-8 | Covered |
| S-FR 9 | FR-9 | Covered |
| S-FR 10 | FR-10, FR-14 | Covered |
| S-FR 11 | FR-11 | Covered |
| Scenario 1 (AC-1) | FR-4, FR-9, FR-10, FR-14 | Covered |
| Scenario 2 (AC-2) | FR-5, FR-11, FR-12 | Covered |
| Scenario 3 (AC-3) | FR-6, FR-11, FR-12 | Covered |
| Scenario 4 (AC-4) | FR-7, FR-8, FR-11, FR-12 | Covered |
| Scenario 5 (AC-5) | FR-8, FR-11, FR-12 | Covered |
| Scenario 6 (AC-6) | FR-13, FR-15, FR-16 | Covered |
| S-NFR 1 | NFR-1 | Covered |
| S-NFR 2 | NFR-2 | Covered |
| S-NFR 3 | NFR-3 | Covered |
| S-NFR 4 | NFR-4 | Covered |
| S-NFR 5 | NFR-5 | Covered |
| S-NFR 6 | NFR-6 | Covered |

## 2. Requirement to design, plan, code and tests

| Requirement ID | Origin | Architecture component | Plan task(s) | Code file(s) | Test(s) | Status |
|----------------|--------|------------------------|--------------|--------------|---------|--------|
| FR-1 | S-FR 1 | `index.html`, `styles.css` | T-18, T-28 | Not Found | Not Found | Planned; code, tests not started |
| FR-2 | S-FR 2 | `index.html` | T-18, T-28 | Not Found | Not Found | Planned; code, tests not started |
| FR-3 | S-FR 3 | `index.html`, `App`, `BillController` | T-16, T-18, T-20, T-28 | Not Found | Not Found | Planned; code, tests not started |
| FR-4 | S-FR 4, AC-1 | `BillController`, `InputValidator`, `BillCalculator`, `MoneyFormatter`, `BillRenderer` | T-16, T-17, T-26 | Not Found | Not Found | Planned; code, tests not started |
| FR-5 | S-FR 5, AC-2 | `InputValidator`, `ValidationMessages` | T-08, T-10, T-26 | `src/input-validator.js`, `src/validation-messages.js` | `tests/input-validator.test.js` | In progress; T-08, T-10 Done (validator rule and messages); T-26 (integration) Todo |
| FR-6 | S-FR 6, AC-3 | `InputValidator`, `ValidationMessages` | T-09, T-10, T-26 | `src/input-validator.js`, `src/validation-messages.js` | `tests/input-validator.test.js` | In progress; T-09, T-10 Done; T-26 (integration) Todo |
| FR-7 | S-FR 7, AC-4 | `InputValidator`, `ValidationMessages` | T-08, T-10, T-26, T-36 | `src/input-validator.js`, `src/validation-messages.js` | `tests/input-validator.test.js` | In progress; T-08, T-10 Done; T-26, T-36 Todo; known limitation accepted at G3: RK-8 / DR-17 / A-18 (a) (comma keypad, M-3 text unchanged); disclosed in README by T-36 |
| FR-8 | S-FR 8, AC-4, AC-5 | `InputValidator`, `ValidationMessages` | T-09, T-10, T-26 | `src/input-validator.js`, `src/validation-messages.js` | `tests/input-validator.test.js` | In progress; T-09, T-10 Done; T-26 (integration) Todo |
| FR-9 | S-FR 9 | `BillCalculator`, `InputValidator` | T-08, T-11, T-26 | `src/bill-calculator.js`, `src/input-validator.js` | `tests/bill-calculator.test.js`, `tests/input-validator.test.js` | In progress; T-08, T-11 Done (exact cents, product); T-26 (integration) Todo |
| FR-10 | S-FR 10 | `BillController`, `BillRenderer`, `index.html` | T-15, T-16, T-18, T-27 | Not Found | Not Found | Planned; code, tests not started |
| FR-11 | S-FR 11, AC-2 to AC-5 | `ValidationMessages`, `BillRenderer`, `BillController` | T-06, T-12, T-14, T-16, T-26, T-27, T-36 | `src/validation-messages.js` | `tests/validation-messages.test.js` | In progress; T-06, T-12 Done (message texts and limit sync); renderer, controller, integration, README Todo; see A-18 (accepted limitations (a) and (b)) |
| FR-12 | Derived, AC-2 to AC-5 | `BillRenderer`, `BillController` | T-14, T-27 | Not Found | Not Found | Planned; code, tests not started |
| FR-13 | Derived | `BillRenderer` | T-14, T-27 | Not Found | Not Found | Planned; code, tests not started |
| FR-14 | Derived, S-FR 10 | `MoneyFormatter`, `BillRenderer` | T-07, T-14, T-26 | `src/money-formatter.js` | `tests/money-formatter.test.js` | In progress; T-07 Done (`formatCents`); T-14, T-26 Todo |
| FR-15 | Derived, AC-6 | `BillController`, `BillRenderer` | T-15, T-17, T-27 | Not Found | Not Found | Planned; code, tests not started |
| FR-16 | Derived, AC-6 | `BillController` | T-16, T-17, T-26, T-27 | Not Found | Not Found | Planned; code, tests not started |
| FR-17 | Derived | `index.html`, `App`, `BillRenderer` | T-14, T-15, T-18, T-20, T-27 | Not Found | Not Found | Planned; code, tests not started |
| NFR-1 | S-NFR 1 | `index.html`, `styles.css` | T-18, T-19, T-28 | Not Found | Not Found | Planned; code, tests not started |
| NFR-2 | S-NFR 2 | `BillController`, `InputValidator`, `BillCalculator`, `MoneyFormatter`, Test suite | T-10, T-33, T-35, T-36 | `src/input-validator.js` | `tests/input-validator.test.js` | In progress; T-10 Done (digit-guard test); T-33, T-35, T-36 Todo; partly automated (architecture section 9.2; requirements v2: median of 20 runs in Node, browser paint is manual); wording reworded in requirements v2 (DR-2); DR-22 planned in T-33 (test and title), T-35 and T-36 (wording); browser spot check planned in T-35 (see 4.4) |
| NFR-3 | S-NFR 3 | `ValidationMessages`, `BillRenderer`, `index.html` | T-06, T-12, T-14, T-18, T-35, T-36 | `src/validation-messages.js` | `tests/validation-messages.test.js` | In progress; T-06, T-12 Done (message texts); renderer, page, checklist, README Todo; known limitation accepted at G3: RK-5 / DR-19 / A-18 (b) (live-region announcement); screen-reader spot check in T-35, disclosure in T-36 |
| NFR-4 | S-NFR 4 | `styles.css`, `index.html` | T-19, T-30, T-35 | Not Found | Not Found | Planned; code, tests not started; partly automated (architecture section 9.2) |
| NFR-5 | S-NFR 5 | `MoneyFormatter`, `BillRenderer`, `styles.css` | T-07, T-14, T-19, T-35 | `src/money-formatter.js` | `tests/money-formatter.test.js` | In progress; T-07 Done (display pattern test on `formatCents`); T-14, T-19, T-35 Todo; partly automated (architecture section 9.2, manual row optional) |
| NFR-6 | S-NFR 6 | `InputValidator`, `BillController`, `App` | T-05, T-10, T-20, T-32, T-35 | `tests/fixtures/invalid-inputs.js` (T-05, fixture data only), `src/input-validator.js` | `tests/input-validator.test.js` | In progress; T-05, T-10 Done (validator never throws on 10,000-character input); controller, app, T-32, T-35 Todo |
| NFR-7 | Derived | `BillRenderer`, `index.html`, `App` | T-13, T-14, T-15, T-18, T-20, T-29 | Not Found | Not Found | Planned; code, tests not started |
| NFR-8 | Derived | `index.html`, Test suite | T-04, T-18, T-29, T-34, T-35, T-36, T-37 | `.gitignore` (T-04, checked, no change; `.env.example` absent) | Not Found | Planned; T-04 Done (baseline recorded); `index.html`, scans and tests not started; partly automated (architecture section 9.2) |
| NFR-9 | Derived | `InputValidator`, `BillController`, `App` | T-08, T-09, T-10, T-16, T-17, T-20, T-29 | `src/input-validator.js` | `tests/input-validator.test.js` | In progress; T-08, T-09, T-10 Done (precedence, non-string input); T-16, T-17, T-20, T-29 Todo |
| NFR-10 | Derived | `BillController`, `BillCalculator`, `MoneyFormatter` | T-07, T-11, T-32 | `src/bill-calculator.js`, `src/money-formatter.js` | `tests/bill-calculator.test.js`, `tests/money-formatter.test.js`, `tests/input-validator.test.js` | In progress; T-07, T-11 Done (pure functions give equal results); T-32 Todo |
| NFR-11 | Derived | `index.html`, `App`, `StaticServer` | T-01, T-18, T-21, T-22, T-23, T-24, T-25, T-31, T-35, T-36, T-37, T-38 | `package.json` (T-01; `start` script targets `scripts/serve.mjs`, which does not exist until T-25) | Not Found | Planned; T-01 Done (script strings match architecture sections 9 and 10); page and server code, tests not started; partly automated (architecture section 9.2); wording applied in requirements v2 (DR-1 option A, RK-1 resolved); mobile/WebKit approach decided at G3 (DR-7, A-17, O-7, RK-9), checklist item in T-35; DR-20 planned in T-24 and T-25, DR-23 in T-23 and T-25; static source scan planned in T-31 (see 4.4) |
| NFR-12 | Derived | `InputValidator`, `BillCalculator`, `MoneyFormatter`, `BillController`, `BillRenderer`, Test suite | T-01, T-02, T-03, T-05, T-07, T-08, T-09, T-10, T-11, T-13, T-16, T-17, T-38, T-39, T-40 | `package.json` (T-01), `.gitattributes` (T-02), `README.md` and `CHANGELOG.md` stubs (T-03), `tests/fixtures/invalid-inputs.js` (T-05), `src/money-formatter.js` (T-07), `src/input-validator.js` (T-08 to T-10), `src/bill-calculator.js` (T-11) | `tests/bill-calculator.test.js`, `tests/money-formatter.test.js` | In progress; T-01, T-02, T-03, T-05, T-07 to T-11 Done; `BillController`, `BillRenderer` code and tests not started; 30-second full-suite check planned in T-40 (architecture section 11); DR-21 planned in T-03, T-38, T-39 (and final docs T-36, T-37) |
| NFR-13 | Derived | `index.html`, `styles.css` | T-18, T-19, T-28, T-30, T-35 | Not Found | Not Found | Planned; code, tests not started; partly automated (architecture section 9.2); wording reworded in requirements v2 (DR-2); keyboard-trap static check (nit c) in T-28 |

## 3. Summary

- Functional requirements: 17 (11 from the story, 6 derived). All listed above.
- Non-functional requirements: 13 (6 from the story, 7 derived). All listed above.
- Downstream coverage: architecture 30/30, plan 30/30, code 16/30 (FR-5 to FR-9, FR-11, FR-14, NFR-2, NFR-3, NFR-5, NFR-6, NFR-9, NFR-10 from P1 `src/` code; NFR-8, NFR-11, NFR-12 from P0 scaffolding), tests 14/30 (FR-5 to FR-9, FR-11, FR-14, NFR-2, NFR-3, NFR-5, NFR-6, NFR-9, NFR-10, NFR-12). A requirement is not marked fully verified until every covering plan task is `Done`.
- Plan (`docs/impl-plan.md`): 40 tasks (P0 5, P1 7, P2 15, P3 13); status Todo 28, Done 12 (T-01 to T-12, all of P0 and P1); Blocked 0; 81 dependency edges; critical path 14 tasks. Carried items DR-20 to DR-23, the NFR-12 30-second check and nits a to e each have a task (section 4.3).
- Design review (`docs/design-review.md`, 23 findings DR-1 to DR-23): resolved in architecture v2: DR-2 to DR-6, DR-8 to DR-16, DR-18 (15); decided by the human at G3: DR-1 (option A, applied in requirements v2), DR-7 (accepted), DR-17 (accepted risk), DR-19 (accepted risk) (4); carried to the implementation plan: DR-20, DR-21, DR-22, DR-23 (4), now planned (section 4.3). Open at G3: 0.

## 4. Drift status (semantic items, reported not fixed)

### 4.1 G2 items D-1 to D-5, mapped to design-review findings

| # | Review finding | Items | State after G3 | Evidence |
|---|----------------|-------|----------------|----------|
| D-1 | DR-1 | NFR-11, architecture T-2 / section 10 / RK-1 | **Resolved** (option A) | `docs/requirements.md` v2 NFR-11 now says static files only, any static file host, local use needs a static file server; Clarification Log row 7; architecture v2.1 RK-1 "Resolved", T-2, section 10; Clarification Log and Revision History row "Version 2". |
| D-2 | DR-2 | NFR-2, NFR-13, architecture sections 9.2 and 12 | **Resolved** | Architecture v2 section 9.2 is the single list (NFR-2, NFR-4, NFR-5, NFR-8, NFR-11, NFR-13), section 12 points to it; requirements v2 NFR-2 and NFR-13 name the automated and the manual part; Clarification Log row 8. |
| D-3 | DR-3 | Architecture sections 4 and 12 | Resolved in architecture v2 | "Covers" column removed from section 4; section 12 is the only requirement-to-component map. |
| D-4 | DR-4 | Architecture risk IDs vs requirement rule IDs | Resolved in architecture v2 | Risks are `RK-1` to `RK-9`; `R-1` to `R-6` stay requirement rules; this file uses RK-n. |
| D-5 | DR-5 | Architecture section 12 rows NFR-8, NFR-11 | Resolved in architecture v2 | Only component names from section 4 are used. |

### 4.2 Design review findings decided at G3

| # | Items | Decision (human, G3: "approve", recommended answers) | Evidence |
|---|-------|------------------------------------------------------|----------|
| DR-1 | NFR-11, T-2, RK-1 | Option A: static files only; NFR-11 reworded | requirements v2 NFR-11, Clarification Log row 7; architecture v2.1 RK-1 |
| DR-7 | NFR-11, section 9.2, RK-9 | Accepted: reachable static host or device emulation; "not verified on a physical device" otherwise; no `--host` | requirements A-17, O-7, Clarification Log row 9; architecture v2.1 T-2 (e), section 9.2, RK-9 |
| DR-17 | FR-7, M-3, RK-8 | Accepted risk: comma keypad, M-3 text unchanged | requirements A-18 (a), O-7, Clarification Log row 10; architecture v2.1 RK-8 |
| DR-19 | NFR-3, RK-5 | Accepted risk: live-region announcement; screen-reader spot check on the manual checklist | requirements A-18 (b), O-7, Clarification Log row 10; architecture v2.1 RK-5 |

### 4.3 Carried to the implementation plan (architecture section 11, "Carried to implementation plan")

All carried items are now planned. State: **Planned** (tasks exist and are `Todo`, except the T-03 stubs for DR-21, which are `Done`; none of the carried checks has code or tests yet).

| # | Items | Summary | Plan task(s) (`docs/impl-plan.md`, "Carried items and notes") | State |
|---|-------|---------|--------------------------------------------------------------|-------|
| DR-20 | NFR-11 (`StaticServer`), architecture sections 4, 8, 9.1, 10 | Loopback-only bind testable: `LISTEN_HOST` and `startServer({ port, rootDir })` in `static-handler.mjs`, `rootDir` from `import.meta.url`, a test that fails if the host changes. | T-24 (code and test), T-25 (CLI uses it) | Planned |
| DR-21 | NFR-12, architecture sections 9.1 and 10 | Docs checks must not turn `npm test` red; hard-coded expected test-file list. | T-03 (stubs), T-36 and T-37 (final docs), T-38 (docs assertions), T-39 (hard-coded list) | Planned |
| DR-22 | NFR-2, architecture sections 9.1, 9.2, 11 | Median of 20 runs, one 100 ms threshold, logic path only. | T-33 (test and title), T-35 and T-36 (wording) | Planned |
| DR-23 | NFR-11 (`StaticServer`), architecture sections 4, 7, 9.1 | Strict `parsePort`, CLI error behaviour, missing `src`. | T-23, T-25, T-24 (missing `src`) | Planned |
| NFR-12 check | NFR-12 | Full suite (`npm test`) completes within 30 seconds, no network. | T-40 | Planned |
| Nit (a) | NFR-11 | Static source scan not in architecture section 9.1. | T-31 | Planned |
| Nit (b) | NFR-2 | Browser spot check: optional in architecture, required wording in requirements v2. | T-35 | Planned |
| Nit (c) | NFR-13 | Keyboard-trap wording: `type="button"`, no positive `tabindex`, no trap. | T-28 | Planned |
| Nit (d) | NFR-11 | `static-server.test.js` tests `scripts/static-handler.mjs`. | T-21 to T-25 | Planned |
| Nit (e) | NFR-3, FR-7, NFR-11 | A-17, A-18, DR-17, DR-19 disclosed in README and verification report; manual checklist documented, not automated. | T-35, T-36 | Planned |

### 4.4 Remaining semantic observations (reported to owners, see the DOCS-SYNC REPORT)

- Resolved since the previous rebuild: `docs/design-review.md` is now Version 2.1 and its Status cells and AD-7, AD-8, AD-15 read "decided at G3"; the remaining word "pending" appears only inside quoted historical evidence (lines 88, 98, 100).
- NFR-11 "static source scan": the plan adds it in T-31 (plan decision 6); architecture section 9.1 and section 9.2 still do not list it (owner: architect, accept or update).
- NFR-2 manual spot check: the plan makes it a checklist item in T-35 (requirements v2 wins, plan decision 5); architecture section 9.2 still says "optional" (owner: architect).
- `StaticServer` split: the plan puts `startServer`, `LISTEN_HOST` and `DEFAULT_PORT` in `scripts/static-handler.mjs` and keeps `scripts/serve.mjs` free of `listen(` (T-21, T-24, T-25, DR-20); architecture section 4 and section 10 still say `serve.mjs` "builds the allow-list, creates the server, listens on `127.0.0.1`" and list only three exports for the handler (owner: architect).
- Plan files not in architecture section 10: `.gitattributes` (T-02), `docs/manual-checklist.md` (T-35). Plan test additions not in architecture section 9.1: NFR-11 static scan, requirement-ID guard (T-39), no-network scan (T-40).
- Resolved since the previous rebuild: the stale "not a git repository" statement and RK-P1 are now closed in `docs/impl-plan.md`, and RK-P4 now says "Seven tasks"; the plan header reads Status Approved.
- P1 checks (this pass): code equals architecture sections 4, 5.2, 6 and 6.2. Exports: `VALIDATION_MESSAGES` (frozen, keys `M-1` to `M-6`), `formatCents`, `validatePrice`, `validateQuantity`, `MAX_PRICE_CENTS = 100000000n`, `MAX_QUANTITY = 10000n`, `calculateTotalCents` (throws `TypeError` for a non-`BigInt` argument); `MAX_WHOLE_DIGITS_PRICE = 7` and `MAX_DIGITS_QUANTITY = 5` are module-private (T-08, T-09). Result shapes are `{ isValid: true, cents }`, `{ isValid: true, quantity }` and `{ isValid: false, messageId, message }`. The six message texts in `src/validation-messages.js` equal `docs/requirements.md` section 5.3 and `docs/architecture.md` section 6.2 character for character (compared by script, all printable ASCII); the limits in M-5 (`1,000,000.00`) and M-6 (`10,000`) match the constants (tests `FR-11 M-5 text contains the price limit...` and the M-6 twin). No semantic conflict found in P1. `.env.example` absent; `src/` reads no environment variable.
- P0 checks (earlier pass, still true): `package.json` scripts and fields equal architecture sections 9 and 10 (`test` = `node --test`, `start` = `node scripts/serve.mjs`, no dependencies, engines `node >=20`); `tests/fixtures/invalid-inputs.js` has the exports named in T-05 and architecture section 9.1 and imports nothing from `src/`; `.gitattributes` is `* text=auto` (T-02); `.env.example` is absent (T-04). Expected, not a conflict: `npm start` points at `scripts/serve.mjs`, which does not exist until T-25.
