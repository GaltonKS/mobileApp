# Project plan

<!--
How this file works
- Each task is a "## Task W.N — Title" heading. W is the wave, N is the task number in that wave.
- Wave 0 = contracts/scaffolding (one agent). Waves after that run in parallel inside the wave.
- Nothing in a wave may depend on another task in the same wave.
- Two tasks in the same wave must never own the same folder.
- `python3 scripts/plan_to_issues.py` turns every task below into a GitHub issue.
  It skips tasks that already have an issue, so you can re-run it after adding tasks.
- Optional "Area:" line adds an area:<name> label.
-->

## Goal
One paragraph: what we're building and what "done" looks like for the whole project.

## Decided for the whole project
- Stack: ...
- Conventions: ...
- Out of scope: ...

---

## Task 0.1 — Contracts and scaffolding
Area: core
Depends on: none
Owns: src/types/, src/api/routes (stubs only), prisma/schema.prisma, folder structure
Don't touch: n/a
Goal: Define every shared type, API route shape (returning fake data), DB schema, and folder layout that later tasks build against.
Done when:
- [ ] Types for User, Plan, Invoice exist in src/types/
- [ ] Every API route in the plan exists and returns typed stub data
- [ ] Migration runs cleanly
- [ ] Empty feature folders exist for each Wave 1 task
Decided already:
- ...

## Task 1.1 — Billing settings page
Area: billing
Depends on: 0.1
Owns: src/features/billing/, tests/billing/
Don't touch: src/shared/, src/api/, src/types/
Goal: Settings page showing the current plan and next invoice, built against the stubbed API.
Done when:
- [ ] Renders plan name, price and next invoice date
- [ ] Handles the empty state (no subscription)
- [ ] Tests in tests/billing/ pass
Decided already:
- Use the existing Card component

## Task 1.2 — Auth backend
Area: auth
Depends on: 0.1
Owns: src/server/auth/, tests/auth/
Don't touch: src/shared/, src/features/
Goal: Implement sign up, sign in and sessions behind the route shapes from 0.1.
Done when:
- [ ] Auth routes return real data instead of stubs
- [ ] Tests in tests/auth/ pass
Decided already:
- ...

## Task 2.1 — Wire billing UI to the real API
Area: billing
Depends on: 1.1, 1.2
Owns: src/features/billing/
Don't touch: src/server/
Goal: Replace stub data with live API calls.
Done when:
- [ ] No stub data left in src/features/billing/
- [ ] End-to-end test for viewing the billing page passes
