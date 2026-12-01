# Puzzle specification

The campaign contains 121 mandatory findings and 12 optional investigations. Each chapter’s final mandatory finding must depend on the complete earlier investigation. Prerequisite edges and exhibit gates jointly determine reachability. A player can progress through several open leads in either order.

## Declaring the interaction

Definitions live in `content/campaign/chNN.ts` and conform to `engine/types.ts`. An artifact is also its own collectible evidence item. The finding’s `sources` are the items the player must inspect and pin. Its `needs` are findings the player must have filed. The `app` identifies the working surface, while the Casebook provides a common place to submit a finding.

| Mode | How to declare the answer | Example of the reasoning |
| --- | --- | --- |
| `text` | List accepted spellings or synonymous phrases. One entry is submitted. | Recover a call number from a finding aid. |
| `select` | List displayed choices. Put the admissible selection in `answer`. | Pick which document can directly support a claim. |
| `multi` | Supply choices and the complete accepted subset. | Identify two independent procedural violations. |
| `order` | Supply a unique set of labels and the required ordering. | Rejoin slips where a later passage refers to an earlier one. |
| `link` | Use real artifact IDs for the choices and accepted supporting set. | Combine an authorization, an external receipt and a consent register. |
| `classify` | `options` holds the items and `groups` the categories. Supply one category per item in the same order. | Separate supported, contradicted and undetermined claims. |
| `decision` | List valid narrative choices. The selected admissible choice is stored verbatim. | Decide the handling of a consent-sensitive packet. |

`evaluate` checks prerequisites, pinned sources, any optional difficulty-specific attribution and the answer. Case folding, Unicode normalization and removal of punctuation and whitespace tolerate ordinary input differences. Multi-selection and evidence links compare exact sets. Ordering and classification compare positions. An incorrect attempt offers authored feedback. Successful link findings connect their supporting exhibits on the persistent board.

## Authoring standards

- Give each answer an observable basis. When the player must combine sources, write the missing fact into a second artifact with its own origin.
- Write three different hints. The first points to a place, the second supplies a reasoning operation, and the third explains a complete solution. Every valid narrative choice remains available after a hint.
- Use a named date format, clock offset, edge convention or code legend whenever a puzzle depends on it. Document metadata may be wrong if the counterevidence explains how the player can tell.
- Express accessibility through the artifact. Include an image description, time-labelled transcript or equivalent written legend. Supply movement buttons for ordering and explicit link controls for touch and keyboard use.
- Make failure diagnostic. An incorrect deduction can identify the weak step without assigning blame or erasing work.
- Give optional discoveries an `optional` flag and their own evidence. Mandatory progress must never require one.

Author-defined hints, feedback and source requirements are accompanied by inspectable metadata from `findingMetadata` in `engine/metadata.ts`. It resolves case difficulty, prerequisite IDs, source apps, source provenance, related evidence, available interactions, accessibility routes, success consequences, unlocked exhibits and applicable achievement conditions. It also estimates a time range from the interaction and number of required exhibits. The Casebook displays that estimate. It is an editorial guide, with no timer or progression consequence.

Source reliability starts as unassessed in player-facing metadata. A creator credit, an integrity stamp and a high reconstruction score are observations to investigate. Canonical reliability notes belong in the development narrative bible.

## Checks

`pnpm validate` validates content and exercises deterministic answers. It checks fixed-point reachability, missing or future source IDs, cycles that prevent progress, missing assets and capstones that can be reached before required findings. `pnpm simulate` drives actual finding evaluation over a complete route for each ending and difficulty. Human review should still check clarity, independence of purported witnesses and whether a decoy can supply a second equally defensible answer.
