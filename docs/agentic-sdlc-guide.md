# Agentic SDLC - Simple Project Report

Version: 1 | Status: Draft | Project: Calculate Total Bill

GitHub repository: https://github.com/anto2892004/Copilot-Capstone

## 1. Problem and solution

The requirement was to build a simple billing calculator. A user enters an item price and quantity, clicks Calculate Total, and sees the total. Empty, negative or invalid inputs must show clear messages.

The solution uses HTML, CSS and JavaScript. Separate modules handle validation, exact money calculation and display. Node's built-in test runner checks the application.

To manage development, an orchestrator coordinates specialist AI agents in VS Code. Each agent handles one responsibility. The human reviews the output at an approval gate before the next stage.

> SCREENSHOT: Insert the project folder structure or calculator output here.

## 2. Agents used in each SDLC phase

The .github/agents folder contains ten agent definitions. Each .agent.md file describes the agent's role, allowed tools and expected output.

For cost control, docs-sync and pr-creator prefer Claude Haiku 4.5; the other agents prefer Claude Sonnet 5. The planner uses Sonnet because task dependencies and requirements traceability need careful reasoning. These are preferences: model availability, runtime selection and cost depend on the Copilot environment and plan. Check the active model in VS Code; this configuration alone does not guarantee savings.

Keep delegation briefs short but complete, read only needed file ranges, and do not rerun successful stages unless a revision or review reopens them. Required validation and human approvals still apply. A one-off cheaper model can be requested only when the delegation tool and its policy support it.

| Phase | Agent | Responsibility |
|---|---|---|
| All phases / Preflight | sdlc-orchestrator | Finds the story, delegates work, maintains state and requests human approval. |
| Requirements | requirements-analyst | Analyses the story, asks questions and writes requirements.md. |
| Architecture | architect | Designs components, data flow and technology choices in architecture.md. |
| Design review | design-reviewer | Reviews the design and records findings in design-review.md. |
| Planning | implementation-planner | Creates ordered tasks and dependencies in impl-plan.md. |
| Implementation | implementer | Writes code and tests, fixes assigned defects and updates task status. |
| Code review | code-reviewer | Checks code quality and correctness; reports findings without editing production code. |
| Verification | verifier | Independently runs tests and checks acceptance criteria; writes verification-report.md. |
| Pull request | pr-creator | Prepares the PR description and changelog; publishes only after approval. Never merges. |
| After each stage | docs-sync | Keeps documentation and traceability consistent; reports unresolved conflicts. |

The orchestrator, requirements analyst, architect, design reviewer, planner, implementer and docs-sync roles were used through implementation. Code review was attempted but interrupted. Verification and PR creation are not completed.

> SCREENSHOT: Insert the expanded .github/agents folder here.

## 3. What is inside .github?

### copilot-instructions.md

This is the repository's main Copilot guidance file. It points agents to the collaboration rules, stage sequence, approval gates, retry policy and skills. It requires documentation sync and an AI-Assisted Pull Request disclosure. It does not execute the workflow itself.

> SCREENSHOT: Insert .github/copilot-instructions.md here.

### instructions folder - rules

Instruction files guide work on matching files through their applyTo patterns.

| File | Purpose |
|---|---|
| agent-collaboration.instructions.md | Defines ownership, handoffs, questions, bounded retries and approval rules. |
| code.instructions.md | Defines coding, validation and error-handling standards. |
| documentation.instructions.md | Defines document structure, stable IDs and consistency rules. |
| security.instructions.md | Prohibits exposed secrets and unsafe actions; requires input validation. |
| testing.instructions.md | Requires meaningful, deterministic tests and edge-case coverage. |

> SCREENSHOT: Insert the expanded instructions folder here.

### skills folder - reusable guidance

Each skill folder contains a SKILL.md playbook. Skills explain how to do work; they are not separate agents.

| Skill | Purpose |
|---|---|
| user-story-intake | Reads story files or available Jira tools and preserves the source text. |
| requirements-analysis | Converts stories into clear, testable requirements. |
| architecture-design | Guides component design, trade-offs and simplicity. |
| js-implementation | Gives JavaScript conventions and safe UI coding practices. |
| code-review | Provides the fifteen-area review checklist and severity levels. |
| testing-strategy | Guides positive, negative, boundary and regression tests. |
| verification | Guides independent execution and evidence-based results. |
| docs-sync-check | Checks consistency between documents and code. |
| pr-authoring | Defines PR sections, disclosure and changelog guidance. |

> SCREENSHOT: Insert the expanded skills folder here.

### prompts folder - shortcuts

- run-sdlc.prompt.md: the /run-sdlc prompt starts the orchestrator with a story source.
- sync-docs.prompt.md: the /sync-docs prompt requests documentation checking.
- A resume-sdlc prompt existed earlier but is currently absent. The orchestrator can still be asked to inspect saved state.

Select a prompt from the chat suggestions; pasting its configuration as text does not necessarily select its agent.

> SCREENSHOT: Insert the prompts folder and /run-sdlc selection here.

### scripts folder - configuration checking

validate-sdlc-config.mjs checks agent metadata, skill references, stage rules and PR disclosure text. Its actual command is:

```powershell
node .github\scripts\validate-sdlc-config.mjs
```

The validator currently expects missing docs/sdlc reference files, so a successful validation is not claimed. This is different from the application's local web server.

## 4. Hooks used

hooks/sdlc-hooks.json connects four events to scripts. hooks/README.md explains them. Every script has a .ps1 version for PowerShell and a .sh version for Bash.

| Event | Script pair | What it does |
|---|---|---|
| sessionStart | session-start.ps1 / .sh | Creates workflow directories, logs the session and reports saved state. |
| preToolUse | pre-tool-guard.ps1 / .sh | Checks selected tool calls for destructive commands, protected pushes, .env writes and recognized secrets. |
| postToolUse | post-tool-docsync.ps1 / .sh | Records source edits as pending documentation sync. It does not run docs-sync itself. |
| sessionEnd | session-end.ps1 / .sh | Logs the end and warns about pending documentation sync. |

These are pattern-based guardrails, not complete security enforcement. Initially, Windows blocked a downloaded unsigned hook script. After trusted-script troubleshooting, tool calls worked. Hooks and credentials still require careful review.

> SCREENSHOT: Insert hooks, sdlc-hooks.json and the expanded scripts subfolder here.

## 5. Human approval gates

At a gate, the orchestrator shows the output, summary, risks and docs-sync result. The human chooses Approve, Request changes or Abort. G5 repeats for each implementation priority group.

Replace each placeholder below with the chat screenshot showing both the gate request and the human's response.

| Gate | What is approved | Recorded status |
|---|---|---|
| G0 | Story source, repository setup and feature branch | Approval recorded. |
| G1 | Requirements and assumptions | Approved. |
| G2 | Architecture | Approved. |
| G3 | Design review and decisions | Approved. |
| G4 | Implementation plan | Approved. |
| G5 - P0 | Scaffolding and fixtures | Approved. |
| G5 - P1 | Validation, calculation and formatting | Approved. |
| G5 - P2 | Page, local server and integration tests | Approved. |
| G5 - P3 | NFR checks, reliability tests and documents | Approved. |
| G6 | Code-review result | Not completed. |
| G7 | Independent verification result | Not completed. |
| G8 | PR draft and publishing decision | Not completed. |

> SCREENSHOT G0: Insert preflight request and human approval.

> SCREENSHOT G1: Insert requirements gate and human approval.

> SCREENSHOT G2: Insert architecture gate and human approval.

> SCREENSHOT G3: Insert design-review gate and human approval.

> SCREENSHOT G4: Insert planning gate and human approval.

> SCREENSHOT G5-P0: Insert scaffolding gate and human approval.

> SCREENSHOT G5-P1: Insert core-rules gate and human approval.

> SCREENSHOT G5-P2: Insert UI/server gate and human approval.

> SCREENSHOT G5-P3: Insert final implementation gate and human approval.

> SCREENSHOT G6: Add code-review approval evidence when completed.

> SCREENSHOT G7: Add verification approval evidence when completed.

> SCREENSHOT G8: Add PR approval evidence when completed.

## 6. Jira MCP connection

The workspace-root .mcp.json connects Copilot to a Jira MCP server. It is outside .github. It uses uvx to launch the pinned mcp-atlassian package and enables only jira_get_issue and jira_search.

JIRA_URL and JIRA_PERSONAL_TOKEN supply the connection settings through environment variables. Never put tokens in screenshots, chat or shared configuration.

Intended flow: Jira issue -> orchestrator intake -> extracted story -> requirements analyst -> requirements document -> human approval.

This run originally used user-story/user-story.txt. The user later reported that the Jira MCP server was running; successful issue retrieval was not demonstrated. Adding the connection does not automatically rewrite approved requirements.

> SCREENSHOT MCP: Insert the Jira MCP running/connected status and available tools here. Hide all credentials and internal connection details.

## 7. Running and tracking the workflow

1. Open the project in VS Code.
2. Select sdlc-orchestrator, or choose /run-sdlc from chat suggestions.
3. Provide the local story path or explicitly identify the Jira issue.
4. If saved state exists, decide whether to resume or restart.
5. Review and answer each approval gate.

The orchestrator uses .sdlc/state.md for progress and decisions, and .sdlc/retry-log.md for technical attempts. A stage unit gets at most two technical attempts. Human change requests are revision cycles, not technical failures.

docs/traceability.md links requirements to components, tasks, code and tests.

To run the application use npm start. To run automated tests use npm test. Node.js 20 or later is required; the application has no third-party dependencies. The Jira MCP tooling is a separate dependency.

## 8. Results and remaining work

- 17 functional and 13 non-functional requirements were documented.
- All 40 implementation tasks were marked Done.
- The last recorded implementation test run passed 185 tests with zero failures.
- Twelve manual browser/device checklist items remain Not run.
- Code review is paused; independent verification and PR creation are still pending.
- Some architecture/plan wording differences remain recorded for owner review.

This report documents progress, not a fully completed requirements-to-PR delivery. No new tests or Jira retrieval were performed to create this report.

Before submission, replace the screenshot placeholders, redact sensitive details and keep unfinished gates clearly labelled. The editable Word copy can then be exported as PDF.
