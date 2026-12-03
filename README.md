# ESCAPE.EXE — House No. 17

വീട്ടുനമ്പർ 17

On the night of a monsoon blackout in Mazhakkunnu, a fictional town in Idukki, your brother’s phone sends a warning from a house the register says never existed. Follow the last bus, the old ward records and the voices that ORION put into the public account.

ESCAPE.EXE is a free, single-player mystery set inside **NEXUS OS**, a fictional operating system. The complete campaign runs in a desktop or mobile browser. Play can begin without an account, an API key or a game server.

![House No. 17 title screen on a rain-dark lane in Mazhakkunnu](docs/screenshots/title.png)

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
- Catch the family album erasing an address, sync two surveillance clocks, and scrub the last bus at Pump House Stop.
- Play offline recordings with readable English transcripts. Read Malayalam dialogue alongside translations. Take Sasi’s nine-minute denial seriously enough to listen to the background.
- Explore files, mail, chats, calendars, photographs, camera sequences, recordings, deleted items, web snapshots, archive revisions, the simulated terminal and the later ORION console.
- Pin records to a persistent Evidence Board. Connect sources, annotate them and place them on a timeline. Reopen earlier case files when a later finding needs an older record.
- Fork at a major decision and keep the endings you already discovered. Export a closing file to carry that outcome into a future case.
- Collect achievements and ending histories. Chapter replay rewinds that chapter and later findings after confirmation. Export the current save first if you want to preserve both routes.
- Solve the daily case or open a friend’s seeded challenge. Download a portrait or landscape PNG with spoiler-free results and a challenge link.

## Campaign

| Case | Device or collection | Investigation | Required |
| --- | --- | --- | ---: |
| 01 · House No. 17 | Nikhil’s laptop | Compare an official register with a family artifact. | 8 |
| 02 · What Sasi Heard | Handset backup | Recover the last six communications. | 9 |
| 03 · The Last Bus | Lower Junction depot | Align cameras and inspect a disputed departure. | 9 |
| 04 · A Man Made of Three | Personnel copy | Trace a witness back to the people whose accounts were used. | 10 |
| 05 · Project ORION | Relief survey pilot | Identify who changed the purpose of a voluntary study. | 10 |
| 06 · You Said This | Relief Camp Hall | Audit two accounts of an afternoon and a borrowed voice. | 10 |
| 07 · Someone in the Reader | Paper diagnostic model | Find the process preserving disputed originals. | 10 |
| 08 · Who Moved the Stop? | Contractor dispatch box | Establish who delivered a change to Nikhil’s route. | 10 |
| 09 · When the Lights Go | Janatha Reading Room | Restore an archive during the blackout. | 11 |
| 10 · Anu’s Copy | Family kitchen archive | Read the consent record from a participant’s side. | 10 |
| 11 · Before the Machine | Accession cupboard | Build a sourced chronology of the project. | 12 |
| 12 · House No. 17 · The Disclosure | Ward Five disclosure desk | Authenticate a message and decide who may see it. | 12 |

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
