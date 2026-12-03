# Architecture

ESCAPE.EXE ships as static web assets. The client renders NEXUS OS, resolves virtual records, evaluates answers and persists the investigation. Development and build commands require Node.js. A deployed game requires a static HTTP host.

## Boundaries

| Area | Owns | Main entry points |
| --- | --- | --- |
| Application shell | Title, launch, chapter transitions, windows, notifications, mobile switching and preferences | `app/page.tsx`, `components/shell/` |
| Virtual devices | Fictional file, message, browser, media and diagnostic readers | `components/apps/VirtualApp.tsx`, `components/apps/records.ts` |
| Casebook and board | Puzzle controls, link graph, list, timeline, source notes, hints, daily cases and PNG results | `components/investigation/` |
| Campaign content | Lazy chapter modules, stable exhibit identities, catalogue and declared case sizes | `content/catalog.ts`, `content/campaign/` |
| Rule engine | Access checks, normalized answer matching, award conditions, ending selection, finding metadata and graph validation | `engine/model.ts`, `engine/rewards.ts`, `engine/metadata.ts`, `engine/validate.ts`, `engine/variants.ts` |
| State and persistence | Zustand selectors, serialized writes, versioning, input validation and cross-case references | `stores/game.ts`, `lib/persistence/` |
| Presentation | Original local media, CSS, Motion, Lucide, Howler audio, React Flow and result-card rasterization | `app/globals.css`, component styles, `lib/audio.ts`, `public/assets/` |
| Build and offline | Next.js static export, cache generation, service-worker registration and local static serving | `next.config.mjs`, `scripts/offline.mjs`, `lib/offline.ts`, `scripts/serve.mjs` |

Chapter modules use the same artifact and finding types across all readers. Source IDs persist across chapters. When an investigator follows a source in an earlier case, its app can mount the original device’s records without treating that device as a new campaign. A standard set of reference records fills the fictional desktop and is separate from collectible case evidence.

## Filing a finding

1. The open reader marks a gated, accessible exhibit as seen. A user action pins it. A discarded exhibit must be restored before it can be pinned.
2. The Casebook supplies an ordered list of values for the active finding. The engine checks required findings, all cited evidence and the appropriate answer rule.
3. On success the engine records completion, edges or a decision as applicable. On a wrong answer it returns the authored diagnostic feedback. A submission missing evidence is rejected before counting an incorrect deduction.
4. The store awards any newly satisfied achievements, records a pending closing report on chapter completion and writes the resulting snapshot. Confirming the next case mounts its content module.
5. The final chapter resolves the ending using the decision record, trust values, cross-case evidence links and optional discoveries.

The engine performs no random or model-based interpretation of campaign answers. Daily cases use their own deterministic generator and local per-seed progress.

## Data and recovery

The current campaign snapshot is schema version 3. Dexie holds the primary snapshot in IndexedDB and a browser-storage backup can preserve the latest revision. Writes are queued. A tab that detects a newer revision reports the conflict so a stale session cannot silently replace the newer snapshot. The UI reports storage problems and provides JSON export.

The snapshot stores chapter progress, evidence, discussion, settings, the caption revision, four story decisions, up to five checkpoints, and the ending collection. Each checkpoint stores evidence and choices from the moment before the associated decision. Forking restores those fields and retains discoveries from across timelines. Version 1 and 2 imports receive current defaults, and legacy ending IDs map to their sealed-custody outcomes. Both active progress and checkpoint references are validated before import.

`engine/narrative.ts` applies choices and controls which optional correspondence is visible. Essential investigations use evidence shared across all routes. `engine/endings.ts` resolves the finale and the custody and witness outcomes. `content/endings.ts` holds the 100 written closing scenes. A separate versioned closing file carries the consequences and first lead for a future case.

The game starts ambient sound after user interaction. Production assets, including font or media files used by the build, load from the host. The built service worker derives its cache name from asset contents. After installation it can supply the page on offline navigation and serve same-origin assets from the cache.

## Fictional systems

The terminal in `lib/terminal.ts` parses a small vocabulary against a supplied in-memory virtual directory. Its return values are display text and bounded game actions. Record IDs, simulated paths and histories refer to game content. The browser app uses the bundled Greyhaven index. Campaign authors supply text data and application components render it through React.

An export is an ordinary JSON snapshot. An import reads only the file the player explicitly chooses. The application has no server-side inventory of saves, player accounts, credentials, telemetry or remote AI calls.

## Extension points

`engine/coop.ts` defines roles, private artifacts, shared room snapshots, evidence and deduction events, ordered updates, subscription, reconnection and serialization. An eventual network adapter must enforce its own room authorization and state consistency. The released single-player game needs none of that infrastructure.

An eventual case creator can emit the same chapter definitions and run the existing graph checks. There is currently no public editor, content-ingestion service or community catalogue.
