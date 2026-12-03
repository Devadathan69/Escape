# Testing and release checks

Run these commands from the project root. The Playwright configuration starts the static server on port 4178 and reads the built `out/` directory. Build the edition you intend to test before running browser checks.

```powershell
pnpm.cmd install
pnpm.cmd typecheck
pnpm.cmd lint
pnpm.cmd validate
pnpm.cmd simulate
pnpm.cmd test
pnpm.cmd build
pnpm.cmd exec playwright install chromium
pnpm.cmd test:e2e
```

## Coverage

| Check | What to look for |
| --- | --- |
| TypeScript and ESLint | Type-safe content, React and application code. The separately configured `format:check` script checks source and configuration formatting. |
| `scripts/validate-content.ts` | Unique identifiers, referenced media, declared counts, reachable findings, gated exhibits, solutions and three-stage hints. A final required finding cannot bypass an earlier mandatory branch. |
| `scripts/simulate-campaign.ts` | The actual game rules can reach each of the 100 outcomes in Story, Investigator and Nightmare. Simulated routes file narrative decisions, pin evidence, restore discarded sources and validate the resulting saves. |
| Vitest | Rule evaluation, normalization, rejection of missing evidence, manual links, window transitions, achievements, ending conditions, save schema migration/validation, finding metadata and deterministic daily cases. |
| Desktop Playwright | Complete two 12-chapter routes, observe the live caption change, sync the CCTV clocks, read the selected route’s follow-up evidence, and fork the final disclosure to collect another ending. Verify the exported closing file. |
| Mobile Playwright | Test touch-sized navigation, panel switching and a seeded daily case. Download both PNG sizes and inspect their actual image headers and dimensions. |

The development solution fixture is `tests/fixtures/campaign.ts`. It supplies narrative routes and uses the same accepted-answer data as deterministic evaluation. The full browser test drives normal user controls. Fixture and editorial documents are outside the static asset directory.

For a focused run, `pnpm.cmd exec vitest run tests/unit/metadata.test.ts` exercises derived metadata. `pnpm.cmd exec playwright test tests/e2e/campaign.spec.ts` runs the long campaign. Failed browser runs retain traces and screenshots under `test-results/`.

The test config accepts an installed Chromium executable in `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`. The optional `ESCAPE_TEST_STATIC=1` profile serves the unmodified export to the browser from disk for hosts that restrict loopback access. It blocks service workers in that profile, so a disk-routed pass does not verify offline installation.

## Release checklist

- [ ] Record the commit, Node/pnpm versions, build profile and browser used for this release.
- [ ] Run type checking, lint, content validation, the ending simulations and unit tests. Capture exit status and counts.
- [ ] Build the intended production edition. Ensure `out/index.html` and `out/sw.js` exist.
- [ ] Run the desktop and mobile browser suites against that exact export. Investigate any missing relation, gated record or inaccessible control.
- [ ] At a secure local or hosted origin, load the edition until the service worker activates, reload, disconnect and open a fresh chapter or daily case. Reconnect before checking for updates.
- [ ] Confirm a fresh save, a refresh and a validated export/import with a note and an evidence connection. Check that a cancelled reset preserves the session.
- [ ] Open the two result images and the chapter screenshots in their intended dimensions. A shared challenge should carry only a seed.
- [ ] Record remaining host or browser limitations with the actual run results.

The checklist is a procedure. A checked release record should name the actual command results and deployment target.
