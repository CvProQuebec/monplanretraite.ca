---
name: monplanretraite-site-work
description: Work on the MonPlanRetraite.ca React/Vite website while preserving Canadian French, senior-friendly UX, OQLF safety, architecture boundaries, and local-data privacy.
---

# MonPlanRetraite Site Work

## Read First

- `E:\PRJ\Web\monplanretraite\AGENTS.md`
- `E:\PRJ\Web\monplanretraite\CLAUDE.md`
- `E:\PRJ\ai-shared-brain\projects\monplanretraite.md`

## Use When

- Editing React/TypeScript website code.
- Adding or modifying routes, components, forms, tools, calculators, blog pages, or translations.
- Reviewing UI for senior-friendly clarity.
- Fixing OQLF or Canadian French copy issues.

## Rules

- French is primary.
- Use Quebec terms: RRQ, REER, CELI, AE.
- Never replace JS/TS quotes with French chevrons.
- Minimum visible text size is 16px.
- Buttons should be large, clear, and text-labeled.
- Use existing MPR colors and design tokens.
- No external transmission of sensitive financial data.
- Keep route groups modular and `App.tsx` as a shell.

## Validation

Run the narrowest useful checks first:

```powershell
cd "E:\PRJ\Web\monplanretraite"
npm run typecheck
npm run lint:boundaries
npm run lint:mpr
```

For broader changes:

```powershell
npm run qa:all
```

