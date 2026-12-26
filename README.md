# Capability Transit

A read-only view of **Memory + Software Factory**. The design asks whether trusted decisions and useful work can survive time away, corrections and a change of tools. The progress snapshot uses fictional rehearsals. It grants no access or release authority.

| Start | Question | Open next |
| --- | --- | --- |
| `#overview` | What can the assistant learn and what stays under my control? | Select a principle to see how it could fail. |
| `#network` | Where do the three areas share capabilities? | Pick a station for its evidence or compare the memberships. |
| `#journeys/1` | What happens when one project has to wait? | Follow the draft, correction, replacement and trust scenarios. |
| `#progress` | What would prove a useful outcome? | Expand any of the seven aims, then inspect the gaps in `#progress/g`. |
| `#architecture/05` | What does the architecture say precisely? | Choose a purpose, structure or behavior diagram. |

The milestone in the header opens `#work`. It describes a smaller part of the work. Neither card completion nor a count of stations establishes that a journey works.

## Reading the architecture

- **Purpose** groups the seven owner outcomes into three foundation tests in view 01.
- **Structure** shows areas and their filters in 05–08, shared membership in 10, resources in 11 and replaceable modules in 04.
- **Behavior** shows information flows in 09, a decision reaching a brief in 02, working knowledge and the canon in 13, owner authority in 14 and independent projects in 03. Diagram numbers are stable bookmarks.

In the [ArchiMate 4 design](https://publications.opengroup.org/c260), each colored line represents a Grouping. The 26 capabilities have 38 area memberships through Aggregation. Data gathering uses 13, Memory 11 and Development & maintenance 14. Eight are shared, four across all three areas. Sharing a capability never grants another project access to its data. Flow relationships indicate transfers. The position of a station on the network is a layout choice.

Working knowledge may inform a brief. The canon holds approved knowledge and protected rules. Only the owner can change it, widen access or authorize release. Only one coordinator may advance a given assignment. Project records, permissions and checks stay independent of that choice. A check applies to a particular revision.

A status mark describes the linked capability only. Dependencies below a diagram can extend beyond the elements it shows. Look at Progress for end-to-end tests, partial observations and remaining gaps. Live acceptance requires evidence in the intended environment.

## Model and evidence

`src/architecture.json` holds the design. `src/network.json` holds memberships and dated evidence. `src/assessment.json` connects outcomes, principles, scenarios and missing checks to the same capability IDs. Keep `src/current.json` consistent with the reviewed milestone. Update observations and decision tests when the evidence changes. Check the geometry if a line changes length.

`src/model.cjs` and `src/views.cjs` assemble the graph and its projections. `src/check.cjs` checks the modeled subset of relationships, membership consistency, coverage and role separation. The model download uses project JSON. These checks cover internal consistency and do not certify conformance or runtime behavior.

Public edition · 97 elements · 151 relationships · 13 diagrams. Use only reviewed public data. Keep private links, personal records and account details out of the sources.

## Build and deployment

Run `node build.cjs` with Node.js 22 or newer and open `dist/index.html`. Run `node verify.cjs` with Chrome installed. Set `CHROME_BIN` for a different Chromium executable.

Pull requests build and run the checks. On main the publish job copies the checked page to the Pages branch, requests a build and compares the public response with the tested artifact. Only `dist/index.html` is published.
