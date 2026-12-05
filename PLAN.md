# Project plan

<!--
How this file works
- Each task is a "## Task W.N — Title" heading. W is the wave, N is the task number in that wave.
- Wave 0 = contracts/scaffolding (one agent, or done by hand). Waves after that run in parallel inside the wave.
- Nothing in a wave may depend on another task in the same wave.
- Two tasks in the same wave must never own the same folder.
- `python3 scripts/plan_to_issues.py` turns every task below into a GitHub issue.
  It skips tasks that already have an issue, so you can re-run it after adding tasks.
- Optional "Area:" line adds an area:<name> label.
-->

## Goal
A GaltonKS iOS and Android app for the two pilot companies: sign in, see the company's headline numbers (Overview), ask Galton plain-language questions (Ask), reopen saved ideas (Saved), and check the QuickBooks connection (Systems). One app for every company; each company's name, accent color, metrics, wording and features come from server config. Done for the MVP = test builds both companies use on the core screens, against the real forecast-engine API. Product background: `docs/product-plan.md`. Design: `docs/design-direction.md`.

## Decided for the whole project
- Stack: Expo (React Native) + TypeScript, Expo Router, TanStack Query, Expo SecureStore, EAS Build. Tests with jest-expo and React Native Testing Library.
- The app never calculates financial figures. Every number, range and metric comes from the API. The app only formats and displays.
- All server calls go through the typed client in `src/api/`. Screens never call `fetch` directly.
- Until the backend endpoints exist, the client runs against a mock that returns realistic typed data. Switching to the real API is one task (3.1), not a change in every screen.
- Per-company behavior comes only from the tenant config (`TenantConfig`). No company names or `if company === ...` checks in code.
- Design follows `docs/design-direction.md`: palette and fonts from `src/theme/`, body text 16pt+, key numbers 28pt+, tap targets 44pt+, one navy primary action per screen, good/bad colors always paired with an arrow or words, company accent only for small dots and markers.
- Ranges are shown in plain words: "likely range" (P10 to P90) and "most likely" (P50).
- Each screen lives in `src/features/<name>/`. Route files in `src/app/` only render the feature's screen component and are created in Wave 0.
- Screens log key actions with `logEvent()` from `src/api/`.
- Out of scope for the MVP: push notifications, in-app QuickBooks connect, offline cache, voice input, dark mode, multiple users per company.

## Outside this repo (tracked separately)
- forecast-engine backend: user auth, `GET /tenants/{id}/config`, metrics endpoints, saved ideas and usage-log endpoints, QuickBooks ingestion. Planned in forecast-engine's `docs/mobile-api-plan.md`. Task 3.1 waits on these.
- Apple organization enrollment (D-U-N-S first), Google Play account, Intuit developer app and production-key questionnaire.
- EAS project setup, bundle IDs and app icons (Ask-first files, done by the owner).

---

## Task 0.1 — Expo scaffold, contracts and app shell
Area: core
Depends on: none
Owns: everything (first task; creates the folder structure)
Don't touch: .github/, scripts/, docs/
Goal: Create the Expo app and everything later tasks build against: shared types, the API client contract with a mock, theme, base components, tab shell and route stubs. Done by hand or in a local chat session, because it installs dependencies.
Done when:
- [ ] Expo app (TypeScript, Expo Router) runs on iOS simulator and Android emulator (iOS and Android bundles build; still to check on a device)
- [x] `npm test`, `npm run lint` and `npx tsc --noEmit` all work and pass; CLAUDE.md commands updated if they differ
- [x] Shared types in `src/types/`: `TenantConfig` (name, accentColor, vocabulary, headlineMetrics, panels, starterQuestions, features), `Metric`, `Range` (p10, p50, p90, unit), `Forecast`, `QueryJob` and `QueryResult` (answer, range, assumptions), `SavedIdea`, `Connection` (system, status, lastSync), `UsageEvent`, `Session`
- [x] `src/api/`: typed client interface with a mock implementation returning realistic data for two sample companies, including an async query job that finishes after a few polls; `logEvent()`; TanStack Query provider and query hooks for each endpoint
- [x] `src/theme/`: palette, spacing, type scale (Newsreader + IBM Plex Sans loaded), respects the phone's text size setting
- [x] `src/components/`: Card, Button (primary navy / secondary), Text styles, Chip, CompanyChip (name + accent dot), GaltonKS logo mark, RangeBar, Screen wrapper with safe area
- [x] `src/tenant/`: TenantProvider and `useTenant()` exposing the loaded config
- [x] Floating tab bar with Overview, Saved, Systems, Ask (active tab in navy pill)
- [x] Route stubs in `src/app/` for sign-in, the four tabs, forecast detail and saved idea detail, each rendering a placeholder screen from `src/features/<name>/`
- [x] Empty feature folders: auth, overview, ask, saved, systems, forecast
- [x] Root layout guards routes with `useAuthStatus()` from `src/features/auth/` (signed out = sign-in only), backed by an in-memory auth stub that Task 1.1 replaces without touching `src/app/`
- [x] `tests/utils.tsx` with `renderWithProviders` (fresh cache, zero-latency mock, company config, session)
Decided already:
- Charts library is NOT installed here; it's chosen in Task 2.1
- Logo and palette come from the GaltonKS website
- Mock data lives in `src/api/mock/`

## Task 1.1 — Sign in and session
Area: auth
Depends on: 0.1
Owns: src/features/auth/, tests/auth/
Don't touch: src/api/, src/types/, src/theme/, src/components/, src/tenant/, src/lib/, src/app/, tests/core/, tests/utils.tsx
Goal: Sign-in screen and session handling against the mock client: store the token in SecureStore, restore it on launch, send signed-out users to sign-in, and provide sign out.
Done when:
- [ ] Sign-in screen with email and password, loading and error states, matches the design palette
- [ ] Token stored only in Expo SecureStore, never in AsyncStorage or logs
- [ ] App restores the session on launch and loads the tenant config after sign-in
- [ ] App starts signed out when there's no saved session; `useAuthStatus()` returns `restoring` while SecureStore is read (the root layout already uses it to guard routes)
- [ ] Replace the placeholder `SignInScreen`; the Wave 0 in-memory stub session is gone
- [ ] Sign out clears the token and cached query data
- [ ] Tests in tests/auth/ pass
Decided already:
- Email and password for the MVP (magic link or SSO later), using `signIn` from the API client
- Keep the exports of `src/features/auth/index.ts` and their signatures (AuthProvider, useSession, useAuthStatus, useSignIn, useSignOut). Other tasks and the root layout use them.
- Call `getApiClient().setSession()` whenever the session changes, as the stub does
- Session timeout and other security policy changes: ask first
Notes: This task touches auth, so the agent rules say to ask before any decision not covered here.

## Task 1.2 — Overview screen
Area: overview
Depends on: 0.1
Owns: src/features/overview/, tests/overview/
Don't touch: src/api/, src/types/, src/theme/, src/components/, src/tenant/, src/lib/, src/app/, tests/core/, tests/utils.tsx
Goal: The first screen after sign-in: greeting, navy cash card with the likely range, up to four headline numbers chosen by the tenant config, and two next-step rows.
Done when:
- [ ] Greeting with the user's name and the company chip
- [ ] Navy cash card shows most likely cash and the likely range; tapping it opens `/forecast`
- [ ] Shows the tenant's `headlineMetrics` (never more than four), labeled with the tenant's vocabulary
- [ ] Good/bad changes shown with an arrow or words, not color alone
- [ ] Two next-step rows from the server: `ask` opens `/ask?question=...`, `saved` opens `/saved/<id>`, `forecast` opens `/forecast`
- [ ] Loading, error and empty states
- [ ] Pull to refresh
- [ ] Tests in tests/overview/ pass, including a test with each sample company's config
Decided already:
- Numbers are formatted, never computed

## Task 1.3 — Ask Galton
Area: ask
Depends on: 0.1
Owns: src/features/ask/, tests/ask/
Don't touch: src/api/, src/types/, src/theme/, src/components/, src/tenant/, src/lib/, src/app/, tests/core/, tests/utils.tsx
Goal: The agent screen: empty state with the GaltonKS mark, greeting and starter questions; submit a question, poll the job, and show the answer with likely range, assumptions, Save and a follow-up.
Done when:
- [ ] Empty state: centered GaltonKS mark, "Hey <first name>, I'm Galton", horizontally scrolling starter question chips from the tenant config
- [ ] Input pinned above the tab bar (use `useTabBarSpace()`) with send button (voice button hidden; voice is Phase 2)
- [ ] Accepts an optional `question` route param (`/ask?question=...`, used by Overview next steps) and asks it
- [ ] Submitting starts a query job and polls until done, with a clear "working on it" state and a failure state with retry
- [ ] Answer view: plain-language answer first, one-line RangeBar, collapsed "What I assumed" list, Save button and a follow-up button
- [ ] Save calls the saved-ideas endpoint and confirms
- [ ] Logs question asked, answer shown and saved events with `logEvent()`
- [ ] Tests in tests/ask/ pass, including polling with fake timers
Decided already:
- Use `useStartQuery()` and `useQueryJob()` from `@/api`; they already poll and stop when the job is done, failed or timed out
- The mock fails any question containing the word "fail", for testing the failure state

## Task 1.4 — Saved ideas
Area: saved
Depends on: 0.1
Owns: src/features/saved/, tests/saved/
Don't touch: src/api/, src/types/, src/theme/, src/components/, src/tenant/, src/lib/, src/app/, tests/core/, tests/utils.tsx
Goal: List the company's saved forecasts and scenarios, and open one to see its answer, range and assumptions.
Done when:
- [ ] List with title, date and most likely value, newest first
- [ ] Detail screen (`/saved/<id>`, `SavedIdeaScreen`) shows the saved answer, RangeBar and assumptions
- [ ] Empty state that points to Ask
- [ ] Loading and error states, pull to refresh
- [ ] Logs saved idea opened with `logEvent()`
- [ ] Tests in tests/saved/ pass
Decided already:
- No delete or rename in the MVP

## Task 1.5 — Systems (connection status)
Area: systems
Depends on: 0.1
Owns: src/features/systems/, tests/systems/
Don't touch: src/api/, src/types/, src/theme/, src/components/, src/tenant/, src/lib/, src/app/, tests/core/, tests/utils.tsx
Goal: Show the QuickBooks connection status and last sync time, in plain words.
Done when:
- [ ] Row per connected system with status (connected, syncing, needs attention, not connected) shown with icon and words
- [ ] Last sync time in relative words ("2 hours ago")
- [ ] "Needs attention" explains what to do in plain words (contact GaltonKS for now; in-app reconnect is Phase 2)
- [ ] Sign out button using `useSignOut()` from `@/features/auth`
- [ ] Tests in tests/systems/ pass
Decided already:
- No connect or reconnect flow in the MVP

## Task 2.1 — Forecast detail screen
Area: forecast
Depends on: 1.2
Owns: src/features/forecast/, tests/forecast/
Don't touch: src/api/, src/types/, src/theme/, src/components/, src/tenant/, src/lib/, src/app/, tests/core/, tests/utils.tsx, src/features/overview/
Goal: The detail screen opened from the Overview cash card: time-range switch, today vs most likely, chart with likely-range band and safety line, two stat tiles, and "How this is worked out".
Done when:
- [ ] Time-range switch (e.g. 4 weeks, 13 weeks, 6 months) refetches the forecast
- [ ] Today vs most likely shown as numbers
- [ ] Chart shows the P50 line, P10 to P90 band and a safety (minimum cash) line, using a fixed chart palette that does not change per company
- [ ] Two stat tiles below the chart
- [ ] Collapsed "How this is worked out" section with the technical labels (P10/P50/P90)
- [ ] Chart has an accessible text summary
- [ ] Tests in tests/forecast/ pass
Decided already:
- Chart library is chosen in this task (Victory Native or react-native-skia). Adding it is a new dependency, so ask first with a recommendation.

## Task 2.3 — Match the contract to forecast-engine's API plan
Area: api
Depends on: 2.1
Owns: src/types/, src/api/mock/, src/api/hooks.ts, src/features/forecast/, src/features/ask/, tests/forecast/, tests/ask/, tests/core/
Don't touch: src/api/client.ts (except the `saveIdea` signature), src/app/, src/components/, src/theme/, src/features/auth/, src/features/overview/, src/features/saved/, src/features/systems/
Goal: Change the app's shared types and mock to the two contract changes in forecast-engine's `docs/mobile-api-plan.md` ("Things the mobile app must change"), so the real API can be switched on in Task 3.1 without touching screens again.
Done when:
- [ ] `ForecastHorizon` is `'3m' | '6m' | '12m'`; the forecast screen's time-range switch shows 3, 6 and 12 months and defaults to 3 months
- [ ] The mock forecast returns one point per month, and Overview's `cash.horizonLabel` is "in 3 months" in both sample companies
- [ ] `SaveIdeaInput` is `{ jobId: string; title?: string }`; `ApiClient.saveIdea` takes it; the mock copies the question and result from the finished job and rejects a job that isn't done
- [ ] Ask saves with the job id, not the result
- [ ] Mock forecast `stats` include "Chance cash runs out" as a percent, as the engine will send
- [ ] No other text in the app still says weeks where it means the forecast horizon
- [ ] `npm test`, `npm run lint` and `npm run typecheck` pass
Decided already:
- These are the only contract changes. Endpoint paths and HTTP details belong to Task 3.1.
- Weekly forecasts come back later, when the engine supports them (engine gap 4 in forecast-engine's ARCHITECTURE.md).
Notes: This task owns `src/types/` on purpose: it is the one task allowed to change the contract.

## Task 3.1 — Connect the app to forecast-engine
Area: api
Depends on: 1.1, 1.2, 1.3, 1.4, 1.5, 2.3
Owns: src/api/ (except src/api/mock/), tests/api/
Don't touch: src/features/, src/types/
Goal: Add the real HTTP implementation of the API client and switch to it by config, keeping the mock for tests and demos. Endpoints, paths and shapes are in forecast-engine's `docs/mobile-api-plan.md`. Start only once that plan's Task 0.1 (stubs) is deployed to staging; finish against the real endpoints.
Done when:
- [ ] HTTP client implements every method of the client interface, using the paths in forecast-engine's `docs/mobile-api-plan.md`
- [ ] Base URL from Expo config; `EXPO_PUBLIC_USE_MOCK=1` switches back to the mock
- [ ] Bearer token from the session on every request; a 401 signs the user out
- [ ] Error responses show the server's `detail` text to the user
- [ ] Response shapes validated against the types; mismatches reported as errors, not crashes
- [ ] Tests in tests/api/ pass against recorded responses
Decided already:
- No tenant API keys in the app, ever. Only user session tokens.
Notes: If an endpoint's shape differs from `src/types/`, don't change the types. List the difference under "Notes for shared files".
