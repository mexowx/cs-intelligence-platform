# CS Intelligence 3.1.1 · iPhone startup correction

## Diagnosis

On 21 December 2026, the original public deployment at https://cs-intelligence-chi.vercel.app/ displayed “We couldn’t load this view” in Playwright WebKit with an iPhone profile. The browser logged **RangeError: Invalid Date**. The server could render the initial HTML in Node. The client then recalculated the reporting period during hydration.

The shared timestamp helper appended Z to both event timestamps and calendar days. A bare reporting day became `2026-11-01Z`. Chromium and Firefox accepted it in the control runs. WebKit returned NaN. An invalid period end reached `programs()`, which attempted to create a due date with `toISOString()`. That call threw before the overview became interactive. The same parser handled simulated closure dates. The Next.js error view displayed the exception to the user. The standalone build failed during its initial render.

### Isolation

A controlled replay used the downloaded Vercel page and its published JS and CSS files. The second fixture used a local production build from the unchanged 3.1 ZIP. Both failed in WebKit. Repeating each run with only the malformed date-only inputs converted to full midnight timestamps restored the overview, all five KPI values and the first guide step. [Browser evidence](tests/reproduction.txt) includes the first invalid date and the original stack. The diagnostic wrapper was confined to the test browser.

## Changes

| File | Correction |
|---|---|
| `src/lib/engine.js` | The timestamp helper expands calendar days to UTC midnight, completes minute precision and preserves seconds. Missing timestamps stay missing. The UTC arithmetic axis preserves the original Philippine wall-clock components across time zones. The final stage and event are accessed by index. |
| `src/App.jsx` | Reuses this helper for short labels, avoids negative Array.at indexing for drawers, snapshots and imports, checks the shape of stored plans and tracker lists, and sets explicit layout classes. |
| `src/lib/model.ts` | Reads the last training date by index for older clients. Training and scoring logic are unchanged. |
| `src/styles.css` | Explicit layout selectors, mobile select styling for legibility and a narrow-phone layout for initiative names. |
| `tests/engine.test.mjs`, `tests/compatibility.py`, `tests/storage.py`, `tests/browser.py` | Strict parser regression, interactive engine matrix, storage fault checks and increased test wait budget for slower runners. |
| Package manifests, generated HTML, README and docs | Patch version, two identical offline outputs, evidence and reproduction instructions. |

The repair keeps the original error boundary. It requires no date library, redirects, cache clearing or new environment settings. The data and regenerated pilot tables match V3.1 byte for byte. [SHA-256 comparisons](tests/parity.txt)

## Deployment

Extract the ZIP. Use the contents of `cs-intelligence-platform` as the existing repository root, keeping `package.json`, `app`, `src` and `vercel.json` at the same level. For the existing Vercel project use the Next.js build, with the default framework output. The standalone HTML is a separate local demonstration. Preserve existing environment settings. No secrets are included.

After deployment, open the production URL in a fresh tab on the target phone. Confirm 296 opened, 291 resolved and 59.1% mobile compliance. Tap a KPI, change and reset the date filter, then finish Guided demo. Check the Korean brief and rotate the screen. The original public URL was tested before this correction. This archive has not been deployed by the author of the patch.

## Verification boundaries

[Detailed results](TEST_RESULTS.md) include production-mode tests on a local Next.js server, plus offline runs. The browser engines ran on Linux. WebKit with an iPhone profile covers the rendering engine and emulated touch layout. A second WebKit profile substitutes a Chrome iOS user-agent token. Neither profile runs the native browser application. Chromium with a Pixel profile simulates Android touch and viewport behavior. Desktop engine runs do not certify physical Windows or macOS devices. A final native device check after deployment is recommended.
