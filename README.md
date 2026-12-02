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
Builds from this repository have no update server, so they don't check for updates.

The app checks for updates at startup, from the menu and from Settings.

## Project Layout

| Path | Contents |
| --- | --- |
| `src/main` | Main process: windows, menu, settings, updates |
| `src/renderer` | React UI and the IPC definitions in `proto` |
| `test/e2e` | End-to-end tests |
| `assets` | App icons and macOS entitlements |
| `mobrowser.conf.json` | Name, version, bundle and signing settings |
