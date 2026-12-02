# Software Engineering Practice #13 — Final Team Workflow & Collaboration Report

**Project:** Smart Campus Room Availability Checker  
**Shared GitHub Repository:** https://github.com/medetkhanaruzhan/smart-campus-practice  
**Report Date:** December 2, 2026  

---

## 1. Team Responsibilities

| Team Member | GitHub Handle | Roles & Responsibilities |
| :--- | :--- | :--- |
| **Aruzhan Medetkhan** | `@medetkhanaruzhan` | Repository Maintainer, Issue #1 Feature Author (`fix/duration-feedback`), PR #4 Author, Issue #2 Regression Test Reviewer (PR #3) |
| **Akniet Bolatova** | `@ak1bolatova` | Issue #2 Regression Test Author (`test/duration-regression`), PR #3 Author, Issue #1 Feature Reviewer (PR #4) |

---

## 2. Final Evidence Matrix

| Issue | Branch | Commit SHA | Pull Request | Author | Reviewer | Clean Isolated Test Results | Final Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Baseline / README** | `main` | `4c3527c57b909d43cf7a2ed6c084aebc3c936262` → `f9d4f80308c32b9c0dde92d090762427a27009bb` | — | `@medetkhanaruzhan`, `@ak1bolatova` | Team | **123/123 passed** (10 files, `1.39s`), `typecheck` 0, `lint` 0, `build` `883ms` | Published on `main` |
| **#1** (*Improve duration validation feedback*) | `fix/duration-feedback` | `d98365260b264960bd079fd70854965862bf3284` (merged at `be8df06`) | [#4](https://github.com/medetkhanaruzhan/smart-campus-practice/pull/4) (`fix/duration-feedback` → `main`) | `@medetkhanaruzhan` | `@ak1bolatova` (approved via review comments) | **123/123 passed** (10 files, `1.50s`), `typecheck` 0, `lint` 0, `build` `877ms` | **PR #4 MERGED / Issue #1 CLOSED** |
| **#2** (*Add regression test for 121-minute booking*) | `test/duration-regression` | `906216bcb24ae91ee692d25eeab9e481cf159ced` (merged at `26eff9ec51ec2e8abd34c2d462fbb6b2853ef5a0`) | [#3](https://github.com/medetkhanaruzhan/smart-campus-practice/pull/3) (`test/duration-regression` → `main`)<br/>*(#5 closed)* | `@ak1bolatova` | `@medetkhanaruzhan` (approved via `gh pr review --approve`) | **131/131 passed** (11 files, `1.60s`), `typecheck` 0, `lint` 0, `build` `875ms` | **PR #3 MERGED / Issue #2 CLOSED** |

---

## 3. Summary of Tasks #01–#09

### Task #01 — Repository & Reproducible Baseline
- Published verified baseline commit `4c3527c57b909d43cf7a2ed6c084aebc3c936262` (`chore: establish practice 13 project baseline`) to `https://github.com/medetkhanaruzhan/smart-campus-practice` (`main`), followed by `@ak1bolatova`'s README commit `f9d4f80308c32b9c0dde92d090762427a27009bb`.
- Updated `README.md` (team roles, scripts, verification results) and `.gitignore` (`coverage`, `*.code-workspace`, `.env.*`, temp files).
- Verified 0 secrets in tracked files and Git history.

### Task #02 — Create and Triage Issues
- Verified collaborators `@medetkhanaruzhan` and `@ak1bolatova`.
- Created labels `validation`, `testing`, `regression` alongside existing `enhancement`.
- Created and cross-linked **Issue #1** (`medetkhanaruzhan`) and **Issue #2** (`ak1bolatova`).

### Task #03 — Branch and Implement (Issue #1)
- Created isolated branch `fix/duration-feedback` from `practice13/main`.
- Updated [`src/lib/availability.ts:81`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/lib/availability.ts#L81) from `'Booking cannot exceed 120 minutes.'` to `'Booking cannot exceed 120 minutes. Please select a shorter time interval.'`, preserving `available: false`, `reasonCode: 'EXCEEDS_MAX_DURATION'`, `MAX_DURATION = 120`, validation order, `src/lib/rooms.ts`, and `src/lib/explanation.ts:64` compatibility.
- Updated exact-message assertions in `booking.test.ts:101`, `contract.test.ts:79`, and `explanation.test.ts:368`.
- Committed `d98365260b264960bd079fd70854965862bf3284` and pushed to `practice13/fix/duration-feedback`.

### Task #04 — Add and Run Regression Tests (Issue #2)
- `@ak1bolatova` pushed `test/duration-regression` (`906216bcb24ae91ee692d25eeab9e481cf159ced`, adding `src/lib/duration-feedback.regression.test.ts` with 169 lines) and opened PR #3 (`test/duration-regression` → `main`; PR #5 was closed).

### Task #05 — Create Pull Request (Issue #1)
- Created **PR #4** (`fix/duration-feedback` → `main`, `Closes #1`, labels `enhancement` and `validation`, reviewer `ak1bolatova`).

### Task #06 — Human Code Review & PR Merge Gate
- **PR #4:** `@ak1bolatova` asked two technical questions on `explanation.ts` compatibility and booking rule preservation; `@medetkhanaruzhan` answered both; `@ak1bolatova` approved in comments and PR #4 was merged into `main` (`be8df06`), closing **Issue #1**.
- **PR #3:** `@medetkhanaruzhan` asked two verification questions, `@ak1bolatova` confirmed, PR #3 was verified against updated `main` (`be8df06`) in a clean isolated checkout (`131/131` tests), approved by `@medetkhanaruzhan`, and merged into `main` (`26eff9e`), followed by closing **Issue #2**.

### Task #07 — AI-Assisted Read-Only Review
- Conducted independent Security, Performance, and Testing/Regression reviews of PR #4 (`d983652`); saved to [`docs/practice13/task07-ai-review.md`](file:///Users/aruzhanmedetkhan/Downloads/project%203/docs/practice13/task07-ai-review.md).

### Task #08 — Hypothetical Background Agent Specification
- Authored specification for Issue #2 in [`docs/practice13/task08-background-agent.md`](file:///Users/aruzhanmedetkhan/Downloads/project%203/docs/practice13/task08-background-agent.md) (no agent launched), with rollback restricted strictly to agent-owned files (`src/lib/duration-feedback.regression.test.ts`).

### Task #09 — Final Integration, Verification & Reflection
- Verified final merged `practice13/main` (`26eff9ec51ec2e8abd34c2d462fbb6b2853ef5a0`) in a clean isolated `git worktree` checkout:
  - `npm run test`: **131 passed, 0 failed** across **11 test files** (`1.60s` total, `972ms` active test execution)
  - `npm run typecheck`: **0 TypeScript errors** (exit code `0`)
  - `npm run lint`: **0 ESLint errors, 0 warnings** (exit code `0`)
  - `npm run build`: **Built in `875ms`** (`dist/index.html` `0.71 kB`, `dist/assets/index-CYOhpeOX.css` `18.94 kB`, `dist/assets/index-B_5x1j9J.js` `165.74 kB`, exit code `0`)

---

## 4. AI-Use Record & Academic Reflection

### AI-Use Record
- **Assistant:** AntiGravity Agentic Assistant (Google DeepMind Gemini).
- **Scope Used:** Read-only code inspection, `git`/`gh` CLI orchestration, test authoring/verification, isolated `git worktree` validation, and Markdown report generation under `docs/practice13/`.
- **Human-in-the-Loop Controls:** Refused to commit/push using another teammate's Git identity, refused to merge PRs without independent human approval, and verified every PR in clean isolated checkouts.

### Student Reflection Prompts (To Complete in Your Own Words)
1. How did working with two separate GitHub accounts (`@medetkhanaruzhan` and `@ak1bolatova`) on isolated branches (`fix/duration-feedback` and `test/duration-regression`) prevent merge conflicts and clarify ownership?
2. Why was it important to verify PR #4 and PR #3 in clean isolated checkouts (`git worktree`) instead of relying only on a local working directory containing untracked tests?
3. What did the PR review and merge-gate step teach you about why AI automation must not bypass independent human approval?

---

## 5. Submission Checklist
- [x] Shared repository created and baseline `4c3527c` pushed to `main` (`https://github.com/medetkhanaruzhan/smart-campus-practice`).
- [x] Issues #1 and #2 created, labeled, assigned, cross-linked, and **CLOSED** after verification.
- [x] PR #4 (`fix/duration-feedback` → `main`) reviewed, approved by `@ak1bolatova`, and **MERGED** (`be8df06`).
- [x] PR #3 (`test/duration-regression` → `main`) verified against updated `main`, approved by `@medetkhanaruzhan`, and **MERGED** (`26eff9e`).
- [x] Clean isolated verification of `main` (`26eff9e`) passed **131/131** tests, `typecheck`, `lint`, and `build`.
- [x] Practice #13 documentation files (`docs/practice13/task07-ai-review.md`, `docs/practice13/task08-background-agent.md`, `docs/practice13/practice13-final-report.md`) published to `practice13/main`.
- [ ] **Remaining Student Submission Steps:** Capture final GitHub screenshots (closed issues, merged PRs, and final `main` test run) and complete the personal reflection answers if required by your course portal.
