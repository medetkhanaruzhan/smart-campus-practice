# Smart Campus Room Availability Checker

A responsive, client-only single-page React application that helps university students find suitable study rooms on campus and verify their booking availability in real time.

---

## 1. Project Overview

The **Smart Campus Room Availability Checker** allows students to filter campus study rooms based on group size and required equipment (such as projectors, whiteboards, or computers), select a room, and check whether it is available for a requested time slot.

This project was developed for a Software Engineering university assignment. It operates completely on the client side:
- **No backend, no authentication, and no database.**
- All study rooms, equipment inventories, and existing schedules use **fictional mock data**.
- All business rules and time validation logic execute deterministically in the user's browser.

---

## 2. Team Members & Responsibilities (Practice #13)

| Team Member | Role & Responsibilities |
| :--- | :--- |
| **Aruzhan Medetkhan** | Repository Maintainer, Feature Author, and Test Reviewer |
| **Akniyet Bolatova** | Regression Test Author and Feature Reviewer |

---

## 3. Technologies Used

- **React 18** (`react`, `react-dom`): Component-based UI library.
- **TypeScript 5** (`typescript`): Static type-checking and type-safe data modeling.
- **Vite 5** (`vite`): Fast development bundler and production build tool.
- **Tailwind CSS 3** (`tailwindcss`, `postcss`, `autoprefixer`): Utility-first styling with responsive design breakpoints.
- **Lucide React** (`lucide-react`): Icon set for UI indicators and room features.
- **Vitest 2** (`vitest`): Fast unit and integration test runner.
- **React Testing Library** (`@testing-library/react`, `@testing-library/dom`): DOM testing utilities for component interaction.
- **jsdom** (`jsdom`): In-memory DOM environment for automated tests.
- **ESLint 9** (`eslint`, `typescript-eslint`): Code style and static analysis enforcement.

---

## 3. Project Features

- **Dynamic Room Filtering:** Filter campus study rooms instantly by specifying group attendee count and checking required equipment tags (Projector, Whiteboard, Computers).
- **Time Slot Selection:** Enter requested start and end times in minutes past midnight (0 to 1440, corresponding to 00:00 to 24:00).
- **Authoritative Availability Engine:** Checks requested bookings against 6 core rules: operating day limits, ordering, current reference time, maximum session duration, room maintenance block status, and overlapping existing reservations.
- **Clear Availability Results:** Visual result card displaying whether the room is **Available** (emerald badge) or **Unavailable** (rose badge) with specific explanation text.
- **Explain Availability (Simulated AI):** An optional feature providing student-friendly explanations using a local mock LLM adapter and deterministic fallback templates. Explanations never override the authoritative booking result.
- **Stale Request Invalidation:** Pending explanation requests and previous outcomes automatically clear whenever the user modifies room selection, filter criteria, or time fields.

---

## 4. Project Structure

```text
├── AGENTS.md                          # AI agent governance, project rules, and acceptance criteria
├── assignment05-ai-reflection.md      # Academic reflection on AI-assisted development
├── assignment05-background-agent-plan.md # Safety harness for hypothetical background agents
├── assignment05-release-decision.md   # Formal release readiness evaluation (Conditional GO)
├── assignment05-risk-register.md      # Formal evidence-based risk register
├── eslint.config.js                   # ESLint configuration
├── index.html                         # HTML entry template
├── package.json                       # Dependencies and npm scripts
├── postcss.config.js                  # PostCSS configuration for Tailwind
├── tailwind.config.js                 # Tailwind CSS theme and breakpoints
├── tsconfig.json                      # Root TypeScript project references
├── tsconfig.app.json                  # Application TypeScript compiler configuration
├── vite.config.ts                     # Vite build and test configuration
└── src/
    ├── main.tsx                       # React application bootstrap
    ├── App.tsx                        # Main page component; owns form state and check handlers
    ├── App.test.tsx                   # Automated UI integration tests
    ├── index.css                      # Global Tailwind directives and base styles
    ├── components/
    │   ├── AvailabilityResult.tsx     # Card presenting availability status and reasons
    │   ├── ExplainSection.tsx         # Simulated AI explanation trigger and display card
    │   ├── NumberField.tsx            # Labelled number input with optional hints
    │   └── RoomList.tsx               # Grid of selectable matching study rooms
    └── lib/
        ├── availability.ts            # Core booking rules, ReasonCode type, and checkAvailability()
        ├── availability.test.ts       # Domain tests for booking rules
        ├── booking.baseline.txt       # Historical baseline test run record
        ├── booking.test.ts            # AC1–AC5 acceptance criteria test suite
        ├── explanation.ts             # Explanation contracts, templates, and mapReasonToCode()
        ├── explanation.test.ts        # Tests for explanation validation, fallback, and R-02
        ├── requirements.test.ts       # Tests for blocked rooms and filter requirements
        ├── roomFilters.ts             # Filtering helper functions for attendee count and equipment
        ├── roomFilters.test.ts        # Tests for room filtering functions
        └── rooms.ts                   # Fictional study rooms, equipment constants, and seed bookings
```

---

## 5. Installation and Running Instructions

### Prerequisites
- Node.js (v18.x or v20.x recommended)
- npm (v9.x or v10.x)

### Setup
Restore locked dependencies using clean installation:
```bash
npm ci
```

### Available npm Scripts
Run these commands from the project root:

- **Start Local Development Server:**
  ```bash
  npm run dev
  ```
  Starts the Vite development server with Hot Module Replacement (HMR) for local interactive development.

- **Run Automated Tests:**
  ```bash
  npm run test
  ```
  Runs Vitest in single-run mode across all unit and integration test files.

- **Run Tests in Watch Mode:**
  ```bash
  npm run test:watch
  ```
  Runs Vitest with interactive file-watching for local development.

- **Typecheck Codebase:**
  ```bash
  npm run typecheck
  ```
  Runs the TypeScript compiler (`tsc --noEmit -p tsconfig.app.json`) to verify type correctness.

- **Run Linter:**
  ```bash
  npm run lint
  ```
  Runs ESLint across all TypeScript and React source files.

- **Production Build:**
  ```bash
  npm run build
  ```
  Compiles and bundles the application for production into the `dist/` directory using Vite.

- **Preview Production Build:**
  ```bash
  npm run preview
  ```
  Locally serves the built assets from `dist/` for manual inspection.

> **Note:** `npm run dev` is unsupported/blocked in this sandboxed environment; use `npm run build` and `npm run preview`, or execute tests with `npm run test`.

---

## 6. Acceptance Criteria (AC1–AC6)

The application is verified against six core acceptance criteria:

- **AC1 — Valid Time Window & Clock Order:**
  Start and end times must be between 0 and 1440 minutes. The end time must be strictly later than the start time. The start time must be strictly after the current reference time (statically set to 540 min / 09:00 AM).
- **AC2 — Maximum Duration Limit:**
  A booking session can last at most 120 minutes. A session of exactly 120 minutes is allowed; any session exceeding 120 minutes is rejected.
- **AC3 — Room Block Status:**
  A room marked as blocked (e.g., Study Room D-102) is unavailable regardless of requested time.
- **AC4 — Overlap Restrictions:**
  A requested booking time must not overlap any existing booking for that room. Touching adjacent booking edges (e.g., ending exactly when another begins) is allowed.
- **AC5 — Immutability of Existing Data:**
  Checking availability must never mutate existing booking arrays or constants (`EXISTING_BOOKING`, `MAX_DURATION`, `MINUTES_IN_DAY`).
- **AC6 — Input Validation & Responsive Layout:**
  - *Input Validation:* Invalid time inputs (blank/NaN, negative values, or values above 1440) show clear error messages and are never silently corrected.
  - *Responsive Layout:* The user interface uses responsive Tailwind breakpoints (`sm:`, `md:`) to support desktop and mobile layouts.

---

## 7. Testing and Verification

All changes in the repository are verified through the four-command verification pipeline.

### Verification Results:
- **`npm run test`:** **123 passed out of 123 tests** across 10 test files (100% pass rate):
  - `src/lib/booking.test.ts` (25 tests covering AC1–AC5 boundaries and immutability)
  - `src/lib/contract.test.ts` (10 tests covering the common feature contract adapter)
  - `src/lib/requirements.test.ts` (9 tests covering blocked rooms and edge cases)
  - `src/lib/roomFilters.test.ts` (9 tests covering capacity and equipment filtering)
  - `src/lib/assignment06-regression.test.ts` (8 tests covering AC1–AC5 regression scenarios)
  - `src/lib/assignment06-task05.test.ts` (17 tests covering integer validation and `NaN` formatting)
  - `src/lib/explanation.test.ts` (32 tests covering mock LLM adapter, fallback templates, and R-02 reason codes)
  - `src/App.test.tsx` (10 tests covering UI workflows, room selection, and AC6 input validation)
  - `src/App.assignment06.test.tsx` (2 tests covering UI contract alignment)
  - `src/App.task05.test.tsx` (1 test covering empty input placeholder formatting)
- **`npm run typecheck`:** **0 TypeScript errors**.
- **`npm run lint`:** **0 ESLint errors and 0 warnings**.
- **`npm run build`:** Builds cleanly into `dist/` ($165.70\text{ kB}$ JS bundle, $18.94\text{ kB}$ CSS).

---

## 8. AI-Assisted Development

This repository was improved and governed using structured AI-assisted software engineering practices during **Assignment #05**:

1. **Baseline Preservation:** Initial state preserved at commit `b68b78f` and tag `assignment-05-baseline` with an external backup.
2. **Governance:** Documented permitted and prohibited AI actions, approval gates, and reporting requirements in `AGENTS.md`.
3. **Template Refactoring:** Replaced duplicate switch statements in `explanation.ts` with a type-safe `EXPLANATION_TEMPLATES` lookup map.
4. **Risk Review & Register:** Identified 8 potential engineering risks and authored `assignment05-risk-register.md`.
5. **Defect Remediation:**
   - **R-01:** Located and removed an accidental syntax character in `src/App.tsx:32`, restoring test pass rate from 67/12 to 79/79.
   - **R-02:** Introduced a canonical `ReasonCode` type in `availability.ts` and decoupled `mapReasonToCode()` from fragile English substring matching, expanding test coverage to 85 passing tests.
6. **Background Agent Safety Plan:** Authored `assignment05-background-agent-plan.md` defining worktree isolation, file whitelists, and verification gates for hypothetical background agents.
7. **Release Readiness Evaluation:** Evaluated quality gates in `assignment05-release-decision.md` resulting in a **Conditional GO** decision.

---

## 9. Known Limitations

- **Client-Side Only / No Persistence:** There is no database or server backend. Booking checks and filter selections are in-memory React state and reset upon page reload.
- **Fixed Reference Clock:** The current campus time is statically set to `540` minutes (09:00 AM) to ensure repeatable, deterministic automated testing.
- **Mobile Visual Layout Verification Pending:** While responsive Tailwind CSS classes (`sm:`) are implemented, tests run inside headless `jsdom` without graphical layout computation. Physical device or real-browser viewport verification remains pending.
- **Simulated AI Explanations:** The explanation feature uses a local deterministic mock adapter and fallback templates; no external AI APIs are called.
