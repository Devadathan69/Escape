# ESCAPE.EXE

*Every file is a clue. Every message is a lie. Nothing is what it seems.*

A researcher disappears in Greyhaven. His laptop holds two receipts that place him on opposite sides of the city at the same time. One has a porter’s signature. The other came from an itinerary service. As the investigator, you decide what the evidence can establish and what to leave open.

ESCAPE.EXE is a free, single-player mystery set inside **NEXUS OS**, a fictional operating system. The complete campaign runs in a desktop or mobile browser. Play can begin without an account, an API key or a game server.

![ESCAPE.EXE title screen with the Greyhaven Observatory archive plate](docs/screenshots/title.png)

## Play locally

The release ZIP includes the compiled game in `out/`. Extract the ZIP, open PowerShell in the folder containing `package.json`, and run:

```powershell
node scripts/serve.mjs
```

Open [localhost:3000](http://localhost:3000). This route uses Node.js and the files in the release. It works without installing project dependencies. The [release report](docs/RELEASE.md) records the tested build, playthroughs and deployment status.

Use Node.js 22.13 or newer and the pnpm version in `package.json`. From this repository in Windows PowerShell, install pnpm if needed, then start the development server.

```powershell
npm.cmd install --global pnpm@11.25.0
pnpm.cmd install
pnpm.cmd dev
```

Open [localhost:3000](http://localhost:3000). On macOS or Linux, use `npm` and `pnpm` for the same commands.

Choose **Begin investigation**, select a difficulty, and open the Casebook. Pick an available lead, read its source in the relevant app and pin the exhibit. Return to the finding when you can support an answer. A solved branch can release another record on the same device. **Daily case** opens a separate three-stage mystery.

![NEXUS OS investigation desktop with the fictional applications open](docs/screenshots/desktop.png)

## At the desk

- Work through 121 required findings and 12 optional discoveries across 12 devices. Four turning points reshape later records and lead to 100 authored outcomes across ten finales.
- Catch the Gallery rewriting a caption, match the same moment on two surveillance clocks, and investigate a reconstruction that cites your own report.
- Explore files, mail, chats, calendars, photographs, camera sequences, recordings, deleted items, web snapshots, archive revisions, the simulated terminal and the later ORION console.
- Pin records to a persistent Evidence Board. Connect sources, annotate them and place them on a timeline. Reopen earlier case files when a later finding needs an older record.
- Fork at a major decision and keep the endings you already discovered. Export a closing file to carry that outcome into a future case.
- Collect achievements and ending histories. Chapter replay rewinds that chapter and later findings after confirmation. Export the current save first if you want to preserve both routes.
- Solve the daily case or open a friend’s seeded challenge. Download a portrait or landscape PNG with spoiler-free results and a challenge link.

## Campaign

| Case | Device or collection | Investigation | Required |
| --- | --- | --- | ---: |
| 01 · The Vanishing | Adrian’s laptop | Compare the records of a missing appointment. | 8 |
| 02 · Dead Signal | Handset backup | Reassemble the last six communications. | 9 |
| 03 · The Silent Witness | Eastgate review station | Align camera clocks and inspect a disputed departure. | 9 |
| 04 · Identity Zero | Personnel archive | Reconcile histories attached to one employee. | 10 |
| 05 · Project ORION | Research workstation | Follow a proposal from approval to implementation. | 10 |
| 06 · The False Memory | Reconstruction reader | Audit two accounts of the same afternoon. | 10 |
| 07 · Ghost Protocol | Diagnostic theatre | Work out why a process pauses over disputed originals. | 10 |
| 08 · The Mole | Internal post office | Establish who could have delivered a meeting change. | 10 |
| 09 · Blackout | Bindery recovery bench | Restore an evidence archive from surviving copies. | 11 |
| 10 · The Other Side | Participant’s copy | Revisit the investigation through a trial participant’s records. | 10 |
| 11 · Patient Zero | Development cabinet | Build a sourced chronology of the project. | 12 |
| 12 · ESCAPE.EXE | Final reconstruction desk | Authenticate a message and decide the fate of the archive. | 12 |

## Accessibility and privacy

Story mode offers more guidance. Investigator is the default, and Nightmare adds a source-attribution task to optional findings. Each campaign finding has three progressive hints. The final hint explains a solution. Hints and mistakes affect some achievements but preserve the ability to finish.

Keyboard shortcuts include **Alt+1** for Casebook, **Alt+B** for Evidence Board and **Alt+]** to switch running apps. **Escape** dismisses a menu or dialog. Core tasks have tap or button controls. Images have descriptions, recordings have transcripts, and Settings provides large text, increased contrast, reduced motion and separate sound controls.

The campaign stores progress on this browser and origin. Use **Settings → Saves → Export JSON** to take a copy somewhere else, then **Import JSON** in the destination browser. A daily challenge link carries its seed. Save files can contain the notes you wrote on the board.

All exhibits and messages are fictional. Commands operate on built-in records. The game requests no camera, microphone or location access and includes no analytics, advertising or external AI calls. Once the production edition has cached its assets, its campaign and daily cases can run offline. Initial loading requires access to the host.

## Development

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Run the Next.js development server. |
| `pnpm typecheck` / `pnpm lint` | Check TypeScript and ESLint. |
| `pnpm validate` | Validate campaign references, reachability, hints, accepted inputs and media paths. |
| `pnpm simulate` | Complete 100 ending routes at each of three difficulties. |
| `pnpm test` | Run the Vitest suite. |
| `pnpm exec playwright install chromium` | Install the local browser used for end-to-end checks. |
| `pnpm test:e2e` | Run Playwright against the application. |
| `pnpm test:offline` | Verify the generated worker's caching, navigation and media range handling against the production export. |
| `pnpm build` / `pnpm start` | Export the production edition to `out/` and serve it locally. |

Next.js App Router and React render the shell. Each chapter is a TypeScript content module. The engine checks prerequisite IDs, pinned sources and a deterministic answer rule. Zustand connects actions to the UI and Dexie persists the campaign in IndexedDB. The production build adds a same-origin offline edition to the static export. Vercel can serve the contents of `out/` from the repository configuration.

| Working on | Guide |
| --- | --- |
| Player experience and case structure | [Game design](docs/GAME_DESIGN.md) |
| The application and save model | [Architecture](docs/ARCHITECTURE.md) |
| Rules for writing an investigation | [Puzzle specification](docs/PUZZLE_SPECIFICATION.md) |
| Adding exhibits or a case | [Content authoring](docs/CONTENT_AUTHORING.md) |
| Reproducing checks and preparing a release | [Testing](docs/TESTING.md) and [Deployment](docs/DEPLOYMENT.md) |

## Scope and license

Cooperative play has a transport-independent interface for future development. A future creator can build on the existing chapter schema and validator. The current release ships local single-player play and file-based content authoring.

The story, fictional documents, scene illustrations and game audio were created for ESCAPE.EXE. The owner has not granted an open-source license for this project. Third-party packages retain their respective licenses.
