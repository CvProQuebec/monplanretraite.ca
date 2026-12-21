# AGENTS.md - Codex Adapter For MonPlanRetraite.ca

This file is the Codex-facing adapter for the MonPlanRetraite.ca website workspace.
Use `CLAUDE.md` as the detailed source of project knowledge. Do not duplicate long
sections here unless they are needed for fast orientation.

## Source Of Truth

- Detailed project guide: `H:\monplanretraite.ca\CLAUDE.md`
- Shared brain profile: `C:\.ClaudeCode\ai-shared-brain\projects\monplanretraite.md`
- Knowledge/documents: `H:\_monplanretraite.ca`
- Transcript pipeline: `C:\Users\riven\MonPlanRetraiteTranscriptMaster`
- Dashboard: `C:\.ClaudeCode\ai-shared-brain\dashboard`

## Project Map

- `src/` - React + TypeScript application source.
- `src/routes/` - Modular route groups. Keep `App.tsx` as a shell.
- `src/components/` - UI components.
- `src/features/retirement/translations/index.ts` - Centralized FR/EN labels where applicable.
- `src/services/` - Service implementations.
- `src/domain/` - Domain facades and interfaces.
- `src/workers/` - Worker/infra code; UI must not import this directly.
- `public/` - Real brand assets, including `logo-planretraite.png`.
- `scripts/` - Audit, sync, dependency, blog, and migration helpers.
- `tests/` - E2E/perf/security/unit tests.
- `private-docs/` - Sensitive docs; do not expose or move.

## Non-Negotiable Rules

- User-facing copy defaults to Canadian French.
- Use Quebec terms: RRQ, REER, CELI, AE.
- Apply OQLF rules to display text only. Never replace JS/TS quotes with French chevrons.
- Audience is 50-90 years old: minimum visible font size 16px, generous spacing, clear labels.
- Financial data must remain local. No external workflows for sensitive user data.
- Use the MPR design system from `CLAUDE.md`; do not invent generic Tailwind colors.
- Before frontend work, apply the `frontend-design` guidance while respecting the existing MPR system.
- Do not edit or publish articles from transcript proposals without explicit user approval.

## Safe Commands

Run from `H:\monplanretraite.ca`.

```powershell
npm run typecheck
npm run lint:boundaries
npm run lint:mpr
npm run deps:check
npm run test:unit
npm run test:vitest
npm run test:e2e
npm run qa:all
```

Local dev server:

```powershell
npm run dev
```

Use `http://localhost:5173`. If busy, use `npm run dev -- --port 5174`.

## Codex Workflow

1. Read this file, then `CLAUDE.md`, then any touched local docs.
2. Keep changes scoped and reversible.
3. Prefer existing components, services, route groups, and design tokens.
4. For UI work, verify in browser at localhost and check senior-friendly readability.
5. For security/privacy work, validate that no sensitive data is sent externally.
6. Summarize touched files, verification commands, and residual risk.

