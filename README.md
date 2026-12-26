# Memory + Software Factory

The read-only map fits the architecture on one page. Four rows show the same items in two visual styles. Switch on **ArchiMate 4 notation** to see how each row maps to the model. **Save SVG** exports the current drawing.

| Row | ArchiMate 4 concept |
| --- | --- |
| Areas | Grouping |
| Principles | Principle |
| Resources | Resource |
| Projects | Work Package |

The three areas share capabilities. Principles apply across the system. The drawing is an inventory. Positions imply no sequence, ownership or dependency. Project examples on the public page are fictional.

**Progress** summarizes the dated snapshot. A shared capability counts once in the total and in each applicable area. Rehearsals use fictional data. Live status requires separate acceptance.

## Build

Run `node build.cjs` and `node verify.cjs` with Node.js 22 and Chrome. Set `CHROME_BIN` for a different Chromium executable. The new page uses `src/outline.cjs`. The earlier model remains available for source validation. The page includes only the selected labels and aggregate evidence. No integrations run in the browser.

The Pages workflow publishes only the checked `dist/index.html` and compares the public response with that file. Keep names, private links and account data out of this repository.

[ArchiMate 4 specification](https://publications.opengroup.org/c260)
