# Business impact measurement protocol

## Cohort definitions

The same V2 data file is used without edits. Its SHA-256 digest is 6c262a768101c0b0db5fc0dbbf1501192d37348333d55a98abf786ff9010b5f7. The selected period and filters apply upstream. See DATA_AND_KPIS.md for cohort rules. Upcoming dates in this model are illustrative.

| ID | Business problem | Eligible pilot population | Primary metric |
|---|---|---|---|
| RP-01 | Mobile repair closures taking over 72h | All mobile repair closures | Share within 72h |
| QW-02 | First complaints about quality, warranty, repeat repair or vertical lines | All repair closures | Prior repeat flag per repair |
| CR-03 | First complaints with more than one contact | All closures | Cases with two or more contacts per closure |

Problem identification and evaluation deliberately have different populations. Testing only exceptions would exclude cases with no complaint and bias the estimate. Initiative IDs and case IDs link evidence and replay rows where eligible. Other cases remain available for review. The three populations overlap. Never add their benefits.

In the default window, the Parts delay category is the first complaint on 74 of 150 cases, compared with 37 in the previous 30 days. Contribution divides by all first complaints. Growth divides the count change by the previous count. A zero base has no percentage change. NPS and CSAT on these cases use known survey answers. Repeat contact counts two or more recorded interactions. Resolution cost is the sum on records with available cost and is not a saving. Mean parts wait and processing use mobile closures with a Parts stage. Processing equals stage elapsed less waiting. A long wait is at least 24 hours. The zero-wait countercheck holds every other stage fixed. It is an arithmetic bound.

## Evidence and assumptions

Original timestamps support stage observations. Inventory, approvals inside the parts queue, dispatch, ETA verification, expedited freight and outbound updates are seeded fictional additions. For each case, a deterministic hash assigns demand, availability and review conditions. Stock, approval and dispatch portions fit inside the observed waiting time. Stock and expedite assumptions depend on wait duration. They cannot independently confirm the cause of a wait. Use actual SKU reservations, shipment scans, approval queues, notification logs, retest evidence and invoices before a controlled pilot. A disposition marked verified in simulation is a user-entered rehearsal only.

## Matched-period replay

Odd-numbered synthetic centers form the pilot. Even numbers form the comparison arm. For each closure, a post-period analog retains the same case key, model, center, service and survey availability. The day of closure shifts by the window length plus 14 days for design and UAT. The default November 1–30 baseline maps to December 15–January 13. A replay record is a new synthetic analog, never an edit to the source. The stable mix and equal volumes remove several sources of variation by construction. Neither enrollment nor centers were randomized. The base comparison stays unchanged. A common repair disruption can challenge the assumption. The design cannot estimate a real treatment effect.

- Adoption and callback settings use deterministic ID thresholds. Actual counts vary with the eligible population. A zero adoption run removes every intervention. The common supply shock adds waiting to repairs in both arms.
- RP-01 applies to parts waits of 24 hours or longer. Cap the original parts queue without reducing the simulated stock floor. If revised wait falls below 24 hours, remove the expedited shipment and an existing parts complaint. Under the base scenario 23 of 71 pilot records receive an intervention.
- QW-02 applies to previous repeat repairs, line symptoms or warranty waits above four hours. Cap the decision queue and let a deterministic 72% QA rule remove a repeat flag in the simulated analog. A corresponding repeat complaint then clears.
- CR-03 applies to repeat contact, handover over six hours or absent ownership. Cap handover or resolution waiting. A covered callback can avert up to two extra contacts and a missed-update complaint. In the other programs callbacks can avert one extra contact.
- Averted follow-up or rework, or more than 12 elapsed hours removed, adds one CSAT step and two NPS points to observed answers. A new breach overrides improvement and subtracts the same steps. Respect 1–5 and 0–10 bounds. This is an explicit behavioral assumption. Response coverage is fixed. No AI prediction is implied.

## KPI and cost reconciliation

For each arm and period compute NPS and CSAT on available answers only. Complaint incidence and repeat contact are per eligible closure inside Impact. The VOC screen uses openings or first complaints as labeled. Turnaround is mean repair hours. SLA compares duration with initial time allowed, fixed at 72 hours for RP-01. Waiting is total stage wait averaged over eligible closures. Repeat repair uses repair closures. Estimated staff productivity is closures per staff hour. Base handling is 18 minutes plus eight per extra contact and six per repair. Add review time and two minutes per callback, then subtract editable minutes saved per avoided contact, with a five-minute floor. Freed staff hours are reported separately.

Each metric has a baseline, target, simulated result, signed variance, underlying sample and comparison change. Variance is post minus target, adjusted change is pilot change minus comparison change. Rate differences use percentage points. Defaults for NPS, CSAT and mobile compliance follow Settings. Other proposed goals are 5 pp less complaint incidence, 8 pp less repeat contact, 6h less repair time, 90% SLA outside RP-01, 5h less waiting, 3 pp fewer repeats, and 0.1 more closures per staff hour. Lower bounds are zero. The comparison is descriptive and no confidence interval is claimed.

Cash uses avoided extra contacts × variable vendor fee, avoided repeat repairs × materials and avoided expedited shipments × premium freight. Costs exclude internal time and each other. Annual gross = avoided window cash × 365 / window days. Year one net = gross − setup − 12 × monthly cost. ROI = net / total first-year cost. Payback in months = setup / (gross / 12 − monthly cost) only with positive operating net. No cost denominator means no ROI. Physical workload, accounting budgets and supplier terms require separate validation. The freight exclusion is a sensitivity test. At default, 11 shipments account for PHP 4,840 of PHP 5,685 avoided over 30 days.

## Decision gates

Hold for fewer than 20 cases in either arm, fewer than ten pilot CSAT answers or an unavailable comparative primary measure. Discontinue the tested configuration when uptake is zero, adjusted movement is not favorable, CSAT falls or first-year net is nonpositive. Modify when the primary target is missed, CSAT is flat or estimated productivity falls. Otherwise recommend a staged extension. The screen separately checks reviewed findings, six milestones, three UAT tests, cleared blockers and management and finance decisions. Recommendations cannot trigger operations.

Run `node scripts/pilot.mjs` to reproduce the default tables under data/pilot. Paired records use initiative + id + period. Supplemental ledger keys are initiative + id. Other tables contain the starting parameters, scenarios, unit economics, scorecards, hypothesis membership and briefing text. Recreate customized results from the in-app workbook. The V3 pilot is restricted to the preserved synthetic template. Imported files continue to use the evidence and operations tools without invented intervention outcomes.

## Reading the summary and investigation

The executive strip uses the simulated pilot baseline and replay. It shows CSAT for available survey responses. Its operations measure is RP-01 mobile compliance, QW-02 repeat repair or CR-03 waiting time. CR-03 uses repeat contact as its primary decision metric. Operational and financial results use the applicable pilot case base. Displayed deltas are calculated before rounding. Filtered samples can be too small to support a decision. No pilot rows means no projection.

Each row in checks.csv references one proposed process step and its operational control. Reviewer is responsible for checking evidence. Owner is responsible for execution. Goal and direction refer to a shared program KPI and cannot isolate the effect of one proposed change. AI suggestions are design ideas. Test them separately against a human-reviewed benchmark before any use in service operations.
