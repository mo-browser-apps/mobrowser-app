# Matching tray artwork

Prepare tray assets alongside the application icons before the build used for the first test
launch. This applies even when the app has no tray. Creating assets does not authorize adding
`Tray`, hiding the Dock, or changing window-close, activation, or quit behavior; those decisions
belong to [desktop-shell](../../desktop-shell/rules/tray-and-activation.md).

## Preserve or simplify the design

Inspect `resources/`, the retained artwork, and any icon notes before generating. Preserve custom
tray artwork and each valid variant. Default filenames do not make an image a placeholder, and
passing file validation does not make the scaffold's generic images application-specific.
Check the images and their source/history, just as for application icons.

When artwork is needed, use the application's recognizable subject and simplify it for a 16px
silhouette. Remove the background tile, gradients, shadows, lettering, and decorative detail.
Create **black artwork on a transparent background**, using alpha for antialiased edges rather
than gray or white pixels. macOS supplies the displayed tint; see
[Apple's template-image requirements](https://developer.apple.com/documentation/appkit/nsimage/istemplate).

For a new simple tray symbol, prefer an original vector source (for example SVG) or a code-native
drawing, then export a square PNG with exactly black visible pixels. Keep the source portable
when possible. Image-generation prompts cannot guarantee exact RGB values: if a generated tray
image fails the non-black-pixel check, prepare the simplified vector artwork instead of repeatedly
requesting a stricter prompt. Source drawing/export is artwork preparation; use the CLI below for
the platform sizes and validation.

Keep a reusable source, for example `assets/tray-source.png`, separate from the color application
icon. Retain an existing vector or other source in its original format and location; export a
square PNG for the CLI when needed. Use at least 32px (256px is a useful working size), consistent
padding, and a centered symbol. Both output sizes should represent the same geometry, with any
deliberate small-size optical adjustments preserved. A 16px-only custom image is not an adequate
source for a new 32px variant; obtain suitable artwork instead of enlarging it blindly.

## Convert and validate with `icon`

Use the existing CLI, with explicit paths and targets, without external conversion scripts:

```sh
npm run -s mobrowser -- icon --source assets/tray-source.png --targets tray --output resources
npm run -s mobrowser -- icon --validate --source resources --targets tray --json
```

`tray` is selected on its own because it takes the simplified artwork as its source. Generation
works outside a project, reads no configuration, and accepts a square black-on-transparent PNG
from 32 to 8192px. `--output` is always a directory; it contains these fixed names:

| Resource | Decoded size |
| --- | --- |
| `resources/imageTemplate.png` | 16 × 16 |
| `resources/imageTemplate@2x.png` | 32 × 32 |

Keep the `Template` and `@2x` naming. Where the app deliberately uses a tray, resolve its image
through `app.getPath('appResources')`, as the desktop-shell guide describes.

Generation refuses to overwrite differing files unless `--replace` is given. Use `--replace`
only after confirming both existing files are generic placeholders or the user requested
replacing the pair. Identical files are reused without changing their modification times.

For a partial repair, validate each existing variant individually, for example:

```sh
npm run -s mobrowser -- icon --validate --source resources/imageTemplate.png --targets tray
npm run -s mobrowser -- icon --validate --source resources/imageTemplate@2x.png --targets tray
```

Generate from the retained matching source into a fresh staging directory using
`--targets tray --output <staging-directory>`. Inspect the result, then copy **only missing or
invalid variants** into `resources/`. Keep the valid custom files and their modification times;
do not use `--replace` on the whole pair to repair one file. Validate the final pair again. If the
new variant cannot match the retained one, report the conflict rather than replacing valid art.
On subsequent runs, reuse a valid application-specific pair without generating it again.

## Probe: before the first test build

- Validate both PNGs from the resource directory. The CLI decodes them, checks their exact sizes,
  visible black pixels and genuine transparency, and reports paths, dimensions, and alpha ranges.
  Missing, malformed, empty, opaque, and colored template assets must fail clearly.
- Inspect the silhouette at actual 16px and 32px sizes on light and dark backgrounds, including
  the macOS template tint. Check matching geometry, consistent padding, no clipping, and no halos.
  File validation alone cannot prove visual quality, branding, or alignment.
- Extend the existing application-icon notes (for example `assets/icon-notes.md`) with the tray
  source, both resource paths, decoded sizes, which variants were reused or repaired, and the
  visual checks actually performed. Do not accept generic placeholders as finished branding.
- If generation, conversion, or validation fails, report the specific blocker and obtain the
  missing capability or matching source before the first test launch. Follow `AGENTS.md` for
  building and launching once both application and tray assets are ready.

For an app that uses a tray, verify the real menu-bar icon in both light and dark macOS appearance
after the build. Use desktop inspection; renderer screenshots do not show the menu bar. Automatic
template tinting is a macOS feature. On Windows/Linux, check the actual tray contrast and provide
suitable monochrome variants when needed instead of assuming `Template` supplies a tint. Record
any unavailable OS or appearance checks as unverified. Do not enable a tray in a windowed app just
to verify these assets; use a separate tray-enabled sample when testing this workflow.
