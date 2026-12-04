# Mobile App Plan (iOS + Android)

Status: draft v4, 2026-11-30. Based on a read of the `forecast-engine`, `Pilot`, and `website` repos, plus decisions from the owner on 2026-11-28 and 2026-11-30. Design: `docs/design-direction.md` and the mockup at https://claude.ai/artifact/YFjitAjGy23vym2pHTVgXU. Items marked **[Assumption]** need confirmation.

The build tasks for this repo are in `PLAN.md`. This document is the product background.

## 1. Goal

Build an iOS and Android app for pilot users that doubles as the bridge from today's one-off pilots to a scalable, multi-tenant product.

Today each pilot is its own deployment (a Fly.io app per company, a hand-written `brain.js`, and a snapshot of the company's data). The product should become one platform where a company is configuration, not a separate codebase and deployment.

## 2. Decisions so far

| Topic | Decision |
|---|---|
| Pilot's JS engine | **Not reused.** Pilot is reference only, for the kinds of factors computed for clients. Nothing is ported from it. |
| Where metrics live | **In the engine, on a server, never on the client.** Eventually all metrics are computed in forecast-engine; the app only renders results. |
| Customers today | 2 pilot companies, both on QuickBooks. |
| App identity | One app, branded GaltonKS in the store. The GaltonKS logo appears throughout. After sign-in, each business sees its name, its brand color as a small accent, and its custom features. |
| In-store setup | **[Assumption]** Read as: each company's experience inside the app feels customized (see section 3 on why this is one app, not one app per company). |
| Stack | **Confirmed 2026-11-30** (section 5). |
| Design | Palette, four tabs (Overview, Saved, Systems, Ask) and the agent screen confirmed 2026-11-30. |
| QuickBooks | Direct to Intuit, no unified-API vendor (section 10). |
| Apple developer account | To be created under the startup (organization account). |
| Target date | Start of 2027, sooner if possible. Apple enrollment is the main risk (section 7). |

## 3. Architecture

- **One app binary for all customers.** No per-company builds or store listings. A separate app per company would mean separate submissions and a risk of rejection under Apple's guidelines against repackaged near-duplicate apps (confirm against current App Review guidelines before choosing that route).
- **Per-company experience is server-delivered config.** After sign-in the app fetches the company's profile: name, brand color, vocabulary, which headline metrics and panels to show, starter questions, and which custom features are enabled (feature flags per tenant). New companies or features need no app release.
- **Metrics are computed server-side in forecast-engine only.** The app never calculates financial figures.
- **forecast-engine is the backend** (FastAPI, Postgres, Celery/Valkey, multi-tenant). It has no mobile client yet.
- **QuickBooks is the data spine.** A live QuickBooks connection feeds forecast-engine's Postgres (section 10).

What exists in the repos, for reference:

| Piece | Role now |
|---|---|
| forecast-engine | Target backend: forecasts with P10/P50/P90 ranges, scenarios, `/tenants/{id}/query` for plain-language questions, async jobs at `/jobs/{id}`. |
| Pilot | Reference for the product experience (Overview, Connected systems, Model an idea, Saved ideas, Pilot desk) and for which factors matter to clients. Its engine and `brain.js` code are not carried over. |
| website | Marketing site. Not part of the app. Source of the brand palette and logo. |

## 4. Scope

### MVP (pilot parity)
1. Sign in.
2. **Overview:** headline numbers and panels, in the company's own words, with the metric set chosen per company.
3. **Ask (agent, "Galton"):** text prompt to `/query`, async job, polling, then result with plain-language answer, likely range, and assumptions. Replaces Pilot's "Model an idea".
4. **Saved ideas:** list and open saved forecasts and scenarios.
5. **Systems:** QuickBooks connection status.
6. **Usage logging:** replaces the Pilot desk usage log so you keep learning from the pilots.
7. **Per-company custom features** via tenant config (start with whatever the two companies need most).

### Phase 2
- Push notifications: cash projected below threshold, job finished, connection broken.
- In-app QuickBooks OAuth connect flow.
- Offline cache of last Overview and saved ideas.
- Voice input for questions.

### Later
- Self-serve onboarding for new companies.
- Multiple users and roles per company (owner, bookkeeper, advisor).
- Sector templates.
- Dark mode.

## 5. Stack (confirmed 2026-11-30)

**App**
- **Expo (React Native) + TypeScript**, Expo Router, EAS Build and Submit. One codebase for iOS and Android.
- **TanStack Query** for API calls, caching and job polling.
- **Expo SecureStore** for sign-in tokens.
- **Charts:** Victory Native or react-native-skia (chosen when building the first chart), with a fixed chart palette that does not change per company.

**Backend (existing forecast-engine)**
- **FastAPI** (Python), **Postgres**, **Celery + Valkey** job queue, hosted on **Render**.
- **Open model on Modal** (vLLM) turns plain-language questions into scenario JSON; the engine does the math.
- Additions needed are listed in section 6.

## 6. Backend work needed (not mobile code)

1. **User auth.** forecast-engine uses tenant API keys, which must not ship inside a mobile app. It needs user sign-in (email and password or magic link, SSO later) with tokens scoped to a tenant.
2. **Company profile endpoint.** `GET /tenants/{id}/config` returning name, accent color, vocabulary, enabled metrics and panels, starter questions, enabled features.
3. **Metrics endpoint(s) in forecast-engine.** Define the metric set for the two companies, implement it in the engine, and expose it through the API. Pilot's metric list (revenue, margin, cash on hand and 13-week cash range, breakeven, receivables and payables, and similar) is a reference for what to compute, not code to port. Start with the minimum set the two companies actually use, then grow.
4. **Saved ideas and usage-log endpoints.**
5. **QuickBooks ingestion** into Postgres (only CSV upload exists today). See section 10.
6. **Push notification service** (Phase 2).

## 7. Roadmap and timeline

| Phase | Work | Outcome |
|---|---|---|
| 0. Start now | Apple organization enrollment (D-U-N-S first); Intuit developer app, sandbox, and production-key questionnaire; list the metrics the two companies need | Long-lead items running in parallel |
| 1. Backend foundations | User auth, config endpoint, first metrics in the engine, saved ideas and usage log | API a mobile client can use |
| 2. App MVP | Expo app: sign-in, Overview, Ask, Saved, Systems | Test builds with both companies |
| 3. Live data | QuickBooks OAuth and ingestion replace snapshots/CSV | Real data in the app |
| 4. Scale-out | Push alerts, retire standalone pilot deployments, self-serve onboarding groundwork | Pilots replaced by the platform |

### Timeline risk: Apple, and what can be done about it
- **The review itself is not the main delay.** Apple says it reviews 90% of submissions within about 24 to 48 hours, and an Apple statement from June 2026 reported a 1.5-day average. Internal TestFlight testers need no review at all; external testers go through a separate beta review that is sometimes slower. Allow a few days for rejections and resubmission.
- **Organization enrollment is the real risk.** It needs a D-U-N-S number matching the legal entity. Apple says to allow up to 5 business days for D&B to issue one, plus up to 2 business days for Apple to receive it, before you can enroll. After that, developer-forum posts report organization enrollments taking anywhere from days to many weeks. Start now, and use the exact legal entity name and address.
- **Work that does not need the Apple account:** all backend work, Intuit setup, and Android testing. Android builds can be installed on test phones directly, so the two companies can try the app on Android before the Apple account is ready. iOS device testing needs the paid Apple account.
- **Realistic expectation for 1 Jan 2027 (estimate, not a commitment):** a test build with both companies on the core screens is possible if enrollment goes smoothly. Live QuickBooks data and a public App Store release are more likely to follow in January or February, because Intuit's production-key review and Apple's enrollment both have waits outside our control.

## 8. Risks

- **Apple enrollment delay** (section 7).
- **Intuit production-key review** timing. Start the questionnaire in Phase 0.
- **Custom features per company** can grow into a maintenance burden. Keep them as tenant-config flags on shared code, not forks.
- **Financial data on devices.** Needs secure storage, session timeouts, and a clear policy on what is cached offline.
- **Store review.** Apps showing financial projections may need clear disclaimers; confirm App Store and Play Store requirements.

## 9. Open questions

1. **Which of the two companies goes first?** (The one whose data, QuickBooks setup, and feedback shape the first version; the other follows. Choose the more engaged one.)
2. Which metrics and factors do the two companies each need first, and which custom features differ between them?
3. Auth: email sign-in or magic link for owners, or SSO later?
4. Does the startup already have a legal entity and D-U-N-S number for the Apple enrollment?
5. Google Play account: same entity, and check whether Google requires verification for organization accounts.

## 10. QuickBooks connection (decision: direct to Intuit)

Decision, 2026-11-28: connect to QuickBooks Online directly through Intuit's API, not through a unified-API vendor. All current customers use QuickBooks, so a multi-system connector is not needed yet. Revisit if Xero or bank feeds become a requirement.

**Why direct:** Intuit's Builder tier is $0/month with unlimited Core calls and 500,000 CorePlus credits/month (calls are blocked, not billed, past the cap). Apideck's Launch plan was listed at $599/month for 25 consumers. A unified API would save the OAuth build but costs money from day one and does not remove Intuit's app review. **Verify current Intuit and Apideck pricing in their portals before committing; third-party sources disagree on some figures.**

### Connect flow
- App opens the system browser to our backend; the backend runs Intuit OAuth 2.0 and deep-links back into the app.
- Intuit tokens (tied to the company's realmID) are stored server-side per tenant, never on the device.
- Read-only accounting scope only (forecasting needs no write access).
- Connect can also start from an emailed link or QR code, since many owners authorize on a laptop.

### First sync
- Backfill monthly P&L and balance-sheet history, show a progress screen, open the Overview when the first forecast job finishes.
- Auto-map QuickBooks accounts/classes/locations to engine line items; ask the owner only about ambiguous ones.
- Stay current with webhooks plus Change Data Capture as a safety net (CDC covers the last 30 days only, so also schedule a periodic full resync).
- Per-company job queue: rate limit is 500 requests/minute per company (realmId).

### Keeping it connected
- Refresh tokens proactively; refresh tokens rotate, so store each new one atomically.
- On a broken connection: push notification with one-tap Reconnect, status shown under Systems.
- QuickBooks Desktop users: keep Pilot's existing CSV upload as the fallback.

### Intuit gates (start in parallel with the build)
1. Create the Intuit developer app and a sandbox company.
2. Complete the production-key questionnaire (App details + Compliance, about 30 minutes). Required even for unlisted apps.
3. Optional: App Store listing (extra technical and security review; gives discovery inside QuickBooks).
4. Model API call volume per customer against the 500K CorePlus cap; move to Silver only when needed for volume or developer support.

### Open items
- Confirm credit cost per call type from the usage dashboard once the sandbox is running.
- Decide the full-resync schedule and the account-mapping review UX.
