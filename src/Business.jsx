import React, { useState } from "react";
import {
  IDs,
  metricKey,
  populations,
  defaults,
  stages,
  show,
  php,
  signed,
  trace,
  stage,
  wait,
  expensive,
  simulate,
  trustRows,
  ledger,
  listData,
} from "./lib/impact";
import {
  mean,
  rate,
  pct,
  groups,
  sum,
  loyalty,
  satisfaction,
  day,
  iso,
  unique,
} from "./lib/engine";
import {
  design,
  intervention,
  why,
  hypotheses,
  milestones,
  testRules,
  nextAction,
  directions,
  progress,
  taskKey,
  briefing,
} from "./lib/cases";
import { excel, csv, pii } from "./lib/io";
import {
  ArrowRight,
  ArrowLeft,
  Download,
  ChevronRight,
  Check,
  ChartNoAxesCombined,
  FileText,
  RotateCcw,
} from "lucide-react";
const pc = (n) => (Number.isFinite(n) ? show(n) + "%" : "—");
const style = (d) =>
  d === "Scale" ? "green" : d === "Discontinue" ? "red" : "amber";
const shift = (a, k) => (a.includes(k) ? a.filter((x) => x !== k) : [...a, k]);
const stepTitle = [
  "Business problem",
  "Supporting evidence",
  "Root cause investigation",
  "Process redesign",
  "Implementation plan",
  "Business impact",
  "Executive decision",
];
const labels = {
  adoption: "Adoption %",
  waitCap: "Stage wait cap · h",
  callbacks: "Update coverage %",
  externalHours: "Supply disruption · h",
  contactPHP: "PHP / extra contact",
  repairPHP: "PHP / repeat repair",
  logisticsPHP: "PHP / expedite",
  setupPHP: "One-time setup · PHP",
  monthlyPHP: "Monthly cost · PHP",
  caseMinutes: "Minutes freed / contact",
  reviewMinutes: "Review minutes / case",
};
export function businessUI({
  use,
  Panel,
  Button,
  Table,
  Tag,
  Stats,
  Select,
  Program,
}) {
  function Evidence({ m, x }) {
    const { p, list, focus, t } = use(),
      { e } = m;
    const [dim, D] = useState("region");
    const cohorts =
      m.i === 0
        ? [
            ["Wait ≥24h", e.mobile.filter(expensive)],
            ["Wait <24h", e.mobile.filter((c) => wait(c, "Parts") < 24)],
            ["Late mobile repairs", e.late],
            ["On time", e.mobile.filter((c) => c.age <= 72)],
          ]
        : [
            [x.label, x.rows],
            [
              "Remaining complaints",
              x.total.filter((c) => !x.rows.includes(c)),
            ],
          ];
    const cat = groups(p.complaints, (c) => c.issue),
      regions = groups(e.pool, (c) => c[dim]);
    let count = 0;
    const cases = (n, a, sub) => () => list(n, a, sub);
    const support = (a) => [
      a.length,
      pc(rate(a, (c) => c.left < 0)),
      pc(rate(a, (c) => c.contacts > 1)),
      pc(satisfaction(a)),
      show(loyalty(a)),
      show(mean(a, (c) => wait(c, "Parts"))),
      php(mean(a, (c) => c.cost)),
    ];
    return (
      <>
        {m.i === 0 && (
          <Panel
            title="Where the delay appears"
            sub="Mobile repair closures and first complaints have different denominators. Select a measure for its records."
          >
            <Stats
              items={[
                [
                  "Mobile ≤72h",
                  pc(p.values[3]),
                  cases("Mobile repair closures", e.mobile),
                  "Gap " +
                    signed(p.values[3] == null ? null : p.values[3] - t[3]) +
                    " pp",
                ],
                [
                  "Parts complaints",
                  e.cur.length,
                  cases("Parts delay", e.cur),
                  pc(e.share) + " of " + p.complaints.length,
                ],
                [
                  "Prior window",
                  e.prior.length,
                  cases("Prior parts cases", e.prior),
                  e.prior.length
                    ? signed(e.growth) + "% change"
                    : "No growth base",
                ],
                [
                  "Parts CSAT",
                  pc(satisfaction(e.cur)),
                  cases(
                    "Valid CSAT",
                    e.cur.filter((c) => Number.isFinite(c.csat)),
                  ),
                  "n = " + e.cur.filter((c) => Number.isFinite(c.csat)).length,
                ],
                [
                  "Parts NPS",
                  show(loyalty(e.cur)),
                  cases(
                    "Valid NPS",
                    e.cur.filter((c) => Number.isFinite(c.nps)),
                  ),
                  "n = " + e.cur.filter((c) => Number.isFinite(c.nps)).length,
                ],
              ]}
            />
            <Stats
              items={[
                [
                  "Repeat contact",
                  pc(rate(e.cur, (c) => c.contacts > 1)),
                  cases(
                    "Parts cases with repeat contact",
                    e.cur.filter((c) => c.contacts > 1),
                  ),
                  "of " + e.cur.length + " parts complaints",
                ],
                [
                  "Resolution cost",
                  php(e.cost),
                  cases(
                    "Parts complaint costs",
                    e.cur.filter((c) => Number.isFinite(c.cost)),
                  ),
                  "n = " +
                    e.cur.filter((c) => Number.isFinite(c.cost)).length +
                    " · PHP total",
                ],
                [
                  "Mean parts wait",
                  show(e.wait) + " h",
                  cases("Parts stages", e.mobile),
                  "Mobile closures",
                ],
                [
                  "Mean parts work",
                  show(e.process) + " h",
                  cases("Parts stages", e.mobile),
                  "Elapsed less wait",
                ],
                [
                  "Long wait among late",
                  e.long.length + " / " + e.late.length,
                  cases("Late with ≥24h wait", e.long),
                  "Mobile closures",
                ],
              ]}
            />
          </Panel>
        )}
        <Panel
          title="Compare case cohorts"
          sub="Associations only · late uses case due time. Missing survey answers and unknown costs are excluded."
        >
          <Table
            heads={[
              "Cohort",
              "n",
              "Late",
              "2+ contacts",
              "CSAT",
              "NPS",
              "Parts wait h",
              "Mean PHP",
            ]}
            rows={cohorts.map(([k, a]) => [k, ...support(a)])}
            click={(j) => list(...cohorts[j])}
          />
        </Panel>
        <Panel
          title="Complaint Pareto"
          sub="First complaint in window · each case counted once"
        >
          <Table
            heads={["Issue", "Cases", "Share", "Cumulative"]}
            rows={cat.map(([k, a]) => [
              k,
              a.length,
              pc(pct(a.length, p.complaints.length)),
              <div
                className="pct"
                style={{
                  "--width": pc(pct((count += a.length), p.complaints.length)),
                }}
              >
                {pc(pct(count, p.complaints.length))}
              </div>,
            ])}
            click={(j) => list(...cat[j])}
          />
        </Panel>
        <Panel
          title="Variation by service network"
          sub={
            populations[x.i] +
            " · check product mix and small cell counts before benchmarking."
          }
          extra={
            <Select
              label="Network comparison"
              options={["region", "center", "model"]}
              value={dim}
              onChange={D}
            />
          }
        >
          <Table
            heads={[
              dim,
              "n",
              "Late",
              "2+ contacts",
              "CSAT",
              "NPS",
              "Parts wait h",
              "Mean PHP",
            ]}
            rows={regions.map(([k, a]) => [k, ...support(a)])}
            click={(j) => list(...regions[j])}
          />
        </Panel>
      </>
    );
  }
  function Pathway({ m, topic }) {
    const a = intervention(m, topic),
      { route } = use();
    return (
      <div className="pathway">
        <div>
          <small>Proposed control · {a.owner}</small>
          <button className="link" onClick={() => route(m.i, 3)}>
            {a.step} <ArrowRight />
          </button>
        </div>
        <div>
          <small>Proposed AI support</small>
          {a.proposedAI}
        </div>
        <div>
          <small>Pilot KPI · target</small>
          <button className="link" onClick={() => route(m.i, 5)}>
            {a.kpi}{" "}
            {a.goal == null ? "—" : a.direction + " " + show(a.goal) + a.unit}{" "}
            <ArrowRight />
          </button>
        </div>
      </div>
    );
  }
  function Investigation({ x, m, s, edit }) {
    const { list } = use(),
      h = hypotheses(m, x);
    const [err, E] = useState("");
    return (
      <>
        <Panel
          title="Test the explanations"
          sub={
            "Exception cohort · " +
            x.rows.length +
            " cases. Against counts cases without the proposed signal. Unknown means no applicable stage. AI suggestions require human review and have no attributed savings."
          }
        >
          <div className="causeLine">
            {[
              x.label,
              ["Parts wait", "Warranty review", "Transfer delay"][m.i],
              x.driver,
              "Validation required",
            ].map((v, i) => (
              <div key={v}>
                <small>
                  {
                    [
                      "Symptom",
                      "Potential bottleneck",
                      "Hypothesis",
                      "Root cause",
                    ][i]
                  }
                </small>
                <b>{v}</b>
              </div>
            ))}
          </div>
          {m.i === 0 && m.e.late.length > 0 && (
            <div className="note">
              <b>Can parts alone explain the delay?</b>
              <p>
                Even with zero parts wait, {m.residual.length} of{" "}
                {m.e.late.length} late repairs would exceed 72 hours. This
                arithmetic check holds all other stages fixed. Review
                appointment and handover delays separately.
              </p>
              <Button
                onClick={() =>
                  list(
                    "Still late without parts wait",
                    m.residual,
                    "Each case has over 72 hours outside the parts queue.",
                  )
                }
              >
                Inspect {m.residual.length} counterexamples
              </Button>
            </div>
          )}
          {h.map((r) => (
            <div className="hyp" key={r.topic}>
              <div>
                <Tag tone={r.addon ? "amber" : "blue"}>
                  {r.addon ? "Synthetic addendum" : "V2 record"}
                </Tag>
                <h3>{r.topic}</h3>
                {r.predicate}
              </div>
              <div>
                <div className="row">
                  <Button
                    onClick={() =>
                      list(r.topic + " · supports", r.yes, r.predicate)
                    }
                  >
                    For {r.yes.length}
                  </Button>
                  <Button
                    onClick={() =>
                      list(
                        r.topic + " · counterexamples",
                        r.no,
                        "Condition absent · does not disprove causality",
                      )
                    }
                  >
                    Against {r.no.length}
                  </Button>
                </div>
                <small>Unknown / N/A {r.unknown}</small>
              </div>
              <div>
                <b>Reviewer · {r.owner}</b>
                <small>{r.verify}</small>
                <details>
                  <summary>{s.findings[r.topic] || "Needs review"}</summary>
                  <textarea
                    aria-label={r.topic + " evidence"}
                    value={s.notes[r.topic] || ""}
                    placeholder="Review note and reference · no personal information"
                    onChange={(e) => {
                      const v = e.target.value;
                      edit({
                        notes: { ...s.notes, [r.topic]: v },
                        findings: { ...s.findings, [r.topic]: "Needs review" },
                      });
                    }}
                  />
                  <Select
                    label={r.topic + " validation"}
                    options={[
                      "Needs review",
                      "Inconclusive",
                      "Rejected",
                      "Verified in simulation",
                    ]}
                    value={s.findings[r.topic] || "Needs review"}
                    onChange={(v) => {
                      if (
                        v !== "Needs review" &&
                        (!(s.notes[r.topic] || "").trim() ||
                          (!r.yes.length && v === "Verified in simulation"))
                      )
                        return E(
                          "Add a review note. Verification requires supporting records.",
                        );
                      E("");
                      edit({ findings: { ...s.findings, [r.topic]: v } });
                    }}
                  />
                  {err && <small>{err}</small>}
                </details>
              </div>
              <Pathway m={m} topic={r.topic} />
            </div>
          ))}
          <small>
            Manual dispositions are rehearsal notes. No root cause has been
            established in actual operations. Revalidate notes after changing
            filters.
          </small>
        </Panel>
        <Panel
          title="Comparative checks"
          sub="Supporting evidence is not a confirmed mechanism. Compare rates before accepting a hypothesis."
        >
          <Table
            heads={[
              "Signal",
              "Exceptions",
              "Non-exceptions",
              "Validation owner",
            ]}
            rows={h.map((v) => {
              const source =
                v.topic === "Approval" || v.topic === "ETA integrity"
                  ? x.total.filter((c) => stage(c, "Parts"))
                  : x.total;
              const oth = source.filter((c) => !x.rows.includes(c));
              const compare = hypotheses(m, { ...x, rows: oth }).find(
                (r) => r.topic === v.topic,
              );
              return [
                v.topic,
                pc(pct(v.yes.length, v.yes.length + v.no.length)),
                pc(
                  pct(
                    compare.yes.length,
                    compare.yes.length + compare.no.length,
                  ),
                ),
                v.owner,
              ];
            })}
          />
        </Panel>
        <Panel
          title="5 Whys"
          sub="Investigate the chain in order. Keep alternative explanations open."
        >
          {why[x.i].map((v, j) => (
            <label key={j}>
              Why {j + 1} · {v}
              <input
                value={s["why" + j] || ""}
                onChange={(e) => edit({ ["why" + j]: e.target.value })}
                placeholder="Finding, counterexample or next check"
              />
            </label>
          ))}
        </Panel>
      </>
    );
  }
  function Redesign({ x, m }) {
    const links = hypotheses(m, x).map(({ topic }) => ({
      topic,
      ...intervention(m, topic),
    }));
    return (
      <Panel
        title="From delay to a controlled handoff"
        sub="Hypothetical current flow and proposed pilot. These are process design assumptions."
      >
        <div className="redesign head">
          <b>Step</b>
          <b>AS-IS · potential failure</b>
          <b>TO-BE · intervention</b>
          <b>Owner & control</b>
        </div>
        {design[x.i].map(([k, old, newer, owner, control], j) => (
          <div className="redesign" key={k}>
            <b>
              {j + 1}. {k}
              <small>
                {links
                  .filter((a) => a.step === k)
                  .map((a) => a.topic)
                  .join(" · ") ||
                  ["Exception control", "Process safeguard", "Follow-up"][x.i]}
              </small>
            </b>
            <div>{old}</div>
            <div>
              <ArrowRight /> {newer}
            </div>
            <div>
              <b>{owner}</b>
              <small>{control}</small>
            </div>
          </div>
        ))}
        <p>
          Require human review before a customer message, eligibility decision
          or escalation. Stop the pilot if the control fails or records
          disagree. Reconcile the affected cases before resuming.
        </p>
      </Panel>
    );
  }
  function Implementation({ x, m, s, edit }) {
    const { p, work, go } = use();
    const roles = [
      "CS Strategy",
      "Customer Care",
      "Parts Logistics",
      "Service Operations",
      "Technical Quality",
      "IT",
      "Finance",
      "Management",
    ];
    const lead = [2, 4, 1][x.i];
    const roleset = [
      ["Scope & baseline", 0, 7, [lead, 3, 6]],
      ["Design & SOP", lead, 0, [5, 3]],
      ["UAT & release", 5, 3, [lead, 4]],
      ["Run pilot", 3, lead, [1, 5]],
      ["Benefits review", 6, 7, [0, lead]],
    ];
    const checkbox = (key, items) =>
      items.map((v, j) => (
        <label key={v} className="task">
          <input
            type="checkbox"
            checked={s[key].includes(j)}
            onChange={() => edit({ [key]: shift(s[key], j) })}
          />
          {v}
        </label>
      ));
    return (
      <>
        <Panel
          title={"Project charter · " + m.id}
          sub={x.name + " · " + populations[m.i]}
        >
          <h3>{x.decision}</h3>
          <p>
            Proposed sponsor · {x.sponsor || "CS leadership"}　 /　 Operational
            lead · {x.owner}　 /　 Decision by {x.due}
          </p>
          <p>
            Success · {m.main.name} {m.main.direction === 1 ? "≥" : "≤"}{" "}
            {pc(m.main.goal)} with higher CSAT, stable or better productivity
            and positive first-year net. {x.test}
          </p>
          <div className="note">
            Pilot scope ·{" "}
            {unique(m.arms[0].map((c) => c.center)).join(", ") ||
              "No pilot centers"}{" "}
            · {m.postPeriod}. Compare with even-numbered centers. Dependency ·{" "}
            {x.dependency}. Risk · {x.risk}.
          </div>
          <div className="pair">
            <div>
              <h3>Milestones · {s.checks.length}/6</h3>
              {checkbox(
                "checks",
                milestones.map(
                  (v, j) =>
                    iso(
                      p.end + day * [0, 3, 7, 13, 14 + m.days, 18 + m.days][j],
                    ) +
                    " · " +
                    v,
                ),
              )}
            </div>
            <div>
              <h3>UAT · {s.uat.length}/3 passed</h3>
              {checkbox("uat", testRules[x.i])}
              <p>
                Require all checks and functional sign-off before any
                operational rollout.
              </p>
            </div>
          </div>
          <div className="form">
            {["blocker", "action"].map((k) => (
              <label key={k}>
                {k === "action" ? "Corrective action" : "Blocker"}
                <input
                  value={s[k]}
                  onChange={(e) => edit({ [k]: e.target.value })}
                />
              </label>
            ))}
            {["decision", "approval"].map((k) => (
              <label key={k}>
                {k === "decision" ? "Management decision" : "Finance approval"}
                <Select
                  label={k + " gate"}
                  options={
                    k === "decision"
                      ? ["Pending", "Scale", "Modify", "Hold", "Discontinue"]
                      : ["Pending", "Approved", "Rejected"]
                  }
                  value={s[k]}
                  onChange={(v) => edit({ [k]: v })}
                />
              </label>
            ))}
          </div>
          <details>
            <summary>Update charter, phase and decision log</summary>
            <Program key={m.id + x.due} x={x} />
            <Button onClick={() => go(5)}>Open action history</Button>
          </details>
        </Panel>
        <Panel
          title="Proposed RACI"
          sub="R performs · A approves · C advises · I receives updates"
        >
          <Table
            heads={["Workstream", ...roles]}
            rows={roleset.map(([k, r, a, c]) => [
              k,
              ...roles.map((_, j) =>
                j === r ? "R" : j === a ? "A" : c.includes(j) ? "C" : "I",
              ),
            ])}
          />
        </Panel>
      </>
    );
  }

  function Impact({ m, x, s, edit }) {
    const { list } = use(),
      [group, G] = useState("Pilot");
    const [a, b, c, d] = m.arms,
      n = a.length;
    const update = (patch) => edit({ params: { ...m.a, ...patch } });
    const rows = m.metrics.map((r, k) => [
      <>
        <b>{r.name}</b>
        <small>
          {r.source} · {r.unit}
        </small>
      </>,
      show(r.base),
      show(r.goal),
      <b>{show(r.post)}</b>,
      <span className={r.variance * r.direction >= 0 ? "green" : "amber"}>
        {signed(r.variance)}
      </span>,
      show(r.control) + " → " + show(r.controlPost),
      signed(r.adjusted),
      r.n + " / " + r.cn,
      <Tag tone={r.n < 10 || r.cn < 10 ? "amber" : "blue"}>
        {r.n < 10 || r.cn < 10 ? "Thin base" : "Simulated"}
      </Tag>,
    ]);
    const drill = (j) =>
      list(
        m.metrics[j].name + " · " + group,
        trustRows(m, j, group === "Pilot" ? 0 : 2),
        "Source cases · compare their simulated replay under the case timeline.",
      );
    const financial = [
      ...m.expenses.map((e) => [
        e.name + " · " + e.base + " → " + e.post,
        php(e.base * e.price),
        "≤ baseline",
        php(e.post * e.price),
        php(-e.cash),
        "Event ledger",
      ]),
      [
        "Capacity · hours",
        "0",
        "≥ 0",
        show(m.capacity),
        signed(m.capacity),
        "Staff minutes",
      ],
      [
        "Setup",
        "₱0",
        php(m.a.setupPHP),
        php(m.a.setupPHP),
        "₱0",
        "Budget assumption",
      ],
      [
        "Annual recurring",
        "₱0",
        php(m.recurring),
        php(m.recurring),
        "₱0",
        "Budget assumption",
      ],
      [
        "Projected year 1 net",
        "₱0",
        "> ₱0",
        php(m.net),
        php(m.net),
        "Cash model",
      ],
      ["Year 1 ROI", "—", "> 0%", pc(m.roi), signed(m.roi), "Cash model"],
      [
        "Payback · months",
        "—",
        "≤ 12",
        show(m.payback),
        signed(m.payback == null ? null : m.payback - 12),
        "Cash model",
      ],
    ];
    const mix = (g) => [
      g.length,
      unique(g.map((r) => r.center)).length,
      pc(rate(g, (r) => r.division === "Mobile")),
      pc(rate(g, (r) => Number.isFinite(r.csat))),
      pc(rate(g, (r) => Number.isFinite(r.nps))),
      show(mean(g, (r) => r.hours)),
    ];
    return (
      <>
        <div className="impactSummary">
          {[1, metricKey[m.i]].map((k) => {
            const r = m.metrics[k];
            return (
              <button
                key={k}
                onClick={() =>
                  list(r.name, trustRows(m, k), "Pilot source records")
                }
              >
                <small>{r.name} · simulated pilot</small>
                <strong>
                  {pc(r.base)} → {pc(r.post)}
                </strong>
                <span>
                  {signed(r.change)} pp · target {pc(r.goal)}
                </span>
              </button>
            );
          })}
          <button
            onClick={() =>
              document
                .getElementById("cash")
                .scrollIntoView({ behavior: "smooth" })
            }
          >
            <small>First-year net · projected</small>
            <strong>{n ? php(m.net) : "—"}</strong>
            <span>{n ? pc(m.roi) : "—"} ROI · PHP</span>
          </button>
        </div>
        <Panel
          title="Pilot scorecard"
          sub={
            "Baseline " +
            m.basePeriod +
            " · simulated " +
            m.postPeriod +
            " · " +
            m.days +
            " days each"
          }
          extra={
            <Select
              label="Inspect cohort"
              value={group}
              onChange={G}
              options={["Pilot", "Comparison"]}
            />
          }
        >
          <div className="boundary">
            <b>Simulation only.</b> The same cases and survey respondents are
            replayed. CSAT changes follow assumed response rules. Projected net
            requires verified unit costs and volumes.
            {n > 0 && m.expenses[2].cash > 0 && (
              <>
                {" "}
                Without freight savings, year 1 net is{" "}
                <b>{php(m.withoutFreight)}</b>.
              </>
            )}
          </div>
          <small>
            n = pilot / comparison in each window. Gap = post − goal. Adjusted =
            pilot change − comparison change. Percentage changes use points.
          </small>
          {["Customer satisfaction", "Operational efficiency"].map((v, i) => (
            <React.Fragment key={v}>
              <h3>{v}</h3>
              <Table
                heads={[
                  "Metric / source",
                  "Base",
                  "Goal",
                  "Post",
                  "Gap",
                  "Comparison",
                  "Adjusted",
                  "n",
                  "Evidence",
                ]}
                rows={i ? rows.slice(4) : rows.slice(0, 4)}
                click={(j) => drill(j + (i ? 4 : 0))}
              />
            </React.Fragment>
          ))}
        </Panel>
        <Panel
          title="Intervention assumptions"
          sub={
            "Edit the operating rules to replay eligible records. " +
            m.coverage.length +
            " of " +
            n +
            " pilot closures received the intervention."
          }
          extra={
            <Button onClick={() => edit({ params: {} })}>
              <RotateCcw /> Reset
            </Button>
          }
        >
          <div className="row">
            <Button onClick={() => update({ adoption: 0 })}>
              Test failed adoption
            </Button>
            <Button onClick={() => update({ externalHours: 18 })}>
              Test supply disruption
            </Button>
            <Button
              onClick={() =>
                update({
                  adoption: 100,
                  waitCap: [8, 2, 3][m.i],
                  callbacks: 100,
                  reviewMinutes: 1,
                  externalHours: 0,
                })
              }
            >
              Revise intervention
            </Button>
          </div>
          <div className="form">
            {Object.keys(labels).map((k) => (
              <label key={k}>
                {labels[k]}
                <input
                  type="number"
                  min="0"
                  aria-label={labels[k]}
                  value={m.a[k]}
                  onChange={(e) =>
                    update({
                      [k]: Math.floor(
                        Math.min(
                          k === "adoption" || k === "callbacks"
                            ? 100
                            : k === "caseMinutes"
                              ? 8
                              : k.includes("PHP")
                                ? 1e7
                                : 240,
                          Math.max(0, +e.target.value || 0),
                        ),
                      ),
                    })
                  }
                />
              </label>
            ))}
          </div>
          <details>
            <summary>How outcomes change</summary>
            <p>
              {
                [
                  "Apply the cap only to parts waits ≥24h. The simulated stock delay is a floor. Drop expedited freight if the revised wait is under 24h.",
                  "Review repeat repairs, long warranty queues and line symptoms. Cap approval waits. A seeded 72% retest pass rule can avert a repeat in the replay.",
                  "Route repeat contacts, slow handovers and unowned cases to one owner. Cap the handover wait and avert up to two contacts after an update.",
                ][m.i]
              }{" "}
              Supply delays affect repairs in both arms. Callback coverage is a
              separate assumption. RP-01 and QW-02 can avert one follow-up per
              covered case. A removed repeat fault, fewer contacts or more than
              12 hours saved improves a valid survey by one CSAT step and two
              NPS points. New breaches move scores down. Survey scores stay
              within their scales. These assumptions require prospective testing
              against new responses. Stock and dispatch records are synthetic
              and partly derived from wait time, so they cannot independently
              confirm a cause. Proposed AI features contribute no separate
              savings.
            </p>
          </details>
        </Panel>
        <div id="cash" />
        <Panel
          title="Financial impact · PHP"
          sub={
            "Pilot n = " +
            n +
            " · event costs and hours per " +
            m.days +
            " days. Annual projections use 365 / " +
            m.days +
            ". All modeled, pending Finance validation."
          }
        >
          {!!n ? (
            <>
              <Table
                heads={[
                  "Measure",
                  "Before",
                  "Target",
                  "Modeled",
                  "Gap",
                  "Source",
                ]}
                rows={financial}
              />
              <p>
                Cash avoided {php(m.cash)} per window × {show(m.annual, 2)} ={" "}
                {php(m.gross)} per year. Less {php(m.cost)} in setup and
                recurring cost. Capacity is excluded from savings. The scenarios
                overlap and cannot be summed.
              </p>
              {m.i === 0 && (
                <div className="note">
                  <b>
                    Finance check · {php(m.withoutFreight)} without freight
                    savings
                  </b>
                  <p>
                    {pc(pct(m.expenses[2].cash, m.cash))} of modeled cash
                    savings depend on avoided expedited shipments. Reconcile
                    carrier invoices and confirm which fees are variable before
                    requesting funding.
                  </p>
                  <Button onClick={() => update({ logisticsPHP: 0 })}>
                    Exclude freight savings
                  </Button>
                </div>
              )}
            </>
          ) : (
            <p>No pilot population to cost.</p>
          )}
          <small>
            Unit costs cover separate outsourced contact fees, repair materials
            and express freight. Internal handling time has no cash value here.
            Baseline resolution cost is context only.
          </small>
        </Panel>
        <Panel
          title="Validation and alternative explanations"
          sub="Select an arm for the paired case ledger. The same source mix and survey availability are held fixed across time."
        >
          <Table
            heads={[
              "Group",
              "n",
              "Centers",
              "Mobile",
              "CSAT coverage",
              "NPS coverage",
              "Mean h",
            ]}
            rows={m.arms.map((g, j) => [
              [
                "Pilot · before",
                "Pilot · after",
                "Comparison · before",
                "Comparison · after",
              ][j],
              ...mix(g),
            ])}
            click={(j) => list("Paired records", trustRows(m, 3, j))}
          />
          <p>
            Center assignments are not randomized. Different models, workloads
            or survey response patterns may explain apparent gains. Compare
            like-for-like volumes and service tiers. Test a common supply delay
            above. No confidence or causal inference is implied.
          </p>
          <div className="note">
            <b>
              {m.decision} · {m.reason}
            </b>
            <p>
              {b.filter((r) => r.applied === 0 && r.hours > r.limit).length}{" "}
              late closures did not receive the intervention.{" "}
              {b.filter((r) => r.applied && r.hours > r.limit).length} still
              missed the window after intervention.{" "}
              {m.required != null && m.required > 0 && (
                <b>
                  {m.required} more on-time closures needed to meet the
                  goal.{" "}
                </b>
              )}{" "}
              {nextAction[m.i]}
            </p>
            <Button
              onClick={() =>
                list(
                  "Remaining late cases",
                  m.e.pool.filter((c) =>
                    b.some((r) => r.id === c.id && r.hours > r.limit),
                  ),
                )
              }
            >
              Inspect residual misses
            </Button>
          </div>
          <div className="row">
            <Button
              onClick={() =>
                list(
                  "Reached cases",
                  m.e.pool.filter((c) => m.coverage.some((r) => r.id === c.id)),
                )
              }
            >
              Inspect reached cases
            </Button>
            <Button
              onClick={() => csv(m.id + "-paired", listData(m))}
              disabled={!m.pre.length}
            >
              Export paired records
            </Button>
          </div>
        </Panel>
      </>
    );
  }
  function Decision({ m, x, s }) {
    const { N, work } = use(),
      [lang, L] = useState("en");
    const r = (k) => briefing(m, x, s, k);
    const ready =
      s.uat.length === 3 &&
      s.checks.length === 6 &&
      s.approval === "Approved" &&
      s.decision === "Scale" &&
      !s.blocker &&
      m.decision === "Scale" &&
      Object.values(s.findings).includes("Verified in simulation");
    const exportAll = () =>
      excel(m.id + "-brief", {
        English: r("en"),
        Korean: r("ko"),
        Measures: m.metrics.map(({ filter, ...v }) => ({
          ...v,
          initiative: m.id,
        })),
        Assumptions: [{ initiative: m.id, ...m.a }],
        Cash: m.expenses,
        Economics: [
          {
            initiative: m.id,
            basePeriod: m.basePeriod,
            postPeriod: m.postPeriod,
            pilotN: m.arms[0].length,
            comparisonN: m.arms[2].length,
            grossAnnual: m.gross,
            netFirstYear: m.net,
            yearOneCost: m.cost,
            roiPercent: m.roi,
            paybackMonths: m.payback,
            capacityHours: m.capacity,
            netWithoutFreight: m.withoutFreight,
            recommendation: m.decision,
          },
        ],
        Charter: [
          {
            id: m.id,
            owner: x.owner,
            decisionBy: x.due,
            phase: x.phase || "Identified",
            sponsor: x.sponsor || "CS leadership",
            action: x.action,
            risk: x.risk,
            dependency: x.dependency,
            blocker: s.blocker,
            correctiveAction: s.action,
            management: s.decision,
            finance: s.approval,
          },
        ],
        Milestones: milestones.map((task, j) => ({
          task,
          complete: s.checks.includes(j),
        })),
        UAT: testRules[x.i].map((task, j) => ({
          task,
          passed: s.uat.includes(j),
        })),
        Whys: why[x.i].map((question, j) => ({
          question,
          note: s["why" + j] || "",
        })),
        Records: listData(m),
        Addendum: ledger(m),
        Investigation: hypotheses(m, x).map((v) => ({
          topic: v.topic,
          ...intervention(m, v.topic),
          for: v.yes.length,
          against: v.no.length,
          reviewer: v.owner,
          check: v.verify,
          status: s.findings[v.topic] || "Needs review",
          note: s.notes[v.topic] || "",
          supporting: v.yes.map((c) => c.id).join(" "),
          againstIDs: v.no.map((c) => c.id).join(" "),
        })),
        Actions: work.log.filter((v) => v.program === x.label),
      }).catch((e) => N(e.message));
    return (
      <>
        <div className="note">
          <b>
            {m.decision} · {m.reason}
          </b>
          <p>
            {nextAction[m.i]}{" "}
            {ready
              ? "Simulation gates complete. Obtain independent approval."
              : "Release blocked pending favorable results, investigation, UAT, all milestones, no blockers and approvals."}
          </p>
        </div>
        <small>
          English and Korean use fixed templates with shared calculations. A
          bilingual reviewer checks the brief and any original-language notes.
        </small>
        <div className="row">
          <Button cls={lang === "en" ? "primary" : ""} onClick={() => L("en")}>
            English
          </Button>
          <Button cls={lang === "ko" ? "primary" : ""} onClick={() => L("ko")}>
            한국어
          </Button>
          <Button onClick={exportAll}>
            <Download /> Bilingual workbook
          </Button>
          <Button onClick={() => window.print()}>Print / PDF</Button>
        </div>
        <div className="panel report" lang={lang}>
          <h2>
            {lang === "ko"
              ? "전략 개선 과제 검토 보고"
              : "Initiative decision brief"}
          </h2>
          {r(lang).map(({ section, text }) => (
            <div key={section}>
              <b>{section}</b>
              <span>{text}</span>
            </div>
          ))}
          <small>
            CS Intelligence · Independent portfolio · Synthetic model
          </small>
        </div>
      </>
    );
  }
  return function Business() {
    const { m, x, s, edit, step, route, list, focus, pr, demo, t, p, go } =
      use();
    if (!demo)
      return (
        <Panel title="Local evidence only">
          <p>
            The pilot model and supplemental records are calibrated to the
            fictional V2 template. No synthetic outcomes are attached to local
            imports. Review imported cases in the action center.
          </p>
          <Button onClick={() => go(5)}>Action center</Button>
        </Panel>
      );
    const lead = m.main,
      body = [
        null,
        Evidence,
        Investigation,
        Redesign,
        Implementation,
        Impact,
        Decision,
      ][step];
    return (
      <>
        <div className="initiative">
          <div>
            <strong>{m.id}</strong>
            <Select
              label="Strategic initiative"
              value={x.name}
              options={pr.map((z) => z.name)}
              onChange={(v) =>
                route(
                  pr.findIndex((z) => z.name === v),
                  step,
                )
              }
            />
          </div>
          <Tag tone={style(m.decision)}>Simulation · {m.decision}</Tag>
        </div>
        <div className="steps">
          {stages.map((v, j) => (
            <button
              key={v}
              className={step === j ? "selected" : ""}
              onClick={() => route(x.i, j)}
            >
              <span>{j + 1}</span>
              {v}
            </button>
          ))}
        </div>
        {step === 0 ? (
          <>
            <Panel
              title={x.label}
              sub={m.id + " · " + m.basePeriod + " · " + x.name}
              extra={
                <Button onClick={() => focus(x)}>
                  View {x.rows.length} cases <ChevronRight />
                </Button>
              }
            >
              <div className="story">
                <div>
                  <small>Exception rate</small>
                  <strong>{pc(x.value)}</strong>
                  {x.rows.length} of {x.total.length} cases
                </div>
                <div>
                  <small>What changed</small>
                  <h3>
                    {m.i === 0
                      ? "Mobile compliance " +
                        pc(p.values[3]) +
                        " vs " +
                        pc(t[3]) +
                        " target"
                      : "Prior exception rate " + pc(x.before)}
                  </h3>
                  {m.i === 0
                    ? m.e.long.length +
                      " late cases waited at least 24h for parts."
                    : m.i === 1
                      ? x.rows.filter((c) => c.symptom === "Vertical line")
                          .length + " cases report a vertical line."
                      : x.rows.filter(
                          (c) =>
                            unique(c.events.map((v) => v.channel)).length > 1,
                        ).length + " cases crossed channels."}
                </div>
                <div>
                  <small>Decision by {x.due}</small>
                  <h3>{x.decision}</h3>
                  {x.owner} · {x.phase || "Identified"}
                </div>
              </div>
              <p>
                {x.driver} {x.test}
              </p>
            </Panel>
            <Panel
              title="What the pilot would test"
              sub={
                populations[m.i] +
                " · simulation only · separate from the full dashboard population"
              }
              extra={
                <Button onClick={() => route(x.i, 5)}>
                  View impact <ArrowRight />
                </Button>
              }
            >
              <Stats
                items={[
                  [lead.name, pc(lead.base) + " → " + pc(lead.post)],
                  ["CSAT change", signed(m.metrics[1].change) + " pp"],
                  ["Projected year 1 net", m.arms[0].length ? php(m.net) : "—"],
                  ["Recommendation", m.decision],
                ]}
              />
              <p>
                {m.reason}. {nextAction[m.i]}
              </p>
            </Panel>
          </>
        ) : (
          React.createElement(body, { x, m, s, edit })
        )}
        <div className="row endSteps">
          {step > 0 && (
            <Button onClick={() => route(x.i, step - 1)}>
              <ArrowLeft /> {stages[step - 1]}
            </Button>
          )}
          <Button
            cls="primary"
            onClick={() => (step === 6 ? go(0) : route(x.i, step + 1))}
          >
            {step === 6 ? "Executive overview" : stepTitle[step + 1]}{" "}
            <ArrowRight />
          </Button>
        </div>
      </>
    );
  };
}
export function Replay({ m, c }) {
  const r = m.pre.find((v) => v.id === c.id),
    z = m.after.find((v) => v.id === c.id);
  if (!r && !m.e.pool.some((item) => item.id === c.id)) {
    const info = trace(c);
    return (
      <details>
        <summary>{m.id} · outside the replay population</summary>
        <p>
          Supplemental scenario only · {info.updates} assumed updates.{" "}
          {info.ordered &&
            "Order " +
              info.ordered +
              " · approved " +
              info.approved +
              " · dispatched " +
              info.dispatched}
        </p>
      </details>
    );
  }
  const l = trace(c);
  return (
    <details>
      <summary>
        {m.id} · {r.arm} · synthetic replay & timeline
      </summary>
      <p>
        Original closure {c.resolved} → simulated closure day {z.closedDay}.
        Intervention {z.applied ? "applied" : "not applied"}. Elapsed{" "}
        {show(r.hours)} → {show(z.hours)} h. Extra contacts {r.extra} →{" "}
        {z.extra}. Expedites {r.expedite} → {z.expedite}. CSAT {r.csat ?? "—"} →{" "}
        {z.csat ?? "—"}.
      </p>
      <b>Supplemental synthetic events · not in V2</b>
      {l.ordered && (
        <p>
          Demand {l.demand} · available {l.available} · ETA verified{" "}
          {l.verifiedETA ? "yes" : "no"}
          <br />
          Order {l.ordered} → approval {l.approved} → dispatch {l.dispatched}.{" "}
          {l.stockHours} h stock wait + {l.approvalHours} h approval +{" "}
          {l.dispatchQueue} h release queue.
        </p>
      )}
      <p>
        {l.updates} assumed outbound updates. Original events below are
        unchanged.
      </p>
    </details>
  );
}
