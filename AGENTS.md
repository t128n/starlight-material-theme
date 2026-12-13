# Agent instructions

## Releases (Sweet Release)

Releases are managed with [chattocorp/sweet-release](https://github.com/chattocorp/sweet-release)
(`sweet` via mise). One publishable package: `packages/starlight-material-theme`.

- Every user-facing change needs a release note for each affected package,
  committed with the change:
  `printf 'Describe the change.\n' | sweet change packages/starlight-material-theme --type <type> --stdin`
- Types are configured in `.sweet.config.yml` (`fix`, `feature`, `chore`,
  `refactor`, `performance`). Add `breaking: true` to a note's frontmatter for
  breaking changes.
- Write notes for users of the package, not for maintainers.
- Run `sweet doctor` before finishing; it must pass.
- Do not edit versions or changelogs by hand. Release PRs (Bump workflow) do that.
