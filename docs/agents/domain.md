# Domain Docs

How the engineering skills should consume this repo's domain documentation when exploring the codebase.

## Before exploring, read these

- `CLAUDE.md` at the repo root. It is currently the primary project reference for product, language, architecture, frontend, QA, and security conventions.
- `CONTEXT.md` at the repo root, if it exists.
- `CONTEXT-MAP.md` at the repo root, if it exists. It points at one `CONTEXT.md` per context.
- `docs/adr/`, if it exists. Read ADRs that touch the area being changed.

If optional domain docs do not exist, proceed silently. Do not suggest creating them upfront. Producer skills such as `grill-with-docs` can create them when terms or architectural decisions actually get resolved.

## File structure

This is a single-context repo unless a future `CONTEXT-MAP.md` says otherwise.

Expected single-context layout:

```text
/
|-- CLAUDE.md
|-- CONTEXT.md
|-- docs/adr/
`-- src/
```

## Use the project's vocabulary

When output names a domain concept in an issue title, refactor proposal, hypothesis, or test name, use the terms defined in `CLAUDE.md` and `CONTEXT.md`.

For user-facing product language, default to French Canadian and the repo's Quebec terms: RRQ, REER, CELI, and AE.

## Flag ADR conflicts

If output contradicts an existing ADR, surface it explicitly rather than silently overriding it.
