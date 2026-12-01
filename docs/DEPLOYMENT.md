# Deployment

The deployable output is a static directory. No backend, database service, login provider, API secret or managed AI endpoint is required.

## Build in Windows PowerShell

Use Node.js 22.13 or later and the pnpm version specified by the project. If pnpm is already installed, start with dependency installation.

```powershell
npm.cmd install --global pnpm@11.25.0
pnpm.cmd install
pnpm.cmd build
pnpm.cmd start
```

Open [localhost:3000](http://localhost:3000). The included local server binds to loopback. For another port, run `node scripts/serve.mjs 4178` and open [localhost:4178](http://localhost:4178). Development hot reload uses `pnpm.cmd dev`.

## Deploy to Vercel

1. Put the project source in the owner’s chosen repository. Grant the deployment project access to that repository.
2. Import the repository as a Next.js project with the root directory containing `package.json` and `vercel.json`.
3. Use the repository’s declared package manager, `pnpm build` as the build command and `out` as the output directory.
4. Deploy the resulting static assets at the origin root. The project uses absolute paths for assets and `/sw.js`.
5. Open the deployed root in a new browser profile, confirm the title and chapter launch, and check a second viewport. Complete the cache and save checks in [Testing](TESTING.md).

The Vercel configuration disables camera, microphone and geolocation through response headers, requests no referrer and asks the browser to revalidate the service-worker script. A different HTTPS static host can serve the same `out/`; configure the equivalent headers and correct media MIME types there.

## Offline and updates

The build generates a service worker whose cache name incorporates the contents of the exported files. Its installation collects same-origin assets in batches. A fully installed edition can navigate offline, open previously unopened chapters and play a deterministic daily case. Initial loading, installing a new edition and loading a link in a new browser require access to the host. Service-worker installation requires HTTPS or loopback and enough browser storage.

Upload the complete output directory as one release so its HTML, service worker and chunks refer to the same build. Use the same origin to retain returning players’ saves. If a domain changes, a user can move progress via **Settings → Saves → Export JSON** and **Import JSON**.

## Operating limits

- Campaign state belongs to the browser profile and origin. Clearing site data, losing a device or ending some private sessions can remove it. Save export is the portable backup.
- The game includes local single-player progression. Daily challenge links share a seed, and two people can solve that seed independently. There is no shared session or account synchronization.
- The browser downloads the authored game rules. Inspecting the bundle can reveal puzzle answers. The spoiler bible, tests and fixtures live outside the web export.
- A host that disallows service workers or exhausts device storage can still serve the game online. Browser storage failures appear in the game and the current session can be exported.
- Localhost links are intended for the local machine. For a challenge useful to someone on another device, generate the card or link from the deployed origin.
- The production directory can be served at a domain root. A path-prefix installation requires coordinating asset paths, service-worker scope and navigation fallback.
