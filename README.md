# App

A desktop app built with MōBrowser, React, TypeScript and shadcn/ui.

## Run

Requires Node.js 24.

```sh
npm install
npm run dev
```

## Test

```sh
npm test
```

The end-to-end tests launch the app and drive it with Playwright.

## Package

```sh
npm run build
npm run pack
```

This builds an unsigned installer for the current platform in `build/dist/<platform>-<arch>/pack`.

## Updates and Signing

Releases are built, signed and hosted by Drover. Each release build points the app at its update server.
When the app takes feedback in Drover, each release build also gets Drover's feedback address.
Builds from this repository have neither, so they don't check for updates or show Send Feedback.

The app checks for updates at startup, from the menu and from Settings.
Send Feedback is in the menu and in Settings, on the About page.

## Project Layout

| Path | Contents |
| --- | --- |
| `src/main` | Main process: windows, menu, settings, updates, feedback |
| `src/renderer` | React UI and the IPC definitions in `proto` |
| `test/e2e` | End-to-end tests |
| `assets` | App icons and macOS entitlements |
| `mobrowser.conf.json` | Name, version, bundle and signing settings |
