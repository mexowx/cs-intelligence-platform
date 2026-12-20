# Release 3.1.1 · 21 December 2026

- Fixed the WebKit startup exception by normalizing reporting dates and replay days before UTC arithmetic. Formula inputs, defaults and data files are preserved.
- Kept storage optional, guarded incomplete tracker snapshots and removed client reliance on negative Array.at indices and CSS relational selectors.
- Corrected low-contrast mobile menus and narrow initiative controls. Added WebKit, Chromium and Firefox regression coverage. See MOBILE_FIX.md.

# Release 3.1 · 19 December 2026

- Added one initiative selector and three linked impact measures to the Executive Overview. The simulated results, forecast and decision respect the selected scope. Local imports remain separate.
- Linked each of the 15 investigation entries to its proposed process step, owner, control, proposed AI assistance and scorecard target in the UI and exports.
- Added a four-minute executive narrative with current evidence and approval checkpoints. Clarified survey and financial limits in the scorecard.
- Linked AI readiness and the authorized data methodology from the overview to the existing About page. Retained the V3 model, default assumptions, case records and existing navigation.

# Release 3.0 · 13 December 2026

- Executive priorities now show an initiative ID, simulated direction and management recommendation. Headline evidence drawers link to project stages. The guided demo follows the same seven steps used by the decision workbook.
- All three programs share the original V2 case file. Supplementary evidence has a separate ledger. The zero-wait exception test, comparative rates, validation notes, reviewer assignments and 5 Whys support investigation.
- Added process comparisons, controls, charter, RACI, UAT and sign-off gates. The innovation page and project tab share the same charter.
- Replaced the manual percentage simulator and standalone ROI assumptions with record-based replays and initiative-level economics. The decision page includes local and Korean management briefs plus an evidence workbook.
- Added test coverage for the three simulations, non-adoption, comparison shifts, thin samples, financial assumptions and the full walkthrough. See TEST_RESULTS.md.
- V2 documents and screenshots are archived under v2. Their financial model, guide and verification logs describe that version only.

# Release 2.0 · 13 December 2026

## Executive and analyst experience

The original Next.js application and standalone build were retained. The former four-card dashboard, introductory banner and lower-page decisions were reorganized into five compact KPI tiles, three ranked decisions, Pareto bars, trend points and signal details. Compare the original and revised screenshots under screenshots/. The supplied HTML and the ZIP's HTML matched byte for byte before editing.

The new UI replaces the flat request-cohort analytics and standalone text-first VOC landing screen. KPI drill-down, severity, targets, center comparisons, guided walkthrough and individual multilingual analysis now use the selected analytic cohort. Topics, model signals, stage history, warranty evidence and first-contact outcomes remain separate. The case comparison makes the descriptive limits of a parts-delay hypothesis visible.

## Architecture and execution

- Reused the case and partner seed, Next.js shell, offline bundler, Lucide icons, sample multilingual annotations, signed session, same-origin enforcement, quota and structured AI checks. Preserved the isolated model experiment with an earlier-outcome training cutoff.
- Replaced the original flat generator, import validator, scorecards and report logic with relational fixtures, mapped XLSX and CSV inputs, point-in-time metrics and bilingual reports. The service clock uses local Philippine time. Single-sheet legacy files need mapping and additional histories for full coverage.
- Replaced the original action list with three pilot records, outcome comparisons and local decisions. Added a case disposition register, systems lifecycle, HQ tracker and validation gates. No automatic escalation or external transmission.
- Replaced prior documentation and outdated regression fixtures. Added dashboard snapshots, reproducible calculation tests, browser and server run logs, evidence CSV, workbook, delivery guide and portfolio brief.

## Acceptance review

At 1440 × 900 the last priority ends around y=693. At 1280 × 800 it ends around y=635. A manager can open its evidence in one click, compare cohorts, inspect cases, review a hypothesis, assign a role, simulate a rate change and export an English or Korean decision brief. The narrower mobile layout stacks sections. Detailed tables scroll horizontally within their panels.

Default synthetic example for leadership review: 63 of 154 mobile repair closures breached 72 hours. Of those, 55 involved a long parts wait. Allocation timing, stock constraints, product mix and handover quality all require investigation. A 30-day controlled review is proposed. This does not establish the actual priorities of Samsung Philippines.

## Verification boundaries

See tests/unit.txt, tests/browser.txt, tests/server.txt, tests/types.txt and tests/build.txt. Chromium testing exercised all 13 pages and checked widths, KPI evidence, a cohort comparison, field changes, guided navigation, Excel import/export, validation errors, decision saving, IT updates, seven report types, print styles and ROI sensitivity. The hosted test ran on a local production server. No Safari, real API, cloud deploy, confidential data, provider accuracy, production load or independent security certification was tested. The AI provider was mocked. Local storage can be disabled by browser policy. Export a copy of important results. Changes to manual free-text fields retain the input language when templates switch languages.
