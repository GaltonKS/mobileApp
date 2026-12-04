# mobileApp

Mobile app built with Expo SDK 58 / React Native and TypeScript, Expo Router, TanStack Query.

## Commands
- Install: `npm ci`
- Run: `npx expo start`
- Test: `npm test` (one area: `npm test -- tests/overview`)
- Lint: `npm run lint`
- Typecheck: `npm run typecheck`

## Code layout
| Path | What |
|---|---|
| `src/app/` | Expo Router routes. Route files only re-export a screen from `src/features/`. |
| `src/features/<name>/` | One folder per screen area (auth, overview, ask, saved, systems, forecast). |
| `src/types/` | Shared types: the contract with forecast-engine. |
| `src/api/` | API client interface, TanStack Query hooks, `logEvent()`. `src/api/mock/` has sample data for two companies. |
| `src/tenant/` | `useTenant()`, `useTerm()`, `useFeature()` for the signed-in company's config. |
| `src/components/` | Shared UI: AppText, Button, Card, Chip, CompanyChip, LogoMark, RangeBar, ChangeText, Screen, state views, tab bar. |
| `src/theme/` | Palette, type scale, spacing. Never use raw hex colors in screens. |
| `src/lib/format.ts` | Number, range, change and time formatting (display only). |
| `tests/<area>/` | Tests. Render screens with `renderWithProviders` from `tests/utils.tsx`. |

Import with the `@/` alias (`@/components`, `@/api`). Other features use auth only through `@/features/auth` (`useSession`, `useSignOut`).

## Expo notes
- Expo changes every SDK release. Check the docs for SDK 58 (https://docs.expo.dev/versions/v58.0.0/) rather than relying on memory.
- Add packages with `npx expo install <package>`, never plain `npm install`, so versions match the SDK. Adding a dependency is an Ask-first item.
- `ios/` and `android/` are generated. Never create or edit them.
- Testing: `render`, `fireEvent` and `userEvent` from `@testing-library/react-native` are async; always `await` them.

## Planning
Work is planned in `PLAN.md` as waves of task cards. See `docs/agent-setup.md` for the full workflow.
Product background is in `docs/product-plan.md`. Design rules (palette, fonts, readability) are in `docs/design-direction.md`. Follow them for every screen.

## Project rules
- The app never calculates financial figures. Every number comes from the API; the app only formats and displays it.
- All server calls go through `src/api/`. No `fetch` in screens.
- Per-company behavior comes only from the tenant config. No company names or company checks in code.
- Never put tenant API keys, tokens or financial data in logs or AsyncStorage. Tokens go in Expo SecureStore.


## Agent rules

These apply whenever you are working on a task card (a GitHub issue labeled `agent-task`, or "Task X.Y" from PLAN.md).

### Scope
- Do exactly one task card. Don't start other tasks or "while I'm here" refactors.
- Only edit files inside the folders listed under **Owns**. Never edit anything listed under **Don't touch**.
- If you need a change outside your folders (a shared type, a util, a config), don't make it. Write it under **Notes for shared files** in the PR, and stub or work around it locally if you can.
- Build against the contracts already in the repo (types, API shapes, schema). Don't change them.

### Questions vs. assumptions
- If something is ambiguous **and reversible**, choose the simplest option, keep going, and list it under **Assumptions** in the PR.
- Stop and ask **only** for these (post the question as a comment and wait for a reply that starts with `@claude`):
  - Schema or migration changes outside your task
  - Adding a new dependency
  - Deleting or renaming existing code you don't own
  - Anything touching auth, security, payments, or user data handling
  - A task card that contradicts the code or another task
- When you ask, give your recommended answer and one alternative so the reply can be one word.

### Finishing
- Run the project's tests and lint before you finish. Report the exact commands and results under **How I tested it**. If something can't be run, say so.
- Write the PR description using every section of `.github/pull_request_template.md`. Copy the task card's **Done when** list and tick off what's done.
- Put `Closes #<issue number>` at the top so merging the PR closes the issue.
- Keep the PR small and limited to the task. If it's growing past the task card, stop and say so.

### Ask first (project-specific — edit me)
- Changing `app.json` / `app.config.*` or `eas.json` (bundle IDs, permissions, build settings)
- Adding or editing native code in `ios/` or `android/`
- Changing Expo SDK or React Native versions in `package.json`
- Changing navigation structure outside your task
- <!-- Add more project no-go zones here -->
