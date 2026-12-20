# Verification · release 3.1.1

| Check | Result | Evidence |
|---|---|---|
| Node tests | 37 passed, 0 failed | tests/unit.txt |
| Standalone Chromium | 1440×900, 1366×768, 1280×800 and 390×844 passed | tests/browser.txt |
| Local Next.js production | 1440×900 passed | tests/server.txt |
| Optimized build and TypeScript layer | Both completed | tests/build.txt and tests/types.txt |
| Data preservation | SHA-256 of V2 demo.json matched | tests/impact.test.mjs |
| Print and export | All three English and Korean decision briefs fit one A4 page each at default settings. Investigation columns checked in each workbook. | tests/print.txt and RP-01-Business-Impact.xlsx |

The browser suite navigates the 13 original modules and the Business Impact workspace. It opens all seven steps for each initiative at each tested size. At 1440 it exercises hypothesis notes, UAT and blocker edits, failed adoption, revision, reset, freight sensitivity, case links, report switching, downloads and Excel reimport. Case-list denominators and the most important comparisons are checked against independent expectations. The third priority fits above the desktop fold at all three tested desktop sizes. No page or console errors occurred in the completed runs. Offline tests observed zero HTTP requests.

The original suite uses Python Playwright and Chromium. This release adds the engine matrix below. No physical-device, accessibility, penetration or load certification is implied. The server tests do not send real data to AI services. Model thresholds and financial assumptions have not been validated on live records. No hosted deployment or actual business performance is claimed.


## Executive review checks

- The selected initiative changes the impact measures at all four viewport sizes. The mobile view shows the summary above the KPI cards. With no applicable closures the figures are suppressed.
- The 1440px runs exercise failed adoption, the updated recommendation, a reset, the AI methods link, the validation lab, the seven timed guide prompts and backward navigation. The guide budgets 240 seconds. Actual hiring-manager completion time was not measured.
- All 15 hypothesis rows resolve to a design step and a program KPI. Each of the three initiatives has a tested path from the first hypothesis to redesign and impact. Local reimport suppresses simulated results.
- All 19 data files, including regenerated tables, match V3.1 byte for byte. The statistical model uses a different last-element accessor, with the same features, labels, training and scoring.


## Engine and touch regression · 21 December 2026

See [root cause and changed files](MOBILE_FIX.md) and [before-fix reproduction](tests/reproduction.txt). Playwright 1.62.0 ran against the local production build via Next.js start. Mobile profiles use emulated touch events and viewports. All host engines ran on Linux.

| Profile | Engine and viewport | Time zone | Result |
|---|---|---|---|
| iPhone 13 | WebKit 26.5 · 390px | Manila | [Pass](tests/prod-iphone.txt) |
| iPhone SE with Chrome iOS user-agent substitution | WebKit 26.5 · 320px | Los Angeles | [Pass](tests/prod-crios.txt) |
| Pixel 7 | Chromium 158 · 412px | Seoul | [Pass](tests/prod-android.txt) |
| Desktop | WebKit 26.5 · 1440px | London | [Pass](tests/prod-desktop-webkit.txt) |
| Desktop | Chromium 158 · 1440px | New York | [Pass](tests/prod-desktop-chromium.txt) |
| Desktop | Firefox 153 · 1440px | Manila | [Pass](tests/prod-firefox.txt) |

The compatibility suite checks all 14 views, the five KPI drawers, complaint bars, all five selectable trend series and a point on each, both date fields, all nine segmentation filters, resets and the complete Guided Demo. It visits all seven stages for each initiative, opens evidence, switches language, tests a failed pilot and resets it. It checks horizontal page overflow, script exceptions and browser console errors. Touch profiles also check landscape and portrait on the overview. This is functional coverage of representative interactions, not every possible input combination.

Additional standalone coverage used [iPhone SE WebKit](tests/file-crios.txt) and [Pixel 7 Chromium](tests/file-android.txt). Offline tests reject HTTP requests. The [storage test](tests/storage.txt) injected malformed JSON, an incomplete tracker and quota errors at startup. Mobile WebKit and Chromium production checks also denied storage access. [Data checks](tests/parity.txt) compare data and selected unchanged source files to the 3.1 ZIP. [Image checks](tests/visual.txt) compare the Chromium standalone overview and impact screenshots pixel by pixel at the same resolution. Desktop results matched at 1440, 1366 and 1280. Mobile differences reflect the selector fixes.

Native Safari and Chrome on iOS, Android Chrome, Windows and macOS were not directly available. The old public deployment failed in WebKit. The corrected package was tested locally and has not been pushed to Vercel.

## Reproduce from the repository root

Use Node 24 and Python 3 with the dependencies below. Supply CHROME as an executable path when using a separate Chromium installation. Start the server in one terminal.

```sh
npm ci
npm test
npm run build:offline
npm run build
npm run typecheck
npm start
```

Use a second terminal in the same directory.

```sh
python -m pip install playwright==1.62.0 openpyxl pymupdf
python -m playwright install --with-deps chromium firefox webkit
python tests/browser.py
python tests/print_check.py
python tests/compatibility.py crios android
BASE_URL=http://127.0.0.1:3000/ python tests/browser.py
BASE_URL=http://127.0.0.1:3000/ python tests/compatibility.py
BASE_URL=http://127.0.0.1:3000/ python tests/storage.py
```

The storage test uses a fresh disposable context. Run it against a local test server. The optional AI provider uses mock tests only.
