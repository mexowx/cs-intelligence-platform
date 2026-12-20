# Data dictionary and measurement agreement

These are portfolio definitions for synthetic data. Use the same export cutoff, population and ID namespace across all sheets. Import an XLSX with the sheet names below, or individual UTF-8 CSVs in any order. Uploading a table again replaces its staged version. Headers may be mapped. Choose aliases for category values before validation. Each file must be at most 8 MB. Each sheet is limited to 30,000 data records and 80 columns. Use plain values only. Date keys are local Philippine wall-clock values with no zone suffix. Accepted forms include YYYY-MM-DD, YYYY-MM-DDTHH:mm, optional seconds, and M/D/YYYY. A date alone means midnight. The engine uses UTC arithmetic on these local clock labels to avoid browser-zone shifts.

## Entities

| Sheet | Grain and required fields | Additional fields and interpretation |
|---|---|---|
| Cases | One row per id. Require id, model, center, service, opened and due. | resolved is the completion time, blank for open. owner is a function, missing becomes Unassigned. symptom is a reported observation. repeat is a prior same-issue repair flag known at intake. fcr is a separately adjudicated first-contact outcome on closed records. Both use 0/1. escalated is first escalation time. cost is total allocated PHP, source is provenance. |
| Products | Unique model, division | category, series. Use Mobile, Visual Display, Digital Appliances or another mapped division. The names of synthetic models are fictional. |
| Partners | Unique center, region | One stable geographic assignment per fictional partner. |
| VOC | One row per vocId with id, time, channel, issue and complaint (0/1). | language, sentiment and anonymized text. An interaction may be a follow-up. Channel filters use first observed contact. A self-service feature is not automatically an intake channel. |
| Stages | Unique id + begin. Include stage, begin, finish and wait in hours. | Chronological rows by case, no overlap. Supply elapsed stage portions up to cutoff. Waiting occupies the start of each interval. Work hours are elapsed minus wait. Stages can be skipped. |
| Warranty | At most one adjudication per id, decision timestamp and result | reason is the rejection rationale. Approved and Rejected are recognized. Missing reasons count as review exceptions. A mixed outcome does not prove inconsistency. |
| Surveys | At most one row per id, after closure | nps integer 0–10, csat 1–5. Link survey to the closure date. If submission is later, upstream exports must exclude future responses. |
| Improvement plans | One editable record per program ID | Phase, owner, sponsor, dates, decision, change, milestones, dependencies, risk, modeled pilot rates, PHP assumptions, handover and role sign-off. Decision log uses UTC. |
| IT and HQ | Unique request ID in each register | Internal scenario, owner, target date, impact, process, frequency, root cause, UAT, deployment, validation or HQ blocker, decision, completion evidence. These are separate local planning records outside the seven-sheet case import. |

Use opaque IDs. No names, phone numbers, emails, IMEIs, private notes, identifiable files or customer-level identity linkage. Basic string checks cannot anonymize data. Remove sensitive content upstream. Excel formulas, duplicate keys, invalid chronology, out-of-range values and missing references to supplied tables block activation. Validation CSV lists table, row and reason. Only activate complete, approved exports. Optional missing dimensions reduce coverage. A single file cannot reconstruct absent history.

## Time and denominators

The demo covers December 2025 through November 2026. Default dates are November 1–30, 2026. The prior window is October 2–31, equal in length. Both include entire days. The snapshot is immediately before midnight after the chosen end date. Open means opened by the snapshot and not resolved by then. Earlier carryover is included. An event exactly at next midnight belongs to the next day. Durations use continuous hours, no holiday or pause adjustment. Due time is the case-level SLA. In this demo due also serves as the promised completion proxy. There is no history of ETA revisions. Current owner and product attributes are treated as fixed. Filters intersect. IT, HQ and model testing have independent scopes. Business Impact and ROI follow the selected initiative and dashboard filters.

| KPI | Denominator and numerator | November check |
|---|---|---|
| NPS | 100 × (9–10 promoters minus 0–6 detractors) / valid responses on cases resolved in period. Passives remain in denominator. | 53.7 points, n=203 |
| CSAT | 4–5 responses / all valid CSAT for closures | 82.4%, n=204 |
| FCR | Explicit first-contact successes / closed cases with known flag. Demo success requires one interaction, no complaint and no prior repeat flag. | 46.4%, n=291 |
| Mobile three-day repair | Mobile Repair closures completed within 72 elapsed hours of intake / eligible closures | 91/154 = 59.1% |
| High-risk open | Count with rule score ≥50 at cutoff, lower is better | 9 of 24 open |
| VOC | Interaction timestamps within window vs distinct cases whose first complaint falls in window | 472 events, 150 complaints |
| Complaint rate | Opened cases with any complaint by cutoff / cases opened in window | Requires complete contact coverage |
| Repeat contact and escalation | New complaint cases with ≥2 contacts or an escalation by cutoff / new complaint cases | 80/150 repeat |
| Negative sentiment | Negative events / events with a supplied sentiment | Unrated excluded |
| SLA compliance | Closures at or before due / all closures | Separate from the mobile window |
| Process and partner | Mean time by stage visit for closures, open queue by current stage. Partner rows combine closures with open stock, never double-counting a case. | Compare matched products and centers |

Case drill-downs show denominators for headline rates. The risk tile shows flagged cases. Events and stage visits are deduplicated to cases on drill-down. Empty rate bases show a dash. For absent sources counts describe observed records only. For partial windows compare with care. Colors mark adverse deviations of at least 10 NPS points, 5 percentage points or 5 excess high-risk cases as critical. Smaller adverse gaps require attention.

## Decision rules

- Rank three candidate programs by deterioration in percentage points. Put programs with no exceptions last. Missing comparisons sort as zero, then case count breaks ties. Different program cohorts may overlap.
- Repair uses late mobile repairs as a share of eligible closures. Check Parts wait ≥24h. Quality uses new complaints about display symptoms, warranty and cost or repeat repair, plus other complaints with Vertical line. Resolution uses repeat contact among new complaints. Their sum has no operational meaning.
- Emerging model and symptom flags require 5 cases, a rise of at least 3 and at least 50% volume growth. Zero baseline is shown as New. High means 10+ cases. Investigate exposure, sample size and changing mix before attributing a cause.
- Score overdue +50 or due within 24h +25, in Parts +20, logged escalation +35, 3+ contacts +20, 48h silence +15 and unassigned +25, capped at 100. Management if escalated or ≥75. No probability interpretation. New snapshots remove future stage durations, contacts, costs, survey responses and decisions. No autonomous actions.
- Validation lab uses a separate logistic regression on synthetic surveyed cases open after 24h, split 70/30 chronologically and purged of training closures after the test boundary. The comparator is a research baseline. Neither is the live risk score. Synthetic labels and survey selection preclude generalization.
- See [Impact measurement protocol](IMPACT.md) for the RP-01, QW-02 and CR-03 pilot denominators, assumptions, scorecard targets and decision gates. ROI sensitivity now changes intervention adoption while holding the applicable source cohort fixed.