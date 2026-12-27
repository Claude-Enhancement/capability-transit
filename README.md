# Memory + Software Factory

One read-only ArchiMate 4 board shows the four categories from the original sketch. Select any of the twelve groupings by mouse, touch or keyboard (Enter or Space). One grouping opens at a time. Select it again to close it. Older bookmarks open this board as well. **Save SVG** and print capture the complete collapsed overview.

| Row | ArchiMate 4 concept |
| --- | --- |
| Areas | Grouping |
| Principles | Principle |
| Resources | Resource |
| Projects | Work Package |

## Reading the areas

Each area groups four responsibilities. Expand one to see its purpose, its limits and its capabilities. Where the model identifies specific processes and data objects, the panel includes their names.

| Area | Functional groupings | Boundary |
| --- | --- | --- |
| Memory | Canon, Working knowledge, Project memory, Recall & recovery | Only the owner can change approved decisions or protected rules. |
| Development & maintenance | Work coordination, Module development, Independent verification, Release & maintenance | Authors and reviewers have separate roles. A check cannot authorize release. |
| Data gathering | Source discovery, Source collection, Claim extraction, Evidence review | A source supplies evidence. Its contents cannot authorize an action or change Canon. |

The 26 capabilities include eight shared across areas. A grouping can reference the same capability as another grouping. Each reference uses the same dated evidence. Proposed means the behavior still needs a demonstration. Rehearsed means a limited example passed with fictional data. Gap found marks a failed check or unresolved boundary. Live requires acceptance in the intended environment.

The [group definitions](src/groups.json) supply the responsibilities, boundaries and member IDs. The model uses Aggregation for membership. Authority stays with the existing roles and processes.

The colors distinguish categories. Position carries no dependency or scheduling meaning. The 14 project labels and seven game titles in `src/portfolio.json` are the approved public names. A pair of alternate names belongs to a single title. Listing a project carries no claim about current activity or approval.

## Build

Run `node build.cjs` and `node verify.cjs` with Node.js 22 and Chrome. Set `CHROME_BIN` for a different Chromium executable. The page renders from `src/outline.cjs` without client-side scripts, external data or live connections. Verification checks the approved name list, group membership, the evidence snapshot and old bookmarks. GitHub Pages publishes the checked `dist/index.html` and compares the public response with that file.

[ArchiMate 4 specification](https://publications.opengroup.org/c260)
