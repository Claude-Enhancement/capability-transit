# Capability Transit


The read-only dashboard opens on the architecture. Three lines represent functional areas. Each station shows the available evidence for one capability. Shared stations count once in the network total and once per participating area. Area totals overlap. Rehearsals use fictional data. A live result requires separate acceptance.

Select a station for its supporting check and remaining gap. **ArchiMate 4** opens the area diagram. Links on both the map and the diagram pages lead directly to every view. Each view counts the distinct capabilities shown there. Processes and services carry a capability ID only when the model gives that element one direct capability association. The evidence applies to that capability, with no inference about the whole process, module or project.

**Progress** lists evidence by status. **M0** opens the narrower milestone snapshot and its next check. Neither the work list nor the number of completed cards determines capability status.

## What to look for

| View | Question |
| --- | --- |
| 01 · Goals | What would demonstrate trustworthy decisions, progress while away and freedom to change tools? |
| 02 · Trust | Where does a claim become an approved decision? What happens on withdrawal? |
| 03 · Overnight | Can one task wait safely while another reaches independent verification? |
| 04 · Modules | Can a replacement coordinator resume without repeating an action? |
| 05–08 · Areas | Which capabilities does each area use, and for what purpose? |
| 09–10 · Flows and matrix | What travels between capabilities? Where is a capability shared? |
| 11 · Resources | Which resources support these capabilities? |

## Architecture

The design follows the [ArchiMate 4 language](https://publications.opengroup.org/c260). Its common Role, Process, Service and Event concepts let people and interchangeable software participate in one design. Components represent possible implementations. No named technology is required. The colored lines are Groupings, each connected to its members by Aggregation. Flows show information transfers. Station order only arranges the map.

There are 26 distinct capabilities and 38 memberships. Data gathering uses 13, Memory uses 11 and Development & maintenance uses 14. Eight capabilities are shared, four across all three areas. Sharing a capability never grants another project access to its data.

The owner controls authority. A source adapter proposes a claim. Only a scoped owner decision can make it effective. The memory custodian prepares current context, the coordinator dispatches authorized work, and an independent checker checks the exact revision. Work history and permissions survive changes of coordinator. The two coordinator assignments are alternatives. Only one can dispatch a given job at a time.

## Updating the model

Edit `src/current.json` together with the reviewed snapshot. Keep the date, milestone and number of open lines in sync. If the count changes, adapt the route geometry and check the new layout before publication. Keep private board details out of the public copy.

- `src/architecture.json` holds the design elements and relationships. Element IDs are stable references.
- `src/network.json` holds areas, the capability catalogue, uses, principles, journeys and the dated evidence snapshot. Each capability has one evidence record. The line orders must match the declared uses.
- `src/model.cjs` assembles the graph. `src/views.cjs` defines the projections and diagram geometry. Every drawn connection resolves to a relationship. Select any modeled element to explore its other links.
- **Model JSON** downloads the compiled graph, evidence and views. This is the project's own JSON format. It makes no claim to be an Open Group exchange file. Edit the sources above to regenerate the dashboard.
- `src/check.cjs` checks the relationship subset used here, membership consistency, element coverage, permissions as modeled, verifier independence and alternative coordinators. These checks cover model consistency. They cannot establish runtime enforcement or full language conformance.

The proposed architecture and observed progress are separate. A rehearsal uses fictional data. A gap records a failed or unresolved check. Live status requires acceptance in the intended environment. A dashboard release cannot change that status.

Use only reviewed public data. Do not copy private source files, board URLs or account details into this repository.

## Build and deployment

Run `node build.cjs` with Node.js 22 or newer and open `dist/index.html`. Run `node verify.cjs` with Google Chrome installed. Set `CHROME_BIN` if needed.

Pull requests build and run the checks. Changes on main run the same checks before deployment to GitHub Pages. The publish job copies the checked page to the `gh-pages` branch, requests a Pages build and compares the public response to the tested artifact. Only `dist/index.html` is published. No project integrations or credentials are required by the site.
