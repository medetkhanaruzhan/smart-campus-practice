# Practice #13 — Task #07: AI-Assisted Read-Only Review

**Target Branch:** `fix/duration-feedback` (`d98365260b264960bd079fd70854965862bf3284`)  
**Pull Request:** https://github.com/medetkhanaruzhan/smart-campus-practice/pull/4  
**Linked Issue:** #1 (`Improve duration validation feedback`)  
**Review Mode:** Read-only (no production code or committed tests modified)  

---

## 1. Security Review

| Finding ID | Severity | File & Line Reference | Supporting Evidence | Classification | Independent Verification Method | Actual Verification Result |
| :--- | :---: | :--- | :--- | :---: | :--- | :--- |
| **SEC-01** | Info / Pass | [`src/lib/availability.ts:80-82`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/lib/availability.ts#L80-L82)<br/>[`src/components/AvailabilityResult.tsx:35`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/components/AvailabilityResult.tsx#L35) | The PR replaces a static string literal with `'Booking cannot exceed 120 minutes. Please select a shorter time interval.'`, rendered via JSX text interpolation (`{result.reason}`). | **Confirmed** | `grep -rn -E "dangerouslySetInnerHTML\|innerHTML\|eval\(\|new Function\|document\.write" src/` | **Pass:** `No unsafe DOM/eval sinks found in src/` (exit code `0`). |
| **SEC-02** | Low | [`package.json:16`](file:///Users/aruzhanmedetkhan/Downloads/project%203/package.json#L16) | Unused `@supabase/supabase-js` remains in `dependencies` (established in Assignment #06 Task #06; not introduced by PR #4). | **Confirmed** | `git diff practice13/main...practice13/fix/duration-feedback` and `grep -rn "supabase" src/` | **Confirmed:** Zero imports in `src/`; PR #4 diff touches only 4 lines in `availability.ts` and 3 test files. |
| **SEC-03** | Unverified | External Appsmith / GitHub branch rules | Branch protection settings on `main` and external GitHub security rules are not verifiable from local git CLI alone. | **Unverified** | Local `git` inspection only (no admin API query run) | **Not verified** in this read-only pass. |

---

## 2. Performance Review

| Finding ID | Severity | File & Line Reference | Supporting Evidence | Classification | Independent Verification Method | Actual Verification Result |
| :--- | :---: | :--- | :--- | :---: | :--- | :--- |
| **PERF-01** | Info / Pass | [`src/lib/availability.ts:80-92`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/lib/availability.ts#L80-L92)<br/>[`src/lib/rooms.ts:14-47`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/lib/rooms.ts#L14-L47) | Duration check (`end - start > MAX_DURATION`) runs in $O(1)$ time before the $O(n)$ overlap loop over `bookings` (1 booking per unblocked room in `ROOMS`). | **Confirmed** | `git diff` inspection + `npm run build` | **Pass:** Vite production build completed in `1.05s` (`dist/assets/index-B_5x1j9J.js` `165.74 kB`, `css` `18.94 kB`). |
| **PERF-02** | Info / Pass | [`src/App.tsx:68-80`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/App.tsx#L68-L80) | `handleCheck` runs synchronously on button click with no extra re-renders, network calls, or allocations added by the string change. | **Confirmed** | `npm run test` + `npm run typecheck` | **Pass:** `npm run test` completed in `1.51s` (active test time `997ms`); `typecheck` exited `0`. |

---

## 3. Testing and Regression Review

| Finding ID | Severity | File & Line Reference | Supporting Evidence | Classification | Independent Verification Method | Actual Verification Result |
| :--- | :---: | :--- | :--- | :---: | :--- | :--- |
| **TEST-01** | Info / Pass | [`src/lib/booking.test.ts:101`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/lib/booking.test.ts#L101)<br/>[`src/lib/contract.test.ts:79`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/lib/contract.test.ts#L79)<br/>[`src/lib/explanation.test.ts:368`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/lib/explanation.test.ts#L368) | The **123 committed tests** across 10 committed test files on `fix/duration-feedback` update only the 3 exact-message assertions for `EXCEEDS_MAX_DURATION` without weakening any booking decision or boundary assertion. | **Confirmed** | `git ls-tree -r --name-only HEAD src/` + `git diff practice13/main...fix/duration-feedback` | **Confirmed:** 10 committed test files (`123` tests); `src/lib/explanation.ts:64` (`reason.includes('exceed 120')`) remains compatible. |
| **TEST-02** | Medium (Scope Separation) | [`src/lib/duration-feedback.regression.test.ts`](file:///Users/aruzhanmedetkhan/Downloads/project%203/src/lib/duration-feedback.regression.test.ts) | The **8 local untracked regression tests** (T1–T7 + UI test) exist only in the local working tree as an untracked file and are **not committed** to `fix/duration-feedback` (`d983652`). They belong to Issue #2 (`test/duration-regression`). | **Confirmed** | `git status -s` + `npm run test` | **Confirmed:** `npm run test` runs `131` tests locally (`123` committed + `8` untracked), all passing (exit code `0`). PR #4 itself contains only the `123` committed tests. |
| **TEST-03** | Low | `src/lib/booking.test.ts`, `src/App.tsx` | Mobile responsive layout (`sm:` Tailwind classes) executes in `jsdom`, which does not compute CSS layout geometry. | **Unverified** | Test environment inspection (`jsdom`) | **Not verified** for physical/viewport rendering. |
