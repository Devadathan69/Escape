# Content authoring

An exhibit is the smallest independently inspectable unit of evidence. A finding is the claim the player can file after examining one or more exhibits. Design the sources before choosing a UI mode. If a volunteer, photographer and typist all describe the same moment, their records may still derive from one original.

## Change an existing case

1. Open the corresponding `content/campaign/chNN.ts`. Write a record with a globally unique ID, an existing app ID, title, creator, timestamp and body. Add provenance, folder, transcript, versions or a local media path when the player needs them.
2. Write the finding’s prompt, mode, prerequisites, required sources, accepted answer, three hints, failure feedback and finding text. Use the interaction table in [Puzzle specification](PUZZLE_SPECIFICATION.md).
3. Place a new mandatory finding on a branch and connect that branch back to the capstone. An artifact can be gated on an earlier finding. At least one lead should be available when the case opens.
4. Adjust the catalogue count if you intentionally change the release’s case size. Update the corresponding documentation, count-based awards and regression expectations where they depend on that total.
5. Run the checks below and play the case through its regular reader and Casebook on a narrow viewport. Check that an investigator can find the source without knowing its internal ID.

## Small worked example

The following excerpt illustrates an **unshipped** record and finding. Choose unused identifiers before using it in a real case. The source supplies a local catalogue convention, the player performs an inference and a mistyped call number produces useful feedback.

```ts
const label: Artifact = {
  id: 'c05a90',
  app: 'files',
  title: 'Reading rack · index strip',
  by: 'Greyhaven shelf clerk',
  stamp: 'Evening inventory',
  body: 'The three slots read B-4, [torn], B-6. Slot numbers increase by one from left to right.',
  folder: 'Reading room',
  provenance: 'Original shelf strip',
}

const filing: Puzzle = {
  id: 'c05p90',
  title: 'The torn slot',
  prompt: 'Which call number belongs to the middle slot?',
  mode: 'text',
  app: 'files',
  needs: [],
  sources: ['c05a90'],
  answer: ['B-5'],
  hints: [
    'Read the clerk’s index strip.',
    'The letter stays the same and the number rises one place.',
    'The slot between B-4 and B-6 is B-5.',
  ],
  feedback: 'Follow the numbering direction printed on the same strip.',
  solved: 'The original shelf order is restored.',
}
```

Import types from `engine/types.ts`. An ordinary chapter adds the definitions to its `artifacts` and `puzzles` arrays. The case number in each ID supports chapter routing and save validation. An optional discovery uses `cNNx` and `optional: true`. Later cases can cite records from earlier cases. `findingMetadata(chapter, puzzle, mountedChapters)` in `engine/metadata.ts` inspects the authored data and returns metadata including access routes, related records, unlocks and an estimated completion range.

## Preparing exhibits

| If the clue uses | Include |
| --- | --- |
| A photograph | A local path under `/assets/`, meaningful alt text in the body, visible labels and descriptions of the feature that matters. |
| Audio or camera frames | The recorded or illustrated source, time-labelled text and explicit frame descriptions where applicable. Inspect the reader’s playback and text routes. |
| A changed or deleted record | The prior and present text, the location of the original and a reason why restoration or comparison proves something. |
| A calendar or clock | The time standard and local offset in the record. Keep ambiguities around midnight or repeated dates explicitly solvable. |
| Contradictory testimony | A clear overlap in object, time and claim, plus the independent source that resolves it. Genuine uncertainty should stay open when evidence runs out. |
| A binding decision | All admissible choices and their consequences. If consequences affect trust or endings, update the engine, simulation fixtures and tests. |

## Add a chapter or change the campaign length

Create another typed chapter module and register its loader, catalogue row and expected count in `content/catalog.ts`. The current campaign intentionally closes at chapter 12. A length change also needs coordinated updates to final-chapter progression in the store, the save schema’s chapter bound, content validation, achievements, ending fixtures, UI copy and tests. Renaming an existing ID affects saves and every later case that cites it. Keep established IDs stable or add a migration covering every reference.

Keep original binaries in `public/assets/`. Keep route fixtures, editorial notes and the narrative bible outside `public/`. Browser code must contain deterministic game rules, so a person inspecting a client bundle can discover answers. Editorial documents and development fixtures do not belong in that bundle.

## Author check

```powershell
pnpm.cmd typecheck
pnpm.cmd validate
pnpm.cmd simulate
pnpm.cmd test
```

Run `pnpm.cmd test:e2e` when a change affects app interaction, visibility, input or progress. Use the fresh save and replay flows to verify a new case can be entered, finished, reopened and followed by the next case.
