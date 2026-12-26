# Memory + Software Factory

The read-only map fits the architecture on one page. Four transit lines show the architecture. Choose **ArchiMate 4** for model notation or **Transit map** for the rail diagram. **Save SVG** exports the current drawing.

| Row | ArchiMate 4 concept |
| --- | --- |
| Areas | Grouping |
| Principles | Principle |
| Resources | Resource |
| Projects | Work Package |

The three areas share capabilities. Principles apply across the system. Each line groups its stops by type. Station order has no scheduling meaning. The Games stop is an interchange to seven titles. A pair of names separated by a slash denotes one title.

The 14 project names and seven game labels in `src/portfolio.json` reproduce the approved list. Their presence implies no current activity or access.

**Progress** summarizes the dated snapshot. A shared capability counts once in the total and in each applicable area. Rehearsals use fictional data. Live status requires separate acceptance.

## Build

Run `node build.cjs` and `node verify.cjs` with Node.js 22 and Chrome. Set `CHROME_BIN` for a different Chromium executable. The new page uses `src/outline.cjs`. The earlier model remains available for source validation. The page includes only the selected labels and aggregate evidence. No integrations run in the browser.

The Pages workflow publishes only the checked `dist/index.html` and compares the public response with that file. Keep private records, internal links and account data out of this repository. The checks compare the project and game labels against a fixed digest of the approved list.

[ArchiMate 4 specification](https://publications.opengroup.org/c260)
