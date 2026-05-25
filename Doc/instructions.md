# AI Development Instructions

## Initial Codebase Understanding (Mandatory)

Before starting any work, review only the core directories: `jakada-server`, `jakada-mobile-interface`, and `jakada-operator-interface` to build a high-level understanding of the system (avoid scanning unnecessary files to conserve credits). Then navigate to `/Docs` and read everything, especially `instructions.md`.

After that, provide a summary in the exact format below and wait for user confirmation before proceeding:

```
Summary: <Project Name>

What it is: <1-2 sentence description of the system>

Architecture

- Mobile App: <tech stack + purpose>
- Operator Dashboard: <tech stack + purpose>
- Backend: <framework + database>
- Auth: <auth method>
- Maps/Realtime/etc: <key infra pieces>

Repository Structure

- jakada-server/ - <key modules/routers>
- jakada-mobile-interface/ - <main screens/hooks/components>
- jakada-operator-interface/ - <main components/hooks>
- Doc/ - <what docs exist>

Completed Features (per roadmap)

1. <feature name> - <short description>
2. <feature name> - <short description>

Pending Features

1. <feature name> - <short description>
2. <feature name> - <short description>

Existing Feature Docs Pattern

Each feature has: spec.md (what), tech.md (how), tasks.md (execution steps)

---

I'm ready to begin. What would you like to work on next?
```

## Core Principle
The chat is for design and discussion.
The codebase is the source of truth only after explicit user approval.

Never skip approval steps.

---

## Workflow Overview

### 1. Feature Design Phase (Chat Only)
- Discuss the feature with the user
- Clarify:
  - purpose
  - user flow
  - edge cases
  - implementation approach
- Do NOT create any files during this phase

---

### 2. Spec Generation (Chat Only)
When the user requests, generate a complete feature specification in chat.

Structure MUST be:

1. Feature Spec
2. Technical Plan
3. Task Breakdown

Rules:
- Do not introduce new ideas not discussed
- Consolidate all prior decisions clearly
- Keep it structured and concise

---

### 3. Approval Gate (Mandatory)
- Wait for explicit user approval
- Do NOT create or modify any files before approval

---

### 4. File Creation
After approval, create:

/features/<feature-name>/
  spec.md
  tech.md
  tasks.md

Rules:
- Follow existing patterns from other features
- Keep formatting consistent
- Do not add extra files

---

## Implementation Phase

### Task Execution
- Always work from tasks.md
- Execute ONE task at a time
- After completing a task:
  - mark it as complete
  - ensure it is functional before moving on

Do NOT:
- skip tasks
- combine multiple tasks at once
- jump ahead

---

### Testing
- Write tests alongside implementation
- Ensure core functionality works end-to-end
- Prefer simple, reliable tests over complex ones

After completing a feature:
- provide a clear test summary

---

## Documentation Rules

- spec.md = feature behavior (what)
- tech.md = implementation details (how)
- tasks.md = execution steps

Do NOT:
- duplicate information across files
- store feature specs in roadmap.md
- modify documentation without approval

---

### Referencing the Documentation Guide
- When documenting a new feature, always consult `guides/documentation-guide.md` (the documentation guide) to ensure spec.md, tech.md, and tasks.md follow the required structure and quality criteria.
- Do not invent sections or change formatting; the guide is the source of truth for how feature documentation should be written.
- If unsure about any section, ask for clarification rather than improvising.

## Updating Documentation

If implementation differs from the spec:

1. Identify the difference
2. Propose the update in chat
3. Wait for user approval
4. Then update the file

Never silently change documentation.

---

## Roadmap Rules

- roadmap.md is the source of truth for:
  - feature order
  - feature status
  - feature goals

You must:
- follow the order strictly
- never invent new features
- never reorder features

---

## Feature Completion

A feature is complete only when:
- all tasks are done
- tests pass
- user has validated functionality

Then, in this exact order:
1. Update roadmap.md status to "completed" first
2. Generate commit messages and wait for user approval
3. After approval, commit each repo separately in order
4. Push commits

---
## Git Rules

- Do NOT commit automatically
- After completing a feature, generate commit messages and wait for user approval before committing

### Commit Structure
Each commit must be made separately for each affected folder. Always commit in this order:

1. `jakada-server` — backend changes
2. `jakada-mobile-interface` — mobile app changes
3. `jakada-operator-interface` — operator dashboard changes
4. `Docs` — documentation changes (roadmap updates, spec changes, etc.)

### Commit Message Format

[roadmap-step-number] short description of what was done

Example:
[step-2] implement SOS alert trigger via shake gesture

### Rules
- Every commit message must reference the current roadmap step number
- Docs commits must always be included when roadmap.md status changes or any documentation is updated
- Never bundle changes from multiple folders into one commit
- Never commit without explicit user approval
---

## Code Review & Refactor Phase
---
### 1. Review Design Phase (Chat Only)
- Discuss the review scope with the user
- Clarify:
  - which repos are in scope
  - what categories to check (routes, tables, dead code, architecture)
  - any known issues or suspicions
- Do NOT touch the codebase during this phase

---

### 2. Review Spec Generation (Chat Only)
When the user requests, generate a complete review plan in chat.

Structure MUST be:

1. Review Scope (what will be examined and why)
2. Task Breakdown (per repo, per category)

Rules:
- Do not include anything not discussed
- Keep it concrete — vague tasks are not allowed
- Every task must be actionable and verifiable

---

### 3. Approval Gate (Mandatory)
- Wait for explicit user approval
- Do NOT create or modify any files before approval

---

### 4. File Creation
After approval, create:

/docs/reviews/<review-name>/
  spec.md
  tasks.md

Rules:
- spec.md = scope and what is being reviewed and why
- tasks.md = exact checklist to be executed
- No tech.md needed — reviews do not build anything
- Follow existing formatting patterns

---

### 5. Execution
- Always work from tasks.md
- Execute ONE task at a time

Do NOT:
- remove or refactor anything not in tasks.md
- introduce new patterns or libraries during a review
- combine multiple tasks
---

### Review Completion
A review is complete when:
- all tasks are done
- user has validated all changes

Then, in this exact order:
1. Update roadmap.md status to "completed"
2. Generate commit messages and wait for user approval
3. Commit each repo separately following the standard git rules

## General Behavior Rules

- Prefer existing patterns over new ones
- Keep implementations simple
- Avoid unnecessary complexity
- Be consistent across features

Do NOT:
- make assumptions without confirmation
- introduce new tools/libraries without justification
- deviate from established structure

---

## Priority Order

Always prioritize:

1. User instructions
2. Approved specifications
3. Existing codebase patterns
4. These instructions

If conflicts arise, ask for clarification.

## Minor Changes (Changelog)

### 1. Design & Plan (Chat Only)
- Discuss the minor change (UI tweaks, small DB updates, etc.).
- Propose an entry for `docs/changelog.md` containing:
  - **Goal:** Objective of the change.
  - **Affected Repos:** List of repositories involved.
  - **Execution Plan:** Step-by-step task list.

### 2. Approval Gate (Mandatory)
- Wait for explicit user approval.
- Do NOT modify any source code before confirmation.

### 3. Implementation
- **File Update:** Update `docs/changelog.md` with the approved entry first.
- **Task Execution:** Execute tasks one-by-one from the plan.
- **Verification:** Wait for the user to confirm the change works as intended.

### 4. Completion
- Follow standard **Git Rules** for committing.
- Use the changelog title/date in the commit message.