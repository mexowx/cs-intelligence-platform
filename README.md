# CS Intelligence

**Strategy & Process Innovation Platform**  
Independent portfolio by Sua · Philippines · release 3.1.1

[Executive walkthrough](docs/DEMO.md) · [Portfolio brief in English and Korean](docs/CS-Intelligence-V3-Guide.pdf) · [Evidence](data/Evidence.csv) · [Dictionary and metrics](docs/DATA_AND_KPIS.md) · [Changes](docs/CHANGELOG.md) · [Test results](docs/tests/)

[Mobile compatibility fix and verification](docs/MOBILE_FIX.md) · [Full test report](docs/TEST_RESULTS.md)

![November synthetic overview](docs/screenshots/after-1440.png)

## Business Impact · four-minute review

Open **Strategic Business Impact** on Executive Overview. Switch initiatives to compare the simulated pilot with its own baseline, then select a dimension to see the scorecard or the recommendation for a management brief. The programs overlap. Never sum their forecasts.

Select **Guided demo** for the seven-step RP-01 walkthrough. Use the investigation to connect each hypothesis to a proposed control, an accountable function, a suggested AI use and a target. The [investigation ledger](data/pilot/checks.csv) and the bilingual workbook preserve these links. No external messages or approvals are issued.

**AI & methodology** distinguishes a synthetic logistic regression experiment from operational rules, prepared templates, the optional server classifier and future proposals. The pilot replays individual cases using explicit operating and survey assumptions. It attributes no financial benefit to proposed AI. No Samsung systems or internal records were used.

[Impact protocol](docs/IMPACT.md) · [Default pilot tables](data/pilot/) · [Sample workbook](docs/RP-01-Business-Impact.xlsx) · [Test summary](docs/TEST_RESULTS.md)

![Impact](docs/screenshots/impact-1440.png)

## Start

Open `cs-intelligence-demo.html` in a modern desktop browser. Everything needed for the demo is embedded. No credentials, package install or network connection is needed. The file and `dist/index.html` are generated from the same React entry point. For the hosted edition, use Node 24 and npm.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. For production run `npm run build` then `npm start`. For static hosting serve only `dist/`. Run `npm run generate:data` to rebuild the synthetic fixtures and `npm run build:offline` to regenerate both offline copies. The generator reuses the 3,600 fictional case IDs, dates, markets, center and product seeds from the supplied prototype. A deterministic PRNG creates a new event history, so prior KPI values differ.

## Deploy

Import this directory as the repository root of `cs-intelligence-platform`. Vercel configuration selects Next.js, npm ci and npm run build. Use the platform default output directory for the server build. Keep AI disabled when previewing. Enable deployment protection for controlled pilots. The existing public deployment is https://cs-intelligence-chi.vercel.app/. The correction takes effect there only after the updated code is deployed. Do not publish real datasets, secrets or screenshots of customer information.

## System boundaries

The client joins seven anonymized tables and builds reports locally. Three project records, a decision log, IT requests and HQ commitments use separate state. Demonstration work is stored locally when browser policy permits. Clearing site storage resets the demo. Case dispositions are session-only. Imported data and imported-mode plans are memory-only and reload clears them. Export needed results before leaving. The portfolio has no shared database, connectors, real case dispatch, IAM or multi-user audit trail. No client upload is sent to the AI route.

The optional server-only flow reuses the signed 30-minute owner session, strict same-origin JSON handling, durable counters, schema validation and exact quote checks. Configure the server environment from `.env.example` with strong independent secrets and the required Upstash quota service. Use HTTPS. Only after owner authentication and explicit consent can the live button send a selected synthetic message for classification. Missing credentials or quotas fail closed. Provider output is untrusted, requires human review and cannot perform an operation. Avoid any sensitive input. Live model and counter services were tested with mocks only. The standalone build has a network-blocking CSP. Its text examples are prewritten and local suggestions are rules. The offline statistical validation experiment is isolated from case prioritization.

## Verification

`npm test` runs calculation, input and server-control tests. `npm run typecheck` checks the TypeScript components and route layer. The React dashboard and data modules are JavaScript and are exercised through unit and browser tests. `npm run validate` runs these checks and both builds. CI uses Node 24. To reproduce browser checks install Python packages `playwright` and `openpyxl`, then run `python -m playwright install chromium` and `python tests/browser.py`. Set CHROME to an explicit binary if needed. Set BASE_URL to a running local Next.js origin to exercise production. Install PyMuPDF and run `python tests/print_check.py` for six A4 checks. Run from the repository root. Browser checks use isolated profiles and exercise fake records only.

## Evidence discipline

The public sources in [the register](data/Evidence.csv) informed the proposed interventions. Samsung Philippines support journeys, its published service transformation and indexed job requisition R122580 provided context. The official Workday shell lacked a readable body on direct opening. Indexed text supplied the responsibilities. One award URL was unavailable and an alternate award-category entry was reviewed. Public accounts are anecdotes, not prevalence estimates. All centers, symptoms, scores, costs, incidents, dates of decisions and outcome scenarios are fictional. No corporate targets or private APIs are assumed. No Samsung affiliation or endorsement.

Before a controlled pilot, confirm data governance, lawful use, role-based access, retention, operational definitions, partner case mix, local calendars and survey linkage. Review privacy and security independently. Agree on matched comparison groups, minimum sample size, outcome windows and Finance approval before making any benefit claim.
