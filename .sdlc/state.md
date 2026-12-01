# SDLC State
Story: Calculate Total Bill (user-story/user-story.txt)
Slug: calculate-total-bill   Branch: feature/calculate-total-bill
Current stage: 3 Design review   Status: IN_PROGRESS

## Stages
| Stage | Status | Approved at | Commit |
|-------|--------|-------------|--------|
| 0 Preflight | APPROVED | 2026-12-01 | chore: stage 0 preflight (see git log) |
| 1 Requirements | APPROVED | 2026-12-01 | see git log |
| 2 Architecture | APPROVED | 2026-12-01 | see git log |
| 3 Design review | IN_PROGRESS | - | - |
| 4 Impl. planning | NOT_STARTED | - | - |
| 5 Implementation | NOT_STARTED | - | - |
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

## Decisions (human answers)
- [0] Initialise git? -> Approve (git init run)
- [0] Branch -> feature/calculate-total-bill (default accepted)
- [0] Git identity -> repo-local user.name/user.email set from human-provided values
- [0] Remote / PR -> none configured; Stage 8 will draft only and print manual commands unless a remote and gh are set up

- [1] G1 -> Approve. Requirements assumptions A-1..A-16 and open items O-1..O-6 accepted as defaults.
- [2] G2 -> Approve as is (no D-1 choice made). Docs-sync items D-1 (NFR-11 vs local StaticServer), D-2 (manual-NFR lists), D-3 (§4 vs §12 Covers), D-4 (risk ID R-n vs rule ID R-n collision), D-5 (group names in §12) are carried into Stage 3 design review for assessment.

## Assumptions accepted
- Story source is user-story/user-story.txt (the only candidate).
- Hook scripts were unblocked by the human to resolve the earlier PowerShell signature error.

## Docs-sync log
- [0] n/a (no artifacts yet)
- [1] in sync; docs/traceability.md created; 0 unresolved
- [2] 1 fix (traceability architecture column); 5 semantic items D-1..D-5 unresolved, carried to Stage 3
