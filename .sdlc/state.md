# SDLC State
Story: Calculate Total Bill (user-story/user-story.txt)
Slug: calculate-total-bill   Branch: feature/calculate-total-bill
Current stage: 6 Code review   Status: IN_PROGRESS

## Stages
| Stage | Status | Approved at | Commit |
|-------|--------|-------------|--------|
| 0 Preflight | APPROVED | 2026-12-01 | chore: stage 0 preflight (see git log) |
| 1 Requirements | APPROVED | 2026-12-01 | see git log |
| 2 Architecture | APPROVED (v1 at G2; v2.1 approved at G3) | 2026-12-01 | see git log |
| 3 Design review | APPROVED | 2026-12-01 | see git log |
| 4 Impl. planning | APPROVED | 2026-12-01 | see git log |
| 5 Implementation | APPROVED (P0-P3) | 2026-12-01 | see git log |
| 6 Code review | IN_PROGRESS | - | - |
| 6 Code review | NOT_STARTED | - | - |
| 7 Verify | NOT_STARTED | - | - |
| 8 Pull request | NOT_STARTED | - | - |

## Retry counters
| Stage unit | Attempts used (max 2) | Status | Last failure reason |
|------------|-----------------------|--------|---------------------|
| 0 Preflight | 1 | SUCCEEDED | - |
| 1 Requirements | 1 | SUCCEEDED | - |
| docs-sync (stage 1) | 1 | SUCCEEDED | - |
| 2 Architecture | 1 | SUCCEEDED | - |
| docs-sync (stage 2) | 1 | SUCCEEDED | 5 semantic items reported (D-1..D-5), not failures |
| 3 Design review (Round 1) | 1 | SUCCEEDED | - |
| 3 Architect revision (review loop 1) | 1 | SUCCEEDED | - |
| 3 Design review (Round 2) | 1 | SUCCEEDED | - |
| docs-sync (stage 3, 2 passes) | 1 each | SUCCEEDED | semantic items reported, not failures |
| 3 Requirements revision (G3) | 1 | SUCCEEDED | - |
| 3 Architect v2.1 (G3 markers) | 1 | SUCCEEDED | - |
| 3 Design-review status update | 1 | SUCCEEDED | - |
| 4 Impl. planning | 1 | SUCCEEDED | - |
| 4 Planner mechanical fixes | 1 | SUCCEEDED | - |
| docs-sync (stage 4) | 1 | SUCCEEDED | semantic observations reported, not failures |
| 5 P0: T-01..T-05 | 1 each | SUCCEEDED | - |
| docs-sync (P0) | 1 | SUCCEEDED | - |
| 5 P1: T-06..T-12 | 1 each | SUCCEEDED | - |
| docs-sync (P1) | 1 | SUCCEEDED | - |
| 5 P2: T-13..T-27 | 1 each | SUCCEEDED | - |
| docs-sync (P2) | 1 | SUCCEEDED | 4 semantic items reported, not failures |
| 5 P3: T-28..T-40 | 1 each | SUCCEEDED | - |
| docs-sync (P3) | 1 | SUCCEEDED | 6 semantic conflicts reported, not failures |
| 5 P3: T-28..T-40 | 1 each | SUCCEEDED | - |
| docs-sync (P3) | 1 | SUCCEEDED | 6 semantic conflicts reported, not failures |

Review loops used at Stage 3: 1 architect revision + 1 re-review (max 2 rounds reached; remaining items escalated to human at G3).

## Decisions (human answers)
- [0] Initialise git? -> Approve (git init run)
- [0] Branch -> feature/calculate-total-bill (default accepted)
- [0] Git identity -> repo-local user.name/user.email set from human-provided values
- [0] Remote / PR -> none configured; Stage 8 will draft only and print manual commands unless a remote and gh are set up

- [1] G1 -> Approve. Requirements assumptions A-1..A-16 and open items O-1..O-6 accepted as defaults.
- [2] G2 -> Approve as is (no D-1 choice made). Docs-sync items D-1 (NFR-11 vs local StaticServer), D-2 (manual-NFR lists), D-3 (§4 vs §12 Covers), D-4 (risk ID R-n vs rule ID R-n collision), D-5 (group names in §12) are carried into Stage 3 design review for assessment.
- [3] G3 -> bare "Approve" (no explicit answers); orchestrator interpreted it as accepting the recommended answers: DR-1 option A (reword NFR-11; requirements v2), DR-7 accepted (mobile/WebKit via reachable static host or device emulation; "not verified on a physical device" if neither; no --host), DR-17 accepted risk (comma-decimal keypad), DR-19 accepted risk (live-region announcement). Architecture v2 -> v2.1 approved; requirements v2 approved. DR-20..DR-23 and NFR-12 30-second suite check carried to Stage 4 plan.
- [4] G4 -> Approve as is (the optional "align architecture to v2.2 first" was not chosen). Plan-vs-architecture drift carried to Stage 5: implementer must follow impl-plan where it follows DR-20/requirements v2 (StaticServer split: LISTEN_HOST/startServer/DEFAULT_PORT in scripts/static-handler.mjs; .gitattributes; docs/manual-checklist.md; extra tests T-39/T-40/NFR-11 scan; NFR-2 browser spot check required per requirements v2) and report each as a deviation from architecture v2.1 §4/§10/§9. Seven planner defaults in plan §3 accepted.
- [5-P0] G5(P0) -> Approve.
- [5-P1] G5(P1) -> Approve.
- [5-P2] G5(P2) -> Approve; architecture deviations accepted for now; docs alignment remains pending.
- [5-P3] G5(P3) -> Approve. Manual browser/device checks remain Not run.
- [5-P3] G5(P3) -> Approve; manual checklist items remain Not run; 6 semantic documentation conflicts carried to Stage 6.

## Assumptions accepted
- Story source is user-story/user-story.txt (the only candidate).
- Hook scripts were unblocked by the human to resolve the earlier PowerShell signature error.

## Docs-sync log
- [0] n/a (no artifacts yet)
- [1] in sync; docs/traceability.md created; 0 unresolved
- [2] 1 fix (traceability architecture column); 5 semantic items D-1..D-5 unresolved, carried to Stage 3
- [3] traceability rebuilt twice (v2, then requirements v2/architecture v2.1); 0 mechanical open. Semantic nits carried to the plan: NFR-11 static-scan check not listed in arch §9.1; NFR-2 spot check "optional" in arch vs "manual spot check" in requirements; NFR-13 keyboard-trap check wording; arch §11 quotes of NFR wording not verbatim; static-server.test.js naming (tests static-handler.mjs).
- [4] traceability plan column filled (30/30); 5 semantic observations (architecture v2.1 vs plan StaticServer split/files/tests; NFR-11 scan; NFR-2 spot check) carried to Stage 5 as reportable deviations
