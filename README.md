# Capability Transit

A read-only transit map for a personal AI platform. The three lines group data gathering, memory and development around a shared catalogue. The network has 26 distinct capabilities, including eight interchanges. Four belong to all three areas. The matrix shows all 38 memberships. Open a station to see the goal, the evidence available and what would demonstrate the capability. Four journeys illustrate intended behavior.

## Updating the snapshot

Edit the public snapshot in `src/network.json` in a reviewed change. Keep the station IDs stable. Each capability has a single evidence record and a use for each participating area. The area order arrays control layout, and must agree with the uses. Add aliases if station IDs change. The diagram builder checks this before publishing. Update `snapshot` and the proof text when the evidence changes. Use only material intended for public display. Do not copy private source files, board URLs or account details into this repository.

The status key distinguishes proposed capabilities, limited rehearsals, known gaps and live acceptance. Work board totals are independent of these assessments. The dashboard reads no authenticated services.

## Build and deployment

Run `node build.cjs` with Node.js 22 or newer and open `dist/index.html`. Run `node verify.cjs` with Google Chrome installed. Set `CHROME_BIN` if needed.

Pull requests build and run the checks. Changes on main run the same checks before deployment to GitHub Pages. The publish job copies the checked page to the `gh-pages` branch, requests a Pages build and compares the public response to the tested artifact. Only `dist/index.html` is published. No project integrations or credentials are required by the site.
