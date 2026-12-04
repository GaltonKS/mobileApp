# Mobile App Design Direction

Status: v2, 2026-11-30. Companion to `docs/product-plan.md`. Mockup: https://claude.ai/artifact/YFjitAjGy23vym2pHTVgXU

## Decisions (2026-11-30)
- **Palette confirmed** (below).
- **Tabs confirmed:** Overview, Saved, Systems, Ask.
- **Company brand color** is used only for small accents, in place of gold, inside that company's profile.
- **GaltonKS logo throughout** the app (header, agent screen, answers). Companies are identified by a name chip with their accent dot, not their logo.
- **Agent screen follows the reference closely:** centered mark, greeting, sideways starter questions, input pinned above the tab bar. The agent is called **Galton** (the name already used in Pilot).

## Goal
More user friendly and readable than the current Fly.io pilot apps. Calm, light, plain-language, one clear thing per screen.

## Reference
App Store screenshots of an inventory and forecasting app (Meuze). We borrow **layout patterns only**, not its branding, copy, icons, or imagery.

## Palette (from the website's `globals.css`)

| Role | Value | Use |
|---|---|---|
| Base (off-white) | `#f5efe4` | App background |
| Card | `#ffffff` | Cards and inputs |
| Secondary (navy) | `#000815` | Primary buttons, active tab pill, hero number card, headings |
| Text on navy | `#f5efe4`, muted `#b9bfca` | |
| Text | `#000000`, muted `#55524c` | |
| Hairline | `#e2d9c7` | Dividers, card borders |
| Good / bad | `#2f6b34` / `#9a3324` | Always paired with an arrow or words |
| Gold | `#d4a032` | Logo only, plus small accents where no company color is set |
| Company accent | per company | Small dots and markers only, never text |

Fonts: Newsreader for headings and big numbers, IBM Plex Sans for everything else.

## Navigation
Floating rounded bar above the safe area, four icon-and-label tabs, active tab in a navy pill.

## Screens (in the mockup)
- **Overview:** greeting, navy cash card with the likely range, four headline numbers, two next-step rows.
- **Forecast detail:** time-range switch, today vs most likely, chart with likely-range band and safety line, two stat tiles, "How this is worked out".
- **Ask (empty):** centered GaltonKS mark, "Hey Dana, I'm Galton", starter question chips, input with voice and send.
- **Ask (answer):** plain-language answer first, a one-line range bar, collapsed "What I assumed", Save and a follow-up button.

## Readability rules
- Body 16 pt+, key numbers 28 pt+, support the phone's text size setting.
- At most four headline numbers on the first screen.
- One primary (navy) action per screen; tap targets 44 pt+.
- Plain words first ("likely range"), technical labels on the detail screen.
- Light mode first.
