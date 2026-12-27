# Memory + Software Factory

One read-only ArchiMate 4 board shows the four categories from the original sketch. **Save SVG** downloads the complete diagram. Desktop, tablet and phone layouts use the same labels. Older bookmarks open this board as well.

| Row | ArchiMate 4 concept |
| --- | --- |
| Areas | Grouping |
| Principles | Principle |
| Resources | Resource |
| Projects | Work Package |

**Memory** contains the **Canon** grouping. Inside it, the two rectangles with a line across the top are Data Objects named **Approved knowledge** and **Protected rules**. The board shows their names only.

The colors distinguish categories. Position carries no dependency or scheduling meaning. The 14 project labels and seven game titles in `src/portfolio.json` are the approved public names. A pair of alternate names belongs to a single title. Listing a project carries no claim about current activity or approval.

## Build

Run `node build.cjs` and `node verify.cjs` with Node.js 22 and Chrome. Set `CHROME_BIN` for a different Chromium executable. The page renders from `src/outline.cjs` without client-side scripts, external data or live connections. Verification checks the approved name list, the three responsive layouts and old bookmarks. GitHub Pages publishes the checked `dist/index.html` and compares the public response with that file.

[ArchiMate 4 specification](https://publications.opengroup.org/c260)
