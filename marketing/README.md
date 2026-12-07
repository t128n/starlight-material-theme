# Marketing

Screenshots and screen captures of the theme variants, recorded with [webreel](https://webreel.dev) and
shown on the docs [Variants](../docs/src/content/docs/variants.mdx) page. Only the flat, light variant is
deployed to GitHub Pages; these assets show the others.

| Variant         | Recording URL           | Assets                                    |
| --------------- | ----------------------- | ----------------------------------------- |
| flat, dark      | `http://localhost:4321` | `flat-dark.mp4`, `flat-dark*.png`          |
| contrast, light | `http://localhost:4322` | `contrast-light.mp4`, `contrast-light*.png` |
| contrast, dark  | `http://localhost:4322` | `contrast-dark.mp4`, `contrast-dark*.png`  |

The flat variant is served at 4321 and the contrast variant at 4322, both with the theme's
default base path. Dark mode is toggled through Starlight's theme select, as a visitor would.

## Record

```sh
bun run build:test        # build both chrome variants into docs/dist
bun run preview:flat      # serve flat at localhost:4321
bun run preview:contrast  # serve contrast at localhost:4322 (second terminal)
bunx webreel record -c marketing/webreel.config.json
```

Preview the steps in a visible browser without recording:

```sh
bunx webreel preview -c marketing/webreel.config.json
```

Outputs land in `docs/public/variants/` and are committed: `*.mp4` screen captures with their poster
frames, plus `*-landing.png` and `*-docs.png` stills. `marketing/.webreel/` holds intermediate frames
and is gitignored.

On Apple silicon, webreel's auto-downloaded ffmpeg may be an x86_64 build that macOS refuses to run
(`spawn Unknown system error -86`). Point it at a native ffmpeg instead:

```sh
FFMPEG_PATH="$(command -v ffmpeg)" bunx webreel record -c marketing/webreel.config.json
```
