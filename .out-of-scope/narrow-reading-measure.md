# Narrow Reading Measure (40–60 characters)

This project does not narrow the reading column to the M2 40–60 character guidance. The measure stays `--sl-content-width: 45rem` (720px, `packages/starlight-material-theme/styles/tokens.css`).

## Why this is out of scope

720px is a deliberate, previously made maintainer decision, recorded as a deliberate divergence in `docs/agents/wiki/audits/2026-12-06-m2-audit.md` and `docs/agents/wiki/practices/visual-language.md` ("Reading column is 720px, centred"). Narrowing only prose would leave full-width code, tables, and media in a 720px shell, producing centre whitespace and a split rhythm; narrowing the shell itself would shrink code width for every consumer of the public `--sl-content-width` token. Hero copy is already capped separately (`58ch`).

On 2026-12-13 the maintainer closed the proposal as `wontfix`, keeping 720px.

## Prior requests

- #5: "Reading measure: 720px vs M2 40–60 characters" — closed wontfix 2026-12-13
