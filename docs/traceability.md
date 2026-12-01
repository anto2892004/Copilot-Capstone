# Traceability Matrix — Calculate Total Bill

Rebuilt by docs-sync from the current artifacts. Last rebuilt after: Stage 2 Architecture (`docs/architecture.md`, Version 1, Draft), based on `docs/requirements.md` (Version 1, Approved).
Artifacts present: `user-story/user-story.txt`, `docs/requirements.md`, `docs/architecture.md`. Not yet produced: `docs/design-review.md`, `docs/impl-plan.md`, code, tests.
The Architecture component column is taken from `docs/architecture.md` section 12 (component names as in section 4). `Not Found` means the downstream artifact does not exist yet.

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
| FR-7 | S-FR 7, AC-4 | `InputValidator`, `ValidationMessages` | Not Found | Not Found | Not Found | Designed; plan, code, tests not started |
| FR-8 | S-FR 8, AC-4, AC-5 | `InputValidator`, `ValidationMessages` | Not Found | Not Found | Not Found | Designed; plan, code, tests not started |
| FR-9 | S-FR 9 | `BillCalculator`, `InputValidator` | Not Found | Not Found | Not Found | Designed; plan, code, tests not started |
| FR-10 | S-FR 10 | `BillController`, `BillRenderer`, `index.html` | Not Found | Not Found | Not Found | Designed; plan, code, tests not started |
| FR-11 | S-FR 11, AC-2 to AC-5 | `ValidationMessages`, `BillRenderer`, `BillController` | Not Found | Not Found | Not Found | Designed; plan, code, tests not started |
| FR-12 | Derived, AC-2 to AC-5 | `BillRenderer`, `BillController` | Not Found | Not Found | Not Found | Designed; plan, code, tests not started |
| FR-13 | Derived | `BillRenderer` | Not Found | Not Found | Not Found | Designed; plan, code, tests not started |
| FR-14 | Derived, S-FR 10 | `MoneyFormatter`, `BillRenderer` | Not Found | Not Found | Not Found | Designed; plan, code, tests not started |
| FR-15 | Derived, AC-6 | `BillController`, `BillRenderer` | Not Found | Not Found | Not Found | Designed; plan, code, tests not started |
| FR-16 | Derived, AC-6 | `BillController` | Not Found | Not Found | Not Found | Designed; plan, code, tests not started |
| FR-17 | Derived | `index.html`, `App`, `BillRenderer` | Not Found | Not Found | Not Found | Designed; plan, code, tests not started |
| NFR-1 | S-NFR 1 | `index.html`, `styles.css` | Not Found | Not Found | Not Found | Designed; plan, code, tests not started |
| NFR-2 | S-NFR 2 | `BillController`, `InputValidator`, `BillCalculator`, `MoneyFormatter` | Not Found | Not Found | Not Found | Designed; plan, code, tests not started |
| NFR-3 | S-NFR 3 | `ValidationMessages`, `BillRenderer`, `index.html` | Not Found | Not Found | Not Found | Designed; plan, code, tests not started |
| NFR-4 | S-NFR 4 | `styles.css`, `index.html` | Not Found | Not Found | Not Found | Designed; plan, code, tests not started |
| NFR-5 | S-NFR 5 | `MoneyFormatter`, `BillRenderer`, `styles.css` | Not Found | Not Found | Not Found | Designed; plan, code, tests not started |
| NFR-6 | S-NFR 6 | `InputValidator`, `BillController`, `App` | Not Found | Not Found | Not Found | Designed; plan, code, tests not started |
| NFR-7 | Derived | `BillRenderer`, `index.html`, `App` | Not Found | Not Found | Not Found | Designed; plan, code, tests not started |
| NFR-8 | Derived | All `src/` modules, `index.html`, `StaticServer` | Not Found | Not Found | Not Found | Designed; plan, code, tests not started |
| NFR-9 | Derived | `InputValidator`, `BillController`, `App` | Not Found | Not Found | Not Found | Designed; plan, code, tests not started |
| NFR-10 | Derived | `BillController`, `BillCalculator`, `MoneyFormatter` | Not Found | Not Found | Not Found | Designed; plan, code, tests not started |
| NFR-11 | Derived | `index.html`, `src/` ES modules, `StaticServer` | Not Found | Not Found | Not Found | Designed; plan, code, tests not started; see open drift D-1 |
| NFR-12 | Derived | `InputValidator`, `BillCalculator`, `MoneyFormatter`, `BillController`, `BillRenderer`, Test suite | Not Found | Not Found | Not Found | Designed; plan, code, tests not started |
| NFR-13 | Derived | `index.html`, `styles.css` | Not Found | Not Found | Not Found | Designed; plan, code, tests not started; see open drift D-2 |

## 3. Summary

- Functional requirements: 17 (11 from the story, 6 derived). All listed above.
- Non-functional requirements: 13 (6 from the story, 7 derived). All listed above.
- Downstream coverage: architecture 30/30, plan 0/30, code 0/30, tests 0/30.

## 4. Open drift (semantic, reported not fixed)

| # | Items | Summary | Owner |
|---|-------|---------|-------|
| D-1 | NFR-11, architecture T-2 / section 10 / risk R-1 | NFR-11 says "0 server components are needed to use the page"; the architecture requires `StaticServer` (`npm start`) because `file://` is unsupported, and treats it as a development convenience. Awaiting Product Owner confirmation of that reading. | Requirements analyst / Product Owner |
| D-2 | NFR-2, NFR-13, architecture section 9.2 and section 12 | NFR-2 and NFR-13 say "Verified by an automated timing check" / "Verified by test"; the architecture automates only part of each (Node timing of the logic; static checks). Section 12 lists NFR-4, NFR-11, NFR-13 as partly automated, section 9.2 lists NFR-2, NFR-4, NFR-5, NFR-8, NFR-11, NFR-13. | Architect / Requirements analyst |
