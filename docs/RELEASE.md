# ESCAPE.EXE releases

## 1.2.0 - House No. 17

The full campaign now takes place in Mazhakkunnu, a fictional town in Idukki. Nikhil’s disappearance leads through a house survey, depot camera reels, a relief ledger and ORION’s version of the records. The new recordings have readable transcripts. The campaign retains 12 chapters, 121 required findings, 12 optional leads, 100 outcomes and five timeline checkpoints. Existing progress can open the updated campaign.

## 1.1.0 — Branching investigations

**December 3, 2026.** The 12-chapter campaign now has 100 written outcomes across ten finales. Early choices change who holds the evidence, which records arrive later, and whether the final testimony can name its witness. The Gallery retains a live caption revision, the Eastgate viewer can file a clock comparison, and ORION cites a finding from your own Casebook.

The timeline can fork at four story decisions or the final disclosure. Endings already discovered remain collectible across forks. The closing file records the resulting custody, testimony, disposition and opening lead for a future case. Saves from version 1.0 migrate on load.

The production build, TypeScript, strict lint, 39 unit tests and the offline worker check passed. The campaign simulator reached all 100 outcomes on each of the three difficulties.

## 1.0.0

**December 1, 2026.** The release contains the source, the production site in `out/`, and the Git history in `ESCAPE-EXE.bundle`. Start the included game with `node scripts/serve.mjs` and open [localhost:3000](http://localhost:3000). For development, install the locked packages using `npx --yes pnpm@11.25.0 install --frozen-lockfile`, then run `npm run dev`.

### Playable content

| Item | Included |
| --- | ---: |
| Campaign chapters | 12 |
| Required findings | 121 |
| Optional investigations | 12 |
| Authored campaign exhibits | 187 |
| Endings | 7 |
| Collectible achievements | 44 |
| Standalone daily case templates | 4 |

NEXUS OS has 13 investigation applications and a Casebook. Players can inspect documents, restore deleted records, play locally bundled recordings, scrub fictional camera footage, connect exhibits, add notes and reconstruct events. The three difficulty modes share one campaign. Nightmare adds source attribution to its optional investigations. Single-player progress persists in IndexedDB and can be transferred through validated JSON saves.

### Verification

| Check | Observed result |
| --- | --- |
| Next.js 16.4.6 production build | Static export generated on Windows with Node.js 26.3.0 and the pnpm lockfile. The game uses Dexie, Howler and React Flow. |
| TypeScript, ESLint and Prettier | Strict type checking, lint with zero warnings and source formatting passed. |
| Content validation | Every required and optional case dependency, source reference, solution, hint sequence and media path passed. |
| Unit tests | 53 passed. Coverage includes new and migrated saves, evidence rules, decision combinations, the terminal, daily seeds, window management and media ranges. |
| Campaign simulations | All seven endings reached on each of three difficulties, for 21 complete simulated routes. |
| Playwright | 13 Chromium tests passed on the production export. One full playthrough filed all 121 mandatory findings. A second completed all 133 findings on Nightmare and reached the secret ending. |
| Mobile and transfer | Phone-sized tap controls, application switching, evidence links, save import and export, notes and refresh persistence passed. |
| Sharing | The browser downloaded nonblank portrait and landscape images at 1080 × 1920 and 1920 × 1080. A seeded daily case resumed after refresh. |
| Offline worker | The generated worker cached and served all 99 precached assets, restored navigation and returned correct audio byte ranges in the offline verification harness. |

The managed browser could not reach a loopback server. Browser tests served the actual exported files through Playwright on an isolated origin. End-to-end service-worker installation on a live HTTPS host and runs in Safari and Firefox remain open. The desktop and phone captures are in [screenshots](screenshots/).

### Release status

The release is prepared for a root-path static deployment. No public site or Git remote was configured. The included Git bundle can be cloned with `git clone ESCAPE-EXE.bundle ESCAPE-source`. The production directory contains the player-facing game. Developer-only narrative notes and solutions are in the source tree.

Cooperative play is an interface for future work. Additional cases can be authored in TypeScript. The ownership and dependency-license notes are in the [README](../README.md).
