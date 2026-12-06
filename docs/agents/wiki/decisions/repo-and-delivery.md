# Repo and delivery

As of `feat/theme-package@105bec7` (2026-12-06):

- Bun workspace (`packages/*`, `docs`); package manager pinned to `bun@1.4.4` in `package.json` and `mise.toml`.
- `mise` tasks: `install`, `dev`, `build`, `check`, `test`, `test:update`.
- Docs demo builds two variants with `M2_CHROME=flat|contrast`; output directory via `M2_OUT`.
- CI (`.github/workflows/ci.yml`) runs on `macos-latest` on purpose: Playwright snapshots are platform-suffixed (`-darwin`) and font rasterisation must match the committed baselines. Linux would need a second baseline set.
- No git remote was configured on 2026-12-06, so no push or PR existed; work stopped at local commits.

## Open delivery questions (2026-12-06)

- Add a remote and open a PR, or keep local.
- Publish `starlight-material-theme@0.1.0` to npm.
- Host the demo site somewhere.

## Related

- [Testing and CI](../subsystems/testing-and-ci.md)
- [Theme direction](theme-direction.md)
