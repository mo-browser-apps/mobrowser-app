---
name: app-icons
description: >-
  Prepare and validate application icons and matching monochrome tray artwork before the build
  used for a new MōBrowser app's first test launch. Also use to repair missing or invalid variants
  or apply a requested branding change. Preserve custom artwork and reuse valid assets.
---

# Application and tray icons

Prepare the application's own branding before the build used for its first test launch, including
baseline tests. This applies on every host OS and to every launch path, without a separate user
request. The shipped application and tray icons are placeholders: valid files at the default paths
are not evidence that application branding is complete. This skill prepares assets; launching, restarting,
and stopping the app remain defined only in `AGENTS.md`.

Prepare both the platform assets below and the matching tray assets described in
[tray artwork](references/tray-icons.md) during the same branding pass, even for a windowed app.
Having tray assets does not enable a tray or change the app's activation or quit behavior.

## Icon generation defaults

**Edit this section to tune the default artwork.** These are instructions for the coding agent's
image-generation prompt for the color application icon. Read them before creating artwork and
combine them with the app's purpose and any explicit user requirements. Supplied branding takes
precedence; the tray uses the simplified design described in the linked tray workflow.

| Setting | Default |
| --- | --- |
| Subject | One recognizable symbol for the app's main purpose. |
| Visual style | Simple, bold shapes with limited detail; recognizable at 16px. |
| Colors | Use the app's primary and accent colors, with contrast on light and dark backgrounds. |
| Background | Use transparency where appropriate; use an opaque background when the design needs it. |
| Composition and padding | Center the main symbol and leave about 10% margin on each side; avoid clipping. |
| Lettering | Avoid text unless it is part of the requested branding. |
| Source canvas | 1024 × 1024 pixels. |

Keep design defaults here; other agent instruction files should link to this guide. The workflow
below controls preservation, conversion, and validation, so changing these defaults does not
replace existing custom artwork.

## Preserve or create one design

Inspect the app's purpose, visual style, existing artwork, and configured icon files. Preserve
user-provided branding and valid platform variants; derive only missing or invalid variants from
that same design. Do not replace custom artwork just because it uses a default filename. Inspect
the images and their source/history to distinguish custom artwork from the template icons.

When the app still has template branding, use your available image-generation capability to
create one application-specific icon using the defaults above. Keep the reusable source in the
project, for example `assets/icon-source.png`, and derive every platform variant from it. Retain
an existing source in its original format and location.

For the tray, keep the same recognizable subject but prepare a simplified black-on-transparent
symbol with its own reusable source. Read [tray artwork](references/tray-icons.md) before creating
or repairing it; a desaturated copy of the application icon is not a small-size tray design.

If image generation, conversion, or validation is unavailable or fails, explain the specific
blocker and request the missing capability or source/platform asset **before the first test
launch**. Do not silently substitute template branding, rename an image's extension to fake a
format, or proceed to launch to test unrelated changes.

## Produce all three platform assets

Read `mobrowser.conf.json` and use `app.bundle.macOS.icon`, `app.bundle.Windows.icon`, and
`app.bundle.Linux.icon`, resolving paths from the project root. Generate all three assets regardless
of the host OS. If a path changes, update every reference consistently, including
`app.bundle.macOS.installer.dmg.volumeIcon` and `app.bundle.Windows.installer.exe.icon` when they
refer to the application icon. Preserve deliberately different installer artwork.

| Platform | Default path | Representations generated from one image |
| --- | --- | --- |
| macOS | `assets/app.icns` | A real ICNS container with 16, 32, 128, 256, and 512 point icons at 1× and 2×, covering pixel sizes through 1024. |
| Windows | `assets/app.ico` | A real ICO container with square 16, 20, 24, 32, 40, 48, 64, 96, 128, and 256 pixel images, ordered largest first. Use a PNG-compressed 256 pixel image and 32-bit images with working transparency at smaller sizes. |
| Linux | `assets/app.png` | A square PNG at 512 × 512 or 1024 × 1024 pixels with appropriate transparency and padding. |

### Use the CLI

Use the built-in `mobrowser icon` and `mobrowser icon --validate` commands for conversion
and validation instead of writing another converter. They work on macOS, Windows, and Linux
without additional dependencies or platform tools. The source must be a square PNG between
1024 and 8192 pixels wide and not completely transparent. Opaque artwork is supported too.
If the original source has another format, retain it and export a PNG for conversion.

After inspecting the existing icons and confirming they are template placeholders, generate:

```sh
npm run -s mobrowser -- icon --source assets/icon-source.png --targets ico,icns,png,iconset --output assets --replace
```

Generation requires explicit `--source`, `--targets`, and `--output` arguments and never reads
project configuration. `--output` always names a directory. The example writes `assets/app.ico`,
`assets/app.icns`, `assets/app.png`, and `assets/app.iconset`; no unselected targets are generated.
It is suitable when those match the configured application icon paths. For custom filenames,
generate into a staging directory, then copy only the requested variants to their configured
paths. Preserve valid custom variants and distinct installer artwork.

All generation paths are relative to the current working directory. Output filenames are fixed;
there is no filename override or format inference. `--config` is available only with `--validate`
and checks installer references without rewriting them. Validation also requires `--targets`.
The same commands work outside a project. For example,
`npm run mobrowser -- icon --source logo.png --targets ico --output icons` generates `icons/app.ico`,
and `npm run mobrowser -- icon --validate --source icons/app.ico --targets ico` checks it read-only.
Existing application and installer artwork is checked for valid structure and visible pixels
without requiring the new generator's full size set. Keep valid five-size Windows ICOs and
128px Linux PNGs; they do not need regeneration. Imported ICNS representations may use PNG or JPEG 2000;
both are decoded by the CLI without external tools.

Without `--replace`, different existing files are never overwritten. Identical outputs are reused
without changing their modification times. For custom branding, select only missing or invalid
variants, for example `--targets ico`; use `--replace` only when deliberately replacing those
selected files. Do not regenerate valid custom variants to make them byte-identical to CLI output.
The CLI cannot decide whether artwork is custom or template branding: inspect it first.

For subsequent runs, validate without modifying any assets:

```sh
npm run -s mobrowser -- icon --validate --config mobrowser.conf.json --targets ico,icns,png
```

This selects the configured ICO, ICNS, and PNG and checks installer references. To also check a generated
`.iconset` directory, use:

```sh
npm run -s mobrowser -- icon --validate --config mobrowser.conf.json --targets ico,icns,png,iconset
```

The CLI prints readable results and exits nonzero on failure. Add `--json` for decoded
representations, alpha ranges, paths, and written files in JSON. Keep the report as evidence
of the format checks. It does not prove visual quality or OS shell appearance.

## Probe: before the first test build

- Run `icon --validate --config mobrowser.conf.json --targets ico,icns,png`. It checks file signatures, dimensions, embedded ICNS
  representations and ICO frames, and transparency masks; every image is decoded. It also
  accepts the bitmap layout written by older MōBrowser versions.
  Checking extensions or only the largest preview is insufficient.
- Render and inspect the variants at small and large sizes on light and dark backgrounds. They
  must show the same application-specific design without clipping, halos, distorted proportions,
  or visibly broken scaling.
- Resolve every configured application and installer icon path and verify it points to the
  intended valid file. Distinct installer artwork remains distinct.
- Keep a short record of the source design, asset paths, and decoded sizes in the project, for
  example `assets/icon-notes.md`, so later agents can reuse valid assets. Record what was actually
  checked; a note is not a substitute for decoding the files.

Only after all three platform assets and the
[tray pair](references/tray-icons.md#probe-before-the-first-test-build) pass their checks, return to
the build-and-launch workflow in `AGENTS.md`. If a build predates the prepared icons, rebuild it
before its first test launch.

## Verify appearance

On the first test launch on each available OS, inspect the applicable Dock, taskbar, launcher, and
window icons for the application's own design and clean scaling. A renderer screenshot does not
verify OS-owned icons; use an available desktop inspection capability or ask the user to check
those surfaces. Report unavailable OS checks as unverified. Decoding all three assets on one host
does not verify their appearance on the other operating systems.

After icon changes, rebuild and restart as `AGENTS.md` describes so verification uses the new assets.
