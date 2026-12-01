# Traceability Matrix — Calculate Total Bill

Rebuilt by docs-sync from the current artifacts. Last rebuilt after: Stage 3 Design review, second pass after human gate G3 (`docs/design-review.md`, Version 2, Rounds 1 and 2). Architecture basis: `docs/architecture.md` **Version 2.1, Approved** (based on requirements v2; G3 decisions applied). Requirements basis: `docs/requirements.md` **Version 2, Approved** (NFR-11, NFR-2, NFR-13 reworded; A-17, A-18, O-7 and Clarification Log rows 7 to 10 added; no ID renumbered).
Artifacts present: `user-story/user-story.txt`, `docs/requirements.md`, `docs/architecture.md`, `docs/design-review.md`. Not yet produced: `docs/impl-plan.md`, code, tests.
The Architecture component column is taken from `docs/architecture.md` section 12 (component names as in section 4). `StaticServer` = `scripts/static-handler.mjs` + `scripts/serve.mjs` (local tooling, not part of the page); `App` = `src/app.js` exporting `createApp(doc)`; `Test suite` = `tests/`. `Not Found` means the downstream artifact does not exist yet.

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
| FR-1 | S-FR 1 | `index.html`, `styles.css` | Not Found | Not Found | Not Found | Designed; plan, code, tests not started |
| FR-2 | S-FR 2 | `index.html` | Not Found | Not Found | Not Found | Designed; plan, code, tests not started |
| FR-3 | S-FR 3 | `index.html`, `App`, `BillController` | Not Found | Not Found | Not Found | Designed; plan, code, tests not started |
| FR-4 | S-FR 4, AC-1 | `BillController`, `InputValidator`, `BillCalculator`, `MoneyFormatter`, `BillRenderer` | Not Found | Not Found | Not Found | Designed; plan, code, tests not started |
| FR-5 | S-FR 5, AC-2 | `InputValidator`, `ValidationMessages` | Not Found | Not Found | Not Found | Designed; plan, code, tests not started |
| FR-6 | S-FR 6, AC-3 | `InputValidator`, `ValidationMessages` | Not Found | Not Found | Not Found | Designed; plan, code, tests not started |
| FR-7 | S-FR 7, AC-4 | `InputValidator`, `ValidationMessages` | Not Found | Not Found | Not Found | Designed; plan, code, tests not started; known limitation accepted at G3: RK-8 / DR-17 / A-18 (a) (comma keypad, M-3 text unchanged) |
| FR-8 | S-FR 8, AC-4, AC-5 | `InputValidator`, `ValidationMessages` | Not Found | Not Found | Not Found | Designed; plan, code, tests not started |
| FR-9 | S-FR 9 | `BillCalculator`, `InputValidator` | Not Found | Not Found | Not Found | Designed; plan, code, tests not started |
| FR-10 | S-FR 10 | `BillController`, `BillRenderer`, `index.html` | Not Found | Not Found | Not Found | Designed; plan, code, tests not started |
| FR-11 | S-FR 11, AC-2 to AC-5 | `ValidationMessages`, `BillRenderer`, `BillController` | Not Found | Not Found | Not Found | Designed; plan, code, tests not started; see A-18 (accepted limitations (a) and (b)) |
| FR-12 | Derived, AC-2 to AC-5 | `BillRenderer`, `BillController` | Not Found | Not Found | Not Found | Designed; plan, code, tests not started |
| FR-13 | Derived | `BillRenderer` | Not Found | Not Found | Not Found | Designed; plan, code, tests not started |
| FR-14 | Derived, S-FR 10 | `MoneyFormatter`, `BillRenderer` | Not Found | Not Found | Not Found | Designed; plan, code, tests not started |
| FR-15 | Derived, AC-6 | `BillController`, `BillRenderer` | Not Found | Not Found | Not Found | Designed; plan, code, tests not started |
| FR-16 | Derived, AC-6 | `BillController` | Not Found | Not Found | Not Found | Designed; plan, code, tests not started |
| FR-17 | Derived | `index.html`, `App`, `BillRenderer` | Not Found | Not Found | Not Found | Designed; plan, code, tests not started |
| NFR-1 | S-NFR 1 | `index.html`, `styles.css` | Not Found | Not Found | Not Found | Designed; plan, code, tests not started |
| NFR-2 | S-NFR 2 | `BillController`, `InputValidator`, `BillCalculator`, `MoneyFormatter`, Test suite | Not Found | Not Found | Not Found | Designed; plan, code, tests not started; partly automated (architecture section 9.2; requirements v2: median of 20 runs in Node, browser paint is manual); wording reworded in requirements v2 (DR-2); DR-22 carried to the plan |
| NFR-3 | S-NFR 3 | `ValidationMessages`, `BillRenderer`, `index.html` | Not Found | Not Found | Not Found | Designed; plan, code, tests not started; known limitation accepted at G3: RK-5 / DR-19 / A-18 (b) (live-region announcement) |
| NFR-4 | S-NFR 4 | `styles.css`, `index.html` | Not Found | Not Found | Not Found | Designed; plan, code, tests not started; partly automated (architecture section 9.2) |
| NFR-5 | S-NFR 5 | `MoneyFormatter`, `BillRenderer`, `styles.css` | Not Found | Not Found | Not Found | Designed; plan, code, tests not started; partly automated (architecture section 9.2, manual row optional) |
| NFR-6 | S-NFR 6 | `InputValidator`, `BillController`, `App` | Not Found | Not Found | Not Found | Designed; plan, code, tests not started |
| NFR-7 | Derived | `BillRenderer`, `index.html`, `App` | Not Found | Not Found | Not Found | Designed; plan, code, tests not started |
| NFR-8 | Derived | `index.html`, Test suite | Not Found | Not Found | Not Found | Designed; plan, code, tests not started; partly automated (architecture section 9.2) |
| NFR-9 | Derived | `InputValidator`, `BillController`, `App` | Not Found | Not Found | Not Found | Designed; plan, code, tests not started |
| NFR-10 | Derived | `BillController`, `BillCalculator`, `MoneyFormatter` | Not Found | Not Found | Not Found | Designed; plan, code, tests not started |
| NFR-11 | Derived | `index.html`, `App`, `StaticServer` | Not Found | Not Found | Not Found | Designed; plan, code, tests not started; partly automated (architecture section 9.2); wording applied in requirements v2 (DR-1 option A, RK-1 resolved); mobile/WebKit approach decided at G3 (DR-7, A-17, O-7, RK-9); DR-20 and DR-23 carried to the plan |
| NFR-12 | Derived | `InputValidator`, `BillCalculator`, `MoneyFormatter`, `BillController`, `BillRenderer`, Test suite | Not Found | Not Found | Not Found | Designed; plan, code, tests not started; 30-second full-suite check carried to the plan (architecture section 11); DR-21 carried to the plan |
| NFR-13 | Derived | `index.html`, `styles.css` | Not Found | Not Found | Not Found | Designed; plan, code, tests not started; partly automated (architecture section 9.2); wording reworded in requirements v2 (DR-2, DR-22) |

## 3. Summary

- Functional requirements: 17 (11 from the story, 6 derived). All listed above.
- Non-functional requirements: 13 (6 from the story, 7 derived). All listed above.
- Downstream coverage: architecture 30/30, plan 0/30, code 0/30, tests 0/30.
- Design review (`docs/design-review.md`, 23 findings DR-1 to DR-23): resolved in architecture v2: DR-2 to DR-6, DR-8 to DR-16, DR-18 (15); decided by the human at G3: DR-1 (option A, applied in requirements v2), DR-7 (accepted), DR-17 (accepted risk), DR-19 (accepted risk) (4); carried to the implementation plan: DR-20, DR-21, DR-22, DR-23 (4). Open at G3: 0.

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

| # | Items | Summary | Owner |
|---|-------|---------|-------|
| DR-20 | NFR-11 (`StaticServer`), architecture sections 4, 8, 9.1, 10 | Loopback-only bind cannot be tested as designed; source of `rootDir` unspecified. Proposed: `LISTEN_HOST` and `startServer({ port, rootDir })` in `static-handler.mjs`, `rootDir` from `import.meta.url`, plus a test. | Implementation plan |
| DR-21 | NFR-12, architecture sections 9.1 and 10 | `nfr-static-checks.test.js` needs `README.md` and `CHANGELOG.md` to exist; sequencing and a hard-coded test-file list are not stated. | Implementation plan |
| DR-22 | NFR-2, architecture sections 9.1, 9.2, 11 | Median of 20 runs: requirements v2 NFR-2 now says it; the architecture section 11 proposed wording is not updated. | Implementation plan |
| DR-23 | NFR-11 (`StaticServer`), architecture sections 4, 7, 9.1 | `parsePort` rules and CLI error behaviour not fully specified. | Implementation plan |
| NFR-12 check | NFR-12 | Full suite (`npm test`) must complete within 30 seconds; no test or plan task asserts it yet. | Implementation plan |

### 4.4 Remaining semantic observations (reported to owners, see the DOCS-SYNC REPORT)

- `docs/design-review.md` status text still says "pending/Open — human decision at G3" for DR-1, DR-7, DR-17, DR-19 and AD-7, AD-8, AD-15 (owner: design-reviewer).
- NFR-11 "static source scan" is not listed as a check in architecture section 9.1 (owner: architect / implementation plan).
- NFR-2 manual spot check is "optional" in architecture section 9.2, but "confirmed by a manual spot check" in requirements v2 (owner: architect / requirements analyst).
