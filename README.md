# mobileApp

GaltonKS iOS and Android app: Expo (SDK 58) + TypeScript, built with parallel Claude agents running in GitHub Actions.

## Run it
```bash
npm ci
npx expo start
```
Scan the QR code with Expo Go on your phone, or press `i` / `a` for a simulator. The app runs against mock data for two sample companies until Task 2.2 connects it to forecast-engine.

## Checks
```bash
npm test
npm run lint
npm run typecheck
```

## Docs
- `PLAN.md` lists the waves and task cards.
- `CLAUDE.md` holds the project rules and code layout agents follow.
- `docs/agent-setup.md` covers the agent workflow, `docs/product-plan.md` the product, `docs/design-direction.md` the design.
