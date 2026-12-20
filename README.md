# `useBlocker` is not active yet when its component appears in a Suspense reveal

Reproduction for a TanStack Router issue. `/edit` renders an editor that calls `useBlocker({ enableBeforeUnload: true, shouldBlockFn: () => true })` inside a `<Suspense>` boundary.

```sh
npm install
npm run install-browsers
npm run repro
```

`repro.mjs` clicks the link to `/edit` and dispatches a cancelable `beforeunload` as soon as the editor's input is in the DOM, then again 100 ms later.

Output with Playwright 1.66.0 on macOS:

```
chromium 160.0.8195.19: unload prevented in 0 of 30 rounds when the input appears, in 30 of 30 rounds 100 ms later
webkit 27.2: unload prevented in 0 of 30 rounds when the input appears, in 30 of 30 rounds 100 ms later
```

Expected: prevented in 30 of 30 rounds both times.
