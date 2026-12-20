"use client";
import { businessUI, Replay } from "./Business";
import { simulate, IDs, php, show, signed as movement } from "./lib/impact";
import { taskKey, progress } from "./lib/cases";
import React, {
  useState as state,
  useMemo as memo,
  useEffect as effect,
  useContext,
  createContext,
} from "react";
import {
  LayoutDashboard,
  MessagesSquare,
  ShieldAlert,
  Workflow,
  Building2,
  Layers3,
  MonitorCog,
  Files,
  Calculator,
  BrainCircuit,
  Database,
  Settings2,
  Info,
  ChevronRight,
  ChevronDown,
  ArrowRight,
  ArrowUpRight,
  ArrowLeft,
  Play,
  Menu,
  X,
  Download,
  SlidersHorizontal,
  RotateCcw,
  CalendarDays,
  Globe2,
  ChartNoAxesCombined,
  FileText,
  Star,
  Smile,
  Headphones,
  Timer,
  TrendingUp,
  TrendingDown,
  Minus,
} from "lucide-react";
import data from "../data/demo.json";
import sources from "../data/evidence.json";
import {
  join,
  initial,
  scope,
  period,
  titles,
  targets,
  day,
  hour,
  dt,
  stamp,
  iso,
  sum,
  groups,
  unique,
  pct,
  rate,
  mean,
  alerts,
  programs,
  loyalty,
  satisfaction,
  roi,
} from "./lib/engine";
import {
  csv,
  excel,
  readFile,
  fields,
  names,
  cols,
  validate,
  pii,
} from "./lib/io";
import { feedbackSamples, precomputedVOC, ruleVOC } from "./lib/feedback";
import { trainModel } from "./lib/model";
import { makeReport, reportNames, initIT, initHQ } from "./lib/brief";
const C = createContext(null),
  use = () => useContext(C);
const nav = [
  "Executive Overview",
  "VOC Intelligence",
  "Risk & Escalation",
  "Service Process Intelligence",
  "Partner Performance",
  "Innovation & Action Center",
  "IT-VOC & Systems Improvement",
  "HQ / RHQ Reporting",
  "Business Case & ROI",
  "AI Model Validation",
  "Data Management",
  "Settings & Governance",
  "About This Project",
  "Business Impact",
];
const icons = [
  LayoutDashboard,
  MessagesSquare,
  ShieldAlert,
  Workflow,
  Building2,
  Layers3,
  MonitorCog,
  Files,
  Calculator,
  BrainCircuit,
  Database,
  Settings2,
  Info,
  ChartNoAxesCombined,
];
const fmt = (v, s = "", d = 1) =>
    Number.isFinite(v)
      ? v.toLocaleString("en-US", {
          maximumFractionDigits: d,
          minimumFractionDigits: d,
        }) + s
      : "—",
  pc = (v) => fmt(v, "%"),
  num = (v) => fmt(v, "", 0),
  money = (v) => "₱" + num(v),
  signed = (v, u = "") =>
    Number.isFinite(v) ? (v > 0 ? "+" : "") + fmt(v, u) : "—",
  diff = (a, b) => (a == null || b == null ? null : a - b);
const val = (v, i) =>
    [1, 2, 3].includes(i) ? pc(v) : i === 4 ? num(v) : fmt(v),
  unit = (i) => (i === 0 ? " pts" : i === 4 ? " cases" : " pp");
const short = (s) =>
  new Date(stamp(s)).toLocaleDateString("en-GB", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
const status = (v, t, i) =>
  v == null
    ? ["neutral", "No data"]
    : (i === 4 ? t - v : v - t) >= 0
      ? ["green", "On target"]
      : (i === 4 ? v - t >= 5 : t - v >= (i === 0 ? 10 : 5))
        ? ["red", "Critical"]
        : ["amber", "Attention"];
// Keep the pilot and the baseline KPIs on their own denominators.
function StrategicSummary() {
  const { m, pr, J, route, go } = use();
  if (!m)
    return (
      <div className="localNote">
        Strategic Business Impact · Local evidence only. Simulated outcomes and
        projections are disabled for imported records.{" "}
        <button className="link" onClick={() => go(5)}>
          Review actions <ArrowRight />
        </button>
      </div>
    );
  const n = m.arms[0].length;
  const open = () => route(m.i, 5);
  return (
    <section className="strategic" aria-label="Strategic Business Impact">
      <div className="impactHead">
        <h2>Strategic Business Impact</h2>
        <select
          aria-label="Impact initiative"
          value={m.i}
          onChange={(e) => J(Number(e.target.value))}
        >
          {pr.map((v) => (
            <option key={v.i} value={v.i}>
              {IDs[v.i]} · {v.name}
            </option>
          ))}
        </select>
        <button className="verdict" onClick={() => route(m.i, 6)}>
          <b>{m.decision}</b>
          {decisionReason(m)} <ArrowRight />
        </button>
      </div>
      {n ? (
        <div className="dimensions">
          {[m.metrics[1], m.i === 2 ? m.metrics[6] : m.main].map((r, j) => (
            <button key={j} onClick={open}>
              <span>
                {j ? "Operational Efficiency" : "Customer Satisfaction"}
              </span>
              <div>
                <em>{r.unit === "%" ? pc(r.base) : fmt(r.base, " h")} →</em>
                <strong>
                  {r.unit === "%" ? pc(r.post) : fmt(r.post, " h")}
                </strong>
                {r.change != null && (
                  <b className={r.direction * r.change < 0 ? "down" : ""}>
                    {signed(r.change, r.unit === "%" ? " pp" : " h")}
                  </b>
                )}
              </div>
              <small>
                Simulated {r.name} · {r.n} {j ? "cases" : "surveys"}
              </small>
            </button>
          ))}
          <button onClick={open}>
            <span>Financial Impact</span>
            <div>
              <strong>{php(m.net)}</strong>
              <b className={m.net < 0 ? "down" : ""}>
                {m.roi != null ? pc(m.roi) + " ROI" : "ROI unavailable"}
              </b>
            </div>
            <small>Projected year 1 net · no realized savings</small>
          </button>
        </div>
      ) : (
        <div className="emptyPilot">
          No pilot cases in this selection. Widen the filters to estimate
          impact.
        </div>
      )}
    </section>
  );
}
function decisionReason(m) {
  return m.reason === "Primary target missed" && m.required > 0
    ? m.required +
        " more on-time " +
        (m.required === 1 ? "repair" : "repairs") +
        " needed"
    : m.reason;
}
function narration(m, x, p, t, s) {
  const flags = x.rows.length,
    n = m.arms[0].length;
  return [
    [
      25,
      "Define the business gap",
      m.i === 0
        ? `Across ${x.total.length} mobile repairs, ${pc(p.values[3])} met the 72h standard against a ${pc(t[3])} goal. The simulated pilot covers ${n} cases.`
        : `${x.label} account for ${flags} of ${x.total.length} complaints. Test the intervention on ${n} pilot closures, including cases without complaints.`,
    ],
    [
      30,
      "Check the denominator",
      m.i === 0
        ? `${m.e.long.length} of ${flags} late repairs waited ≥24h for parts. Compare with on-time repairs before attributing delays to stock.`
        : m.i === 1
          ? "Compare fault types and prior repairs. A common symptom warrants inspection before any warranty decision."
          : "Compare channel changes and repeat contacts. Review the handover sequence before assigning responsibility.",
    ],
    [
      40,
      "Challenge the hypothesis",
      m.i === 0
        ? `${m.residual.length} would still be late with zero parts wait. Inspect a case and ask Logistics to verify reservations. AI could flag likely shortages for review.`
        : m.i === 1
          ? "Check both sides of the recurring fault hypothesis. Technical Quality needs a same-unit retest, even if AI could group similar symptoms."
          : "Inspect evidence for and against missing ownership. A channel change alone cannot prove a failed transfer.",
    ],
    [
      30,
      "Design an operating control",
      [
        "Reserve stock, verify the dispatch scan and assign one callback owner. Escalate waits past 24h.",
        "Capture the symptom once, resolve conflicting coverage evidence and require a retest before release.",
        "Require an accepted transfer, reconcile duplicate events and escalate missed callbacks.",
      ][m.i],
    ],
    [
      35,
      "Assign accountability",
      `${x.owner} leads the pilot. Service Operations owns release. ${s.uat.length}/3 acceptance checks passed in this rehearsal. Finance must verify variable costs.`,
    ],
    [
      50,
      "Test whether the benefit holds",
      !n
        ? "Widen the filters to build a pilot cohort."
        : (m.metrics[1].n
            ? `Modeled survey responses imply ${signed(m.metrics[1].change, " pp")} CSAT. `
            : "No pilot surveys. ") +
          (m.i === 0
            ? `Year 1 projection is ${php(m.net)} with current inputs and ${php(m.withoutFreight)} excluding freight savings. Validate invoices before budgeting.`
            : "Test failed adoption and reset. Review workload and costs alongside the primary measure."),
    ],
    [
      30,
      "Request a decision",
      `${m.decision} · ${decisionReason(m)}. ${{ Modify: "Request a revised pilot before expansion.", Hold: "Collect more comparable cases.", Scale: "Request a staged extension subject to sign-off.", Discontinue: "Stop this configuration and review the failure." }[m.decision]} Switch to 한국어 for HQ.`,
    ],
  ];
}
function TourPrompt({ m, x, p, t, s, tour }) {
  const [seconds, title, text] = narration(m, x, p, t, s)[tour];
  return (
    <div aria-live="polite">
      <small>
        4 min walkthrough · {tour + 1} / 7 · {seconds}s
      </small>
      <b>{title}</b>　{text}
    </div>
  );
}
function Methodology() {
  const { go, route, project } = use();
  return (
    <>
      <Panel
        title="AI & methodology"
        sub="Current capabilities, proposed integrations and the decisions people retain."
        extra={
          <Button onClick={() => go(0)}>
            Executive overview <ArrowRight />
          </Button>
        }
      >
        <div className="methodRows">
          {[
            [
              "VOC classification",
              "Rules & curated examples",
              "Keyword tags and prepared multilingual examples help route feedback. The hosted edition also supports an optional, consent-based AI draft for one synthetic message. It is off by default and unavailable offline.",
              "Train a multilingual classifier and check precision by language, routing time and supervisor overrides.",
              1,
            ],
            [
              "Emerging issues",
              "Rules",
              "Flag model and symptom pairs with ≥5 complaints, ≥3 more and ≥1.5× the prior count. Quality reviews the underlying cases.",
              "Test semantic clustering against confirmed issues. Track lead time and false alerts.",
              1,
            ],
            [
              "Predictive risk",
              "Implemented ML · offline",
              "Logistic regression estimates low CSAT (≤3) from 24h signals in a surveyed synthetic cohort. A later holdout tests accuracy. Separate urgency rules drive the operating queue.",
              "Test calibration and recall by center before suggesting which cases agents review first.",
              9,
            ],
            [
              "Root-cause investigation",
              "Rules & human review",
              "Cohort comparisons and exceptions help reviewers test hypotheses. Simulated inventory and dispatch records cannot establish causality.",
              "Retrieve comparable cases and contradictory evidence with citations. Audit unsupported suggestions and review time.",
              13,
            ],
            [
              "Bilingual reporting",
              "Templates",
              "English and Korean templates share the same metrics. Free-text notes stay in their original language. Management owns the decision.",
              "Evaluate AI-assisted drafting with a glossary, numerical checks and bilingual sign-off. Measure corrections per brief.",
              7,
            ],
          ].map(([name, mode, now, next, page]) => (
            <div key={name}>
              <div>
                <button
                  className="link"
                  onClick={() => (page === 13 ? route(project, 2) : go(page))}
                >
                  {name} <ArrowUpRight />
                </button>
                <small>{mode}</small>
              </div>
              <div>{now}</div>
              <div>
                <b>Proposed AI</b> · {next}
              </div>
            </div>
          ))}
        </div>
      </Panel>
      <Panel
        title="Adapting to authorized Samsung data"
        sub="Proposed validation approach · independent portfolio with no Samsung system access."
      >
        <ol className="methodSteps">
          <li>
            <b>Agree on scope.</b> With local CS, security and data owners,
            define the decision, minimum fields, retention and role access. Work
            in an approved environment with redacted VOC and pseudonymous IDs.
          </li>
          <li>
            <b>Reconcile sources.</b> Join cases, contact events, repair stages,
            stock reservations, shipment scans, surveys and cost ledgers by case
            ID and timestamp. Resolve duplicates, missing links, local time and
            SLA exclusions. Reconcile denominators with official reports.
          </li>
          <li>
            <b>Verify before piloting.</b> Replace every synthetic proxy. Have
            reviewers check both supporting and contradictory records. Refit on
            earlier authorized records and test on later cases by language and
            region. Keep decisions with staff.
          </li>
          <li>
            <b>Measure incrementally.</b> Predefine targets and stop conditions.
            Randomize where feasible or match centers and compare trends. Track
            mix, volumes, response bias and external shocks. Verify savings
            against invoices with Finance and review drift before expansion.
          </li>
        </ol>
      </Panel>
    </>
  );
}
const Business = businessUI({
  use,
  Panel,
  Button,
  Table,
  Tag,
  Stats,
  Select,
  Program,
});
function Panel({ title, sub, extra, children, cls = "" }) {
  return (
    <section className={"panel " + cls}>
      <div className="sectionHead">
        <div>
          <h2>{title}</h2>
          {sub && <small>{sub}</small>}
        </div>
        {extra}
      </div>
      {children}
    </section>
  );
}
function Tag({ tone = "", children }) {
  return <span className={"tag " + tone}>{children}</span>;
}
function Button({ children, onClick, cls = "", ...rest }) {
  return (
    <button className={"btn " + cls} onClick={onClick} {...rest}>
      {children}
    </button>
  );
}
function Select({ value, onChange, options, label, all }) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      {all && <option value="">{all}</option>}
      {options.map((o) => (
        <option key={o}>{o}</option>
      ))}
    </select>
  );
}
function Table({ heads, rows, click }) {
  return (
    <div className="scroll">
      <table>
        <thead>
          <tr>
            {heads.map((x, i) => (
              <th key={i}>{x}</th>
            ))}
            {click && <th />}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr
              key={i}
              tabIndex={click ? 0 : undefined}
              onKeyDown={(e) => {
                if (click && e.key === "Enter") click(i);
              }}
              onClick={click ? () => click(i) : undefined}
            >
              {r.map((x, j) => (
                <td key={j}>{x ?? "—"}</td>
              ))}
              {click && (
                <td>
                  <ChevronRight />
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
      {!rows.length && <p>No matching records in this view.</p>}
    </div>
  );
}
function Stats({ items }) {
  return (
    <div className="stats">
      {items.map(([k, v, rows, help]) => (
        <button key={k} disabled={!rows} onClick={() => rows?.()}>
          <small>{k}</small>
          <strong>{v}</strong>
          {help && <small>{help}</small>}
        </button>
      ))}
    </div>
  );
}
function Export({ a, name = "case-evidence" }) {
  return (
    <Button
      disabled={!a.length}
      onClick={() =>
        csv(
          name,
          a.map((c) => ({
            id: c.id,
            model: c.model,
            center: c.center,
            region: c.region,
            opened: c.opened,
            due: c.due,
            resolved: c.resolved,
            issue: c.issue,
            contacts: c.contacts,
            owner: c.owner,
            status: c.stage,
            score: c.points,
            nps: c.nps,
            csat: c.csat,
            fcr: c.fcr,
            cost: c.cost,
          })),
        )
      }
    >
      <Download /> CSV
    </Button>
  );
}
const blank = () => ({
  it: initIT(),
  hq: initHQ(),
  plans: {},
  reviews: {},
  log: [],
});
export default function App() {
  const [db, setDB] = state(data),
    [f, F] = state(initial),
    [t, T] = state(targets),
    [page, P] = state(0),
    [stack, S] = state([]),
    [more, M] = state(false),
    [mobile, B] = state(false),
    [tour, G] = state(-1),
    [work, W] = state(blank),
    [project, J] = state(0),
    [step, Kstep] = state(0),
    [range, R] = state(initial),
    [notice, N] = state(""),
    [restore, L] = state(false);
  const demo = db === data,
    rows = memo(() => join(db), [db]),
    [p, b, base] = memo(() => scope(rows, f), [rows, f]),
    pr = programs(p, b).map((x) => ({ ...x, ...work.plans[x.i] })),
    signals = alerts(p, b);
  const x = pr[project],
    scopeId = JSON.stringify([f, t]),
    saved = progress(work, project),
    s =
      saved.scopeId === scopeId
        ? saved
        : { ...progress({}, project), params: saved.params };
  const models = memo(
    () =>
      demo
        ? pr.map((item) =>
            simulate(p, b, item, t, progress(work, item.i).params),
          )
        : [],
    [demo, p, b, t, work],
  );
  const m = models[project];
  function edit(change) {
    if (
      Object.values(change).some((v) => typeof v === "string" && pii(v)) ||
      Object.values(change.notes || {}).some(pii)
    )
      return N("Use role names and anonymized notes only.");
    W((w) => ({
      ...w,
      [taskKey(project)]: {
        ...s,
        ...change,
        scopeId,
        ...(change.params
          ? {
              approval: "Pending",
              decision: "Pending",
              checks: s.checks.filter((i) => i < 4),
            }
          : {}),
      },
    }));
  }
  function route(i, k) {
    J(i);
    Kstep(k);
    if (tour >= 0) G(k);
    go(13);
  }

  effect(() => {
    try {
      const v = JSON.parse(localStorage.getItem("cs-plan-v3"));
      // Ignore partial or incompatible snapshots, including stale tracker lists.
      if (
        v?.plans && typeof v.plans === "object" && !Array.isArray(v.plans) &&
        [v.it, v.hq, v.log].every(
          (list) => Array.isArray(list) && list.every((row) => row && typeof row === "object"),
        )
      ) W({ ...v, reviews: {} });
    } catch {}
    L(true);
  }, []);
  effect(() => {
    if (restore && demo)
      try {
        localStorage.setItem(
          "cs-plan-v3",
          JSON.stringify({ ...work, reviews: {} }),
        );
      } catch {}
  }, [work, restore, demo]);
  effect(() => {
    function key(e) {
      if (e.key === "Escape") {
        S((s) => s.slice(0, -1));
        B(false);
      }
    }
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, []);
  function go(i) {
    P(i);
    S([]);
    B(false);
    if (i >= 8 && i < 13) M(true);
    if (i !== 13) G(-1);
    window.scrollTo(0, 0);
  }
  const push = (d) => S((s) => [...s, d]),
    list = (title, a, sub = "", extra) => push({ title, a, sub, extra }),
    inspect = (c) => push({ title: c.id, c }),
    focus = (x) => list(x.label, x.rows, x.name, x),
    back = () => S((s) => s.slice(0, -1));
  function change(k, v) {
    let o = { ...f, [k]: v };
    if (k === "from" && v > f.to) o.to = v;
    if (k === "to" && v < f.from) o.from = v;
    if (k === "region") o.center = "";
    if (["division", "category", "series"].includes(k))
      for (let z of ["division", "category", "series", "model"].slice(
        ["division", "category", "series"].indexOf(k) + 1,
      ))
        o[z] = "";
    F(o);
  }
  function activate(d, r) {
    setDB(d);
    F(r);
    R(r);
    W({ ...blank(), hq: [], it: [] });
    go(0);
  }
  const select = (k, label) => {
    const dep =
      {
        center: ["region"],
        category: ["division"],
        series: ["division", "category"],
        model: ["division", "category", "series"],
      }[k] || [];
    return (
      <Select
        key={k}
        label={k}
        all={"All " + label}
        value={f[k]}
        onChange={(v) => change(k, v)}
        options={unique(
          rows
            .filter((r) => dep.every((key) => !f[key] || f[key] === r[key]))
            .map((r) => r[k]),
        )}
      />
    );
  };
  const tab = (i) => {
    let I = icons[i];
    return (
      <button
        key={i}
        className={page === i ? "active" : ""}
        onClick={() => go(i)}
      >
        <I />
        {nav[i]}
      </button>
    );
  };
  const View = [
    Overview,
    VOC,
    Risk,
    Process,
    Partners,
    Actions,
    IT,
    Reports,
    ROI,
    Validation,
    Data,
    Settings,
    About,
    Business,
  ][page];
  const drawer = stack[stack.length - 1];
  return (
    <C.Provider
      value={{
        p,
        b,
        base,
        rows,
        pr,
        signals,
        t,
        T,
        f,
        F,
        go,
        list,
        focus,
        inspect,
        push,
        back,
        work,
        W,
        project,
        m,
        models,
        step,
        route,
        edit,
        x,
        s,
        J,
        demo,
        activate,
        select,
        range,
        N,
      }}
    >
      <div className={"layout" + (mobile ? " show" : "") + (drawer ? " drawerOpen" : "")}>
        {mobile && <div className="shade" onClick={() => B(false)} />}
        <aside>
          <button className="brand" onClick={() => go(0)}>
            <span className="mark">
              <ChartNoAxesCombined />
            </span>
            CS Intelligence
          </button>
          <div className="subbrand">Strategy & Process Innovation Platform</div>
          <nav>
            <h4>Performance intelligence</h4>
            {icons.slice(0, 5).map((_, i) => tab(i))}
            <h4>Strategy & execution</h4>
            {tab(13)}
            {icons.slice(5, 8).map((_, i) => tab(i + 5))}
            <button className="more" onClick={() => M(!more)}>
              <Settings2 />
              Supporting tools {more ? <ChevronDown /> : <ChevronRight />}
            </button>
            {more && icons.slice(8, 13).map((_, i) => tab(i + 8))}
          </nav>
          <button className="profile" onClick={() => go(12)}>
            <span>SU</span>
            <div>
              Sua<small>Independent portfolio</small>
            </div>
            <Info />
          </button>
        </aside>
        <main>
          <header>
            <button className="hamb" onClick={() => B(true)}>
              <Menu />
            </button>
            <span className="crumb">
              <Globe2 /> Philippines <ChevronRight />{" "}
              <b>
                {page < 5
                  ? "Performance intelligence"
                  : page < 8 || page === 13
                    ? "Strategy & execution"
                    : "Supporting tools"}
              </b>
            </span>
            <span className="space" />
            <Tag tone={demo ? "blue" : "amber"}>
              {demo ? "Synthetic data" : "Local import"}
            </Tag>
            <Button
              onClick={() => {
                if (demo) {
                  F(initial);
                  T(targets);
                  G(0);
                  route(0, 0);
                } else
                  N(
                    "The guided simulation requires demo data. Restore it from Data Management.",
                  );
              }}
            >
              <Play /> Guided demo
            </Button>
          </header>
          <article>
            {tour >= 0 && (
              <div className="guide">
                <TourPrompt {...{ m, x, p, t, s, tour }} />
                <Button
                  disabled={!tour}
                  onClick={() => {
                    G(tour - 1);
                    route(project, tour - 1);
                  }}
                >
                  Back
                </Button>
                <Button
                  onClick={() => {
                    if (tour === 6) {
                      G(-1);
                      go(0);
                    } else {
                      G(tour + 1);
                      route(project, tour + 1);
                    }
                  }}
                >
                  {tour === 6 ? "Finish" : "Next"}
                </Button>
                <button aria-label="Exit guided demo" onClick={() => G(-1)}>
                  <X />
                </button>
              </div>
            )}
            <div className={page === 0 ? "title overviewTitle" : "title"}>
              <h1>{nav[page]}</h1>
              {page === 0 && (
                <button className="link methodsLink" onClick={() => go(12)}>
                  <BrainCircuit /> AI & methodology
                </button>
              )}
              {demo && [5, 7, 8, 13].includes(page) && (
                <Button
                  cls="primary"
                  onClick={() =>
                    route(
                      project,
                      (page === 13 && step !== 6) || page === 7 ? 6 : 5,
                    )
                  }
                >
                  {IDs[project]} ·{" "}
                  {(page === 13 && step !== 6) || page === 7
                    ? "Decision brief"
                    : "Business impact"}{" "}
                  <ArrowRight />
                </Button>
              )}
              {page < 5 && (
                <Button cls="primary" onClick={() => go(7)}>
                  <FileText /> Executive report
                </Button>
              )}
            </div>
            {(page < 6 || page === 7 || page === 13) && (
              <>
                <div className="filters">
                  <div className="dates">
                    <CalendarDays />
                    {["from", "to"].map((k, i) => (
                      <React.Fragment key={k}>
                        {i ? "–" : ""}
                        <input
                          aria-label={k}
                          type="date"
                          value={f[k]}
                          min={range.min || "2025-12-01"}
                          max={range.to}
                          onChange={(e) => {
                            if (e.target.value && e.target.validity.valid)
                              change(k, e.target.value);
                          }}
                        />
                      </React.Fragment>
                    ))}
                  </div>
                  {select("region", "regions")}
                  {select("division", "divisions")}
                  {select("center", "centers")}
                  <Button
                    onClick={() =>
                      push({ title: "Filter records", filters: true })
                    }
                  >
                    <SlidersHorizontal /> Filters{" "}
                    {Object.keys(f).filter(
                      (k) => !["from", "to"].includes(k) && f[k] && k !== "min",
                    ).length || ""}
                  </Button>
                  <button
                    title="Reset filters"
                    aria-label="Reset filters"
                    onClick={() => F(range)}
                  >
                    <RotateCcw />
                  </button>
                </div>
                <div className="caption">
                  <span>
                    vs. {short(iso(b.start))} – {short(iso(b.end - day))} ·{" "}
                    {num(p.opened.length)} opened · {num(p.closed.length)}{" "}
                    resolved
                  </span>
                  <span>
                    Open at {short(f.to)}, 23:59 PHT · Proposed targets
                  </span>
                </div>
                {[
                  "model",
                  "service",
                  "series",
                  "category",
                  "symptom",
                  "channel",
                ].some((k) => f[k]) && (
                  <p>
                    {[
                      "model",
                      "service",
                      "series",
                      "category",
                      "symptom",
                      "channel",
                    ].map(
                      (k) =>
                        f[k] && (
                          <Tag key={k} tone="blue">
                            {f[k]}
                          </Tag>
                        ),
                    )}
                  </p>
                )}
              </>
            )}
            {!demo && names.some((k) => !db[k]?.length) && (
              <div className="note">
                Incomplete export ·{" "}
                {names.filter((k) => !db[k]?.length).join(", ")} unavailable.
                Zeros show records received only. Do not infer performance from
                missing sources.
              </div>
            )}
            {notice && (
              <button className="guide" onClick={() => N("")}>
                {notice}
                <X />
              </button>
            )}
            <View />
            <footer>
              {demo
                ? "Synthetic demonstration · local rules by default"
                : "Local data · no upload to a server"}{" "}
              · Independent portfolio by Sua · No Samsung affiliation or system
              access
            </footer>
          </article>
        </main>
        {drawer && (
          <div
            className="overlay"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) S([]);
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              className="drawer"
              key={stack.length}
            >
              <div className="sectionHead">
                {stack.length > 1 && (
                  <button onClick={back}>
                    <ArrowLeft />
                  </button>
                )}
                <h2>{drawer.title}</h2>
                <button aria-label="Close" autoFocus onClick={() => S([])}>
                  <X />
                </button>
              </div>
              {drawer.filters ? (
                <>
                  <div className="form">
                    {[
                      "category",
                      "series",
                      "model",
                      "symptom",
                      "channel",
                      "service",
                    ].map((k) => (
                      <label key={k}>
                        {k === "channel" ? "First contact channel" : k}
                        {select(k, k + " options")}
                      </label>
                    ))}
                  </div>
                  <Button cls="primary" onClick={back}>
                    View {p.opened.length} opened cases
                  </Button>
                </>
              ) : drawer.c ? (
                <Detail c={drawer.c} />
              ) : drawer.record ? (
                <Edit item={drawer.record} type={drawer.type} />
              ) : (
                <List {...drawer} />
              )}
            </div>
          </div>
        )}
      </div>
    </C.Provider>
  );
}
const expl = [
  "Closed cases with valid NPS · promoters minus detractors as a share of responses",
  "Closed cases with valid CSAT · satisfied at 4 or 5 of 5",
  "Resolved cases with an explicit first-contact outcome",
  "Resolved mobile repairs · opened to resolution within 72 elapsed hours",
  "Open cases scoring 50+ at end of day · rules, not probability",
];
const evidence = (x) =>
  x.i === 0
    ? x.rows.filter((c) =>
        c.stages.some((s) => s.stage === "Parts" && s.wait >= 24),
      ).length + " waited ≥24h for parts"
    : x.i === 1
      ? x.rows.filter((c) => c.symptom === "Vertical line").length +
        " reported a vertical line"
      : x.rows.filter((c) => unique(c.events.map((v) => v.channel)).length > 1)
          .length + " crossed channels";
function Overview() {
  const {
    p,
    b,
    pr,
    go,
    list,
    t,
    focus,
    signals,
    base,
    f,
    route,
    models,
    demo,
    J,
  } = use();
  const groupsVOC = groups(p.complaints, (c) => c.issue).slice(0, 5);
  const [metric, K] = state(3),
    points = Array.from(
      { length: Math.min(6, (p.end - p.start) / day) },
      (_, i, a) => i,
    ),
    n = points.length;
  const buckets = memo(
    () =>
      points.map((i) =>
        period(
          f.channel
            ? base.filter(
                (c) =>
                  stamp(c.events[0]?.time) <
                  p.start +
                    Math.floor(((i + 1) * (p.end - p.start)) / n / day) * day,
              )
            : base,
          p.start + Math.floor((i * (p.end - p.start)) / n / day) * day,
          p.start + Math.floor(((i + 1) * (p.end - p.start)) / n / day) * day,
        ),
      ),
    [p, base],
  );
  const [min, max] =
    metric === 0
      ? [-100, 100]
      : metric === 4
        ? [0, Math.max(1, t[4], ...buckets.map((x) => x.values[4]))]
        : [0, 100];
  const y = (v) => 108 - (85 * (v - min)) / (max - min),
    h = (i) => 34 + (i * 332) / Math.max(n - 1, 1);
  return (
    <>
      <div className="overviewLead">
        {" "}
        <div className="metrics">
          {p.values.map((v, i) => {
            const [tone, label] = status(v, t[i], i),
              gap = diff(v, t[i]),
              delta = diff(v, b.values[i]),
              I = [Smile, Star, Headphones, Timer, ShieldAlert][i],
              A =
                delta == null || !delta
                  ? Minus
                  : delta > 0
                    ? TrendingUp
                    : TrendingDown;
            return (
              <button
                key={i}
                className="kpi"
                onClick={() => {
                  J([0, 0, 2, 0, 2][i]);
                  list(titles[i], p.sets[i], expl[i]);
                }}
              >
                <div className="kLabel">
                  <I />
                  {titles[i]}
                </div>
                <div className="big">
                  {val(v, i)}
                  <Tag tone={tone}>{label}</Tag>
                </div>
                <div className="spread">
                  Target {i === 4 ? "≤ " : ""}
                  {t[i]}
                  {[1, 2, 3].includes(i) ? "%" : ""}
                  <b className={tone}>{signed(gap, unit(i))}</b>
                </div>
                <div className="prior">
                  <A
                    className={
                      delta == null
                        ? ""
                        : (i === 4 ? -delta : delta) >= 0
                          ? "green"
                          : "red"
                    }
                  />{" "}
                  Prior {val(b.values[i], i)}
                  <ArrowUpRight />
                </div>
              </button>
            );
          })}
        </div>
        <StrategicSummary />
      </div>
      <Panel
        title="Management Focus — Top 3 Priorities"
        cls="focus"
        extra={
          <button
            className="link impactLink"
            onClick={() => (demo ? route(0, 0) : go(5))}
          >
            <ChartNoAxesCombined />
            {demo ? "Business Impact · RP-01" : "Action center"} <ArrowRight />
          </button>
        }
      >
        <div className="priority labels">
          <span>Priority / impact</span>
          <span>Evidence & possible driver</span>
          <span>Action / simulated impact</span>
          <span>Owner / decision by</span>
        </div>
        {[...pr]
          .sort(
            (a, b) =>
              Number(!!b.rows.length) - Number(!!a.rows.length) ||
              (diff(b.value, b.before) ?? 0) - (diff(a.value, a.before) ?? 0) ||
              b.rows.length - a.rows.length,
          )
          .map((x, i) => {
            const gap = diff(x.value, x.before),
              tone = !x.rows.length
                ? "neutral"
                : gap >= 10
                  ? "red"
                  : gap > 0
                    ? "amber"
                    : "blue";
            return (
              <button
                key={i}
                className="priority"
                onClick={() => {
                  J(x.i);
                  focus(x);
                }}
              >
                <div className="rank">
                  <span className={"number " + tone}>{i + 1}</span>
                  <div>
                    <b>{x.label}</b>
                    <small>
                      <strong className={tone}>
                        {x.rows.length} of {x.total.length} · {pc(x.value)}
                      </strong>{" "}
                      {gap != null ? " (" + signed(gap, " pp") + ")" : ""}
                    </small>
                  </div>
                </div>
                <div>
                  {x.rows.length ? (
                    <>
                      {evidence(x)}
                      <small>{x.driver}</small>
                    </>
                  ) : (
                    "No exceptions in this selection"
                  )}
                </div>
                <div>
                  {x.rows.length
                    ? x.action
                    : "Monitor the next reporting period."}
                  {demo &&
                    x.rows.length > 0 &&
                    models[x.i].arms[0].length > 0 && (
                      <small className="simResult">
                        {IDs[x.i]} · {["72h", "Rework", "Repeat"][x.i]}{" "}
                        {movement(models[x.i].main.change)} pp ·{" "}
                        {models[x.i].decision}
                      </small>
                    )}
                </div>
                <div>
                  <b>{x.owner}</b>
                  <small>
                    {x.rows.length
                      ? short(x.due) + " · " + (x.phase || "Identified")
                      : "Monitor"}
                  </small>
                </div>
                <ChevronRight />
              </button>
            );
          })}
      </Panel>
      <div className="two">
        <Panel
          title="Customer pain points"
          sub="First complaints by case · share of total"
          extra={
            <button className="link" onClick={() => go(1)}>
              Explore VOC <ArrowRight />
            </button>
          }
        >
          {groupsVOC.map(([name, g]) => (
            <button key={name} className="bar" onClick={() => list(name, g)}>
              <span>{name}</span>
              <i>
                <em
                  style={{ width: pc(pct(g.length, groupsVOC[0][1].length)) }}
                />
              </i>
              <b>{g.length}</b>
              <small>{pc(pct(g.length, p.complaints.length))}</small>
            </button>
          ))}
          {!groupsVOC.length && <p>No complaints recorded.</p>}
        </Panel>
        <Panel
          title="Performance trend"
          sub="Select a point to inspect records"
          extra={
            <Select
              label="Trend KPI"
              value={titles[metric]}
              options={titles}
              onChange={(v) => K(titles.indexOf(v))}
            />
          }
        >
          <svg viewBox="0 0 400 143" className="trend">
            {[0, 0.5, 1].map((q) => (
              <line
                key={q}
                x1="15"
                x2="385"
                y1={23 + 85 * q}
                y2={23 + 85 * q}
                stroke="#e3e9f2"
              />
            ))}
            <path
              d={"M15 " + y(t[metric]) + "H385"}
              stroke="#8395ae"
              strokeDasharray="4 4"
            />
            {buckets.map((x, i) => {
              let v = x.values[metric],
                prior = buckets[i - 1]?.values[metric],
                open = () =>
                  list(
                    titles[metric] +
                      " · " +
                      short(iso(x.start)) +
                      " – " +
                      short(iso(x.end - day)),
                    x.sets[metric],
                    expl[metric],
                  );
              return (
                <g
                  key={i}
                  tabIndex="0"
                  role="button"
                  onClick={open}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") open();
                  }}
                >
                  <rect
                    x={h(i) - 28}
                    width="56"
                    height="140"
                    fill="transparent"
                  />
                  {v != null && (
                    <>
                      {prior != null && (
                        <line
                          x1={h(i - 1)}
                          x2={h(i)}
                          y1={y(prior)}
                          y2={y(v)}
                          stroke="#275ee8"
                          strokeWidth="2.5"
                        />
                      )}
                      <circle
                        cx={h(i)}
                        cy={y(v)}
                        r="4"
                        fill="#275ee8"
                        stroke="white"
                        strokeWidth="1.5"
                      />
                    </>
                  )}
                  <text x={h(i)} y={v == null ? 65 : y(v) - 10}>
                    {val(v, metric)}
                  </text>
                  <text fill="#65748d" x={h(i)} y="133">
                    {short(iso(x.end - day))}
                  </text>
                </g>
              );
            })}
          </svg>
          <small>Period ending · dashed line = proposed target</small>
        </Panel>
      </div>
      <Panel
        title="Emerging risks"
        extra={
          <button className="link" onClick={() => go(2)}>
            Open risk queue <ArrowRight />
          </button>
        }
      >
        <Signals limit={3} />
      </Panel>
      <details>
        <summary>How to read this overview</summary>Programs with exceptions
        come first, sorted by rate deterioration in percentage points. A missing
        comparison sorts as zero change. Ties use case count. A case can
        contribute to more than one. Changes compare equal-length windows. pp
        means percentage points. The overview uses different date bases for
        closed cases, first complaints and open risks. Select a KPI for the
        denominator and supporting cases.
      </details>
    </>
  );
}
function List({ a, sub, extra: x, title }) {
  const { inspect, J, go, list, route, demo, project } = use(),
    [q, Q] = state(""),
    [count, K] = state(40),
    filtered = a.filter((c) =>
      [c.id, c.model, c.region, c.issue, c.owner, c.center]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase()),
    );
  return (
    <>
      <p>{sub}</p>
      {demo && (x || titles.includes(title)) && (
        <div className="row">
          {[
            [0, "Case study"],
            [2, "Root causes"],
            [4, "Project"],
            [5, "Business impact"],
          ].map(([k, v]) => (
            <Button
              key={k}
              cls={k === 5 ? "primary" : ""}
              onClick={() =>
                route(
                  x?.i ?? [0, 0, 2, 0, 2][titles.indexOf(title)] ?? project,
                  k,
                )
              }
            >
              {v}
            </Button>
          ))}
        </div>
      )}
      {x && (
        <>
          <Stats
            items={[
              [x.measure, pc(x.value)],
              ["Prior", pc(x.before)],
              ["CSAT", pc(satisfaction(x.rows))],
              ["Repeat contact", pc(rate(x.rows, (c) => c.contacts > 1))],
            ]}
          />
          <h3>Observed · {evidence(x)}</h3>
          <p>
            {x.driver} {x.test}
          </p>
          <h3>{x.decision}</h3>
          <p>
            {x.owner} · {x.due} · {x.phase || "Identified"}
          </p>
          <Button
            cls="primary"
            onClick={() => {
              J(x.i);
              go(5);
            }}
          >
            Review pilot & ownership <ArrowRight />
          </Button>
          <details>
            <summary>Compare with the remaining cohort</summary>
            <Table
              heads={[
                "Cases",
                "Count",
                "CSAT",
                "NPS",
                "Repeat contact",
                "Escalation",
                "Mean cost",
              ]}
              rows={[x.rows, x.total.filter((c) => !x.rows.includes(c))].map(
                (g, i) => [
                  i ? "Remainder" : "Flagged",
                  g.length,
                  pc(satisfaction(g)),
                  fmt(loyalty(g)),
                  pc(rate(g, (c) => c.contacts > 1)),
                  pc(rate(g, (c) => c.escalation)),
                  money(mean(g, (c) => c.cost)),
                ],
              )}
              click={(i) =>
                list(
                  i ? "Remainder" : "Flagged",
                  i ? x.total.filter((c) => !x.rows.includes(c)) : x.rows,
                )
              }
            />
            <small>
              Descriptive only. Mix, survey selection and follow-up time may
              differ.
            </small>
          </details>
          <details>
            <summary>
              Public research context · separate from these records
            </summary>
            {x.refs.map((i) => (
              <p key={i}>
                <a href={sources[i - 1].url} target="_blank" rel="noreferrer">
                  S{i} · {sources[i - 1].title}
                </a>
                <br />
                {sources[i - 1].limits}
              </p>
            ))}
          </details>
        </>
      )}
      <div className="row">
        <input
          aria-label="Search cases"
          placeholder="Case ID, region, owner…"
          value={q}
          onChange={(e) => Q(e.target.value)}
        />
        <b>{filtered.length} cases</b>
        <Export a={filtered} />
      </div>
      <Table
        heads={[
          "Case",
          "Model / center",
          "Issue",
          "Stage",
          "Hours",
          "Contacts",
        ]}
        rows={filtered.slice(0, count).map((c) => [
          c.id,
          <>
            {c.model}
            <small>{c.center}</small>
          </>,
          c.issue || "—",
          c.stage,
          fmt(c.age),
          c.contacts,
        ])}
        click={(i) => inspect(filtered[i])}
      />
      {filtered.length > count && (
        <Button onClick={() => K(count + 40)}>Show more</Button>
      )}
    </>
  );
}
const intervention = (c) =>
  c.owner === "Unassigned"
    ? "Assign a case owner"
    : c.stage === "Parts"
      ? "Confirm stock and ETA"
      : c.manage
        ? "Request management review"
        : c.stage === "Warranty"
          ? "Verify decision evidence"
          : "Confirm the next update";
function Detail({ c }) {
  const { work, W, J, go, demo, m } = use(),
    [note, U] = state(""),
    [v, V] = state(null),
    [consent, H] = state(false),
    [pw, A] = state(""),
    [busy, Z] = state(false),
    [msg, Y] = state(""),
    r = work.reviews[c.id],
    sample = c.signal || c.events[0];
  async function live(url, body) {
    Z(true);
    Y("");
    try {
      const res = await fetch("/api/" + url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }),
        a = await res.json();
      if (!res.ok) throw Error(a.error || "Service unavailable");
      if (a.result) V(a.result);
      Y(
        a.result
          ? "Live AI draft · human review required"
          : url === "logout"
            ? "Signed out"
            : "Owner session active",
      );
    } catch (e) {
      Y(e.message);
    } finally {
      Z(false);
      A("");
      H(false);
    }
  }
  return (
    <>
      <p>
        {c.model} · {c.region} / {c.center} · {c.service} · {c.owner}
      </p>
      <Stats
        items={[
          [c.closed ? "Resolution" : "Stage", c.stage],
          ["Elapsed", fmt(c.age, " h")],
          ["Contacts", num(c.contacts)],
          ["Cost", c.cost != null ? money(c.cost) : "—"],
        ]}
      />
      <p>
        Opened {c.opened} · Due {c.due} ·{" "}
        {c.resolved
          ? "Resolved " + c.resolved
          : "Remaining " + fmt(c.left, " h")}{" "}
        PHT
      </p>
      {!c.closed && (
        <div className="note">
          <b>
            {c.risk} · {c.points}/100
          </b>{" "}
          {c.reasons.map(([s, r]) => " +" + s + " " + r).join(" · ") ||
            "No flags"}
          <p>{intervention(c)} · Human approval required</p>
        </div>
      )}
      <p>
        {c.symptom} ·{" "}
        {c.repeat === 1
          ? "Repeat repair"
          : c.repeat === 0
            ? "No prior repair flag"
            : "History unknown"}{" "}
        · Warranty{" "}
        {c.warranty
          ? c.warranty.result +
            " " +
            (c.warranty.reason || "") +
            " " +
            c.warranty.decision
          : "—"}{" "}
        · NPS {c.nps ?? "—"} · CSAT {c.csat ?? "—"} · FCR {c.fcr ?? "—"}
      </p>
      <h3>Interactions & feedback</h3>
      {c.events.map((v) => (
        <div key={v.vocId} className="note">
          <small>
            {v.time} · {v.channel} · {v.language} · {v.sentiment} · {v.vocId}
          </small>
          {v.text || v.issue}
        </div>
      ))}
      {sample && (
        <>
          <Button
            onClick={() => {
              V({
                ...ruleVOC(sample.text || ""),
                primary: sample.issue,
                sentiment: sample.sentiment,
                language: sample.language,
                evidence: sample.text,
                english:
                  sample.issue +
                  " · " +
                  c.contacts +
                  " contact(s) · " +
                  c.stage,
                action: intervention(c),
                priority: c.manage ? "Management review" : "Human review",
              });
              Y("Offline summary · source labels and rules only");
            }}
          >
            Summarize locally
          </Button>
          {demo && typeof window !== "undefined" && !window.CS_OFFLINE && (
            <details>
              <summary>Optional live AI · owner only</summary>
              <input
                type="password"
                placeholder="Owner password"
                value={pw}
                onChange={(e) => A(e.target.value)}
              />
              <Button
                disabled={busy || !pw}
                onClick={() => live("auth", { password: pw })}
              >
                Sign in
              </Button>
              <Button disabled={busy} onClick={() => live("logout", {})}>
                Sign out
              </Button>
              <label>
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => H(e.target.checked)}
                />{" "}
                Send this selected synthetic message only to OpenAI for analysis
              </label>
              <Button
                disabled={!consent || busy}
                onClick={() => live("ai", { text: sample.text, consent })}
              >
                Analyze with consent
              </Button>
            </details>
          )}
          <p>{msg}</p>
          {v && (
            <div className="note">
              <b>
                {v.primary} · {v.priority}
              </b>
              <p>
                {v.english}
                <br />
                {v.korean}
              </p>
              {v.evidence} · {v.action}
            </div>
          )}
        </>
      )}
      {m && <Replay m={m} c={c} />}
      <h3>Process history</h3>
      <Table
        heads={["Stage", "Start", "Wait h", "Work h"]}
        rows={c.stages.map((s) => [
          s.stage,
          s.begin,
          fmt(s.wait),
          fmt(s.hours - s.wait),
        ])}
      />
      <h3>Human review · session only</h3>
      <p>
        {r || "No disposition recorded. No customer contact or system change."}
      </p>
      <div className="row">
        <Select
          label="Disposition"
          all="Choose disposition"
          options={[
            "Evidence checked",
            "Request more evidence",
            "Recommend escalation",
          ]}
          value={note}
          onChange={U}
        />
        <Button
          disabled={!note}
          onClick={() =>
            W({ ...work, reviews: { ...work.reviews, [c.id]: note } })
          }
        >
          Record review
        </Button>
        <Button
          onClick={() => {
            J(
              c.issue === "Parts delay"
                ? 0
                : [
                      "Display symptoms",
                      "Warranty & cost",
                      "Repeat repair",
                    ].includes(c.issue)
                  ? 1
                  : 2,
            );
            go(5);
          }}
        >
          Related program
        </Button>
      </div>
    </>
  );
}
function Signals({ limit = 100 }) {
  const { signals, list, p, b } = use();
  return (
    <>
      <Table
        heads={[
          "Model / reported symptom",
          "Cases",
          "Prior",
          "Growth",
          "Severity",
          "Next step",
        ]}
        rows={signals
          .slice(0, limit)
          .map((x) => [
            x.key,
            x.rows.length,
            x.prior.length,
            x.prior.length
              ? pc(100 * (x.rows.length / x.prior.length - 1))
              : "New",
            <Tag tone={x.rows.length >= 10 ? "red" : "amber"}>
              {x.rows.length >= 10 ? "High" : "Watch"}
            </Tag>,
            "Check service mix and inspect units",
          ])}
        click={(i) =>
          list(
            signals[i].key,
            signals[i].rows,
            "Current complaint cases · counts only. Validate with Technical Quality. No defect inferred.",
          )
        }
      />
      <small>
        {iso(p.start)} to {iso(p.end - day)} vs {iso(b.start)} to{" "}
        {iso(b.end - day)} · n = {p.complaints.length} / {b.complaints.length}{" "}
        complaints. Minimum 5 cases, +3 and ≥50% growth. High at 10. Small
        baselines and mix changes can inflate growth.
      </small>
    </>
  );
}

function VOC() {
  const { p, b, list, go } = use(),
    q = p.complaints,
    opened = p.opened,
    cohort = opened.filter((c) => c.issue),
    rep = q.filter((c) => c.contacts > 1),
    es = q.filter((c) => c.escalation),
    un = q.filter((c) => !c.closed),
    neg = p.voc.filter((v) => v.sentiment === "Negative"),
    sent = p.voc.filter((v) => v.sentiment),
    ids = new Set(p.voc.map((v) => v.id)),
    bad = new Set(neg.map((v) => v.id)),
    issues = groups(q, (c) => c.issue),
    prev = new Map(groups(b.complaints, (c) => c.issue));
  const [dim, D] = state("model"),
    [idx, I] = state(0),
    [txt, U] = state(""),
    v = txt ? ruleVOC(txt) : precomputedVOC(idx);
  let total = 0;
  const open = (name, a, sub) => () => list(name, a, sub);
  const touch = groups(
    p.all.flatMap((c) =>
      c.events
        .filter((v) => stamp(v.time) >= p.start)
        .map((v) => ({
          c,
          v,
          stage:
            c.stages.find(
              (s) =>
                stamp(s.begin) <= stamp(v.time) &&
                stamp(s.finish) > stamp(v.time),
            )?.stage || "Unmapped",
        })),
    ),
    (x) => x.stage,
  );
  const dims = groups(opened, (c) => c[dim]),
    journey = groups(
      q,
      (c) =>
        c.stages.find(
          (s) =>
            stamp(s.begin) <= stamp(c.signal.time) &&
            stamp(s.finish) > stamp(c.signal.time),
        )?.stage || "Unmapped",
    );
  const war = groups(
    p.all.filter((c) => stamp(c.warranty?.decision) >= p.start),
    (c) => c.model + " / " + (c.symptom || "Unknown"),
  );
  return (
    <>
      <Stats
        items={[
          ["Service cases", opened.length, open("Opened", opened)],
          [
            "VOC interactions",
            p.voc.length,
            open(
              "Interaction cases",
              p.all.filter((c) => ids.has(c.id)),
              p.voc.length + " events · grouped by case",
            ),
          ],
          ["Unique complaints", q.length, open("First complaints", q)],
          [
            "Complaint rate",
            pc(p.voc.length ? rate(opened, (c) => c.issue) : null),
            open(
              "Opened with complaints",
              cohort,
              "Among " + opened.length + " opened cases",
            ),
          ],
          [
            "Repeat contact",
            pc(pct(rep.length, q.length)),
            open("Repeat contact", rep),
          ],
          ["Escalation", pc(pct(es.length, q.length)), open("Escalated", es)],
          ["Unresolved", un.length, open("Outstanding complaints", un)],
          [
            "Negative VOC",
            pc(pct(neg.length, sent.length)),
            open(
              "Negative interactions",
              p.all.filter((c) => bad.has(c.id)),
              neg.length + " negative / " + sent.length + " rated events",
            ),
          ],
        ]}
      />
      <Panel
        title="Complaint Pareto & customer impact"
        sub="One first complaint per case · associations only · surveys and costs from resolved cases"
      >
        <Table
          heads={[
            "Category",
            "Cases",
            "Share",
            "Cumulative",
            "Δ cases",
            "CSAT",
            "NPS",
            "Repeat contact",
            "Escalated",
            "Mean repair h",
            "Mean cost",
          ]}
          rows={issues.map(([k, g]) => {
            total += g.length;
            return [
              k,
              g.length,
              pc(pct(g.length, q.length)),
              <div
                className="pct"
                style={{ "--width": pc(pct(total, q.length)) }}
              >
                {pc(pct(total, q.length))}
              </div>,
              signed(g.length - (prev.get(k)?.length || 0)),
              pc(satisfaction(g)),
              fmt(loyalty(g)),
              pc(rate(g, (c) => c.contacts > 1)),
              pc(rate(g, (c) => c.escalation)),
              fmt(
                mean(
                  g.filter((c) => c.closed && c.repair),
                  (c) => c.age,
                ),
              ),
              money(mean(g, (c) => c.cost)),
            ];
          })}
          click={(i) => list(...issues[i])}
        />
      </Panel>
      <Panel
        title="Emerging signals"
        sub="Rule-based frequency screen · inspect flagged cases before technical review"
      >
        <Signals />
      </Panel>
      <Panel
        title="Product intelligence"
        sub="Normalize by service cases opened in each group. Use Filters above to narrow the hierarchy."
        extra={
          <Select
            label="Breakdown"
            value={dim}
            onChange={D}
            options={[
              "division",
              "category",
              "series",
              "model",
              "symptom",
              "channel",
              "service",
            ]}
          />
        }
      >
        <Table
          heads={[
            dim,
            "Service cases",
            "Complaints",
            "Rate",
            "Repeat repairs",
            "CSAT",
            "Caution",
          ]}
          rows={dims.map(([k, g]) => [
            k,
            g.length,
            g.filter((c) => c.issue).length,
            pc(p.voc.length ? rate(g, (c) => c.issue) : null),
            pc(
              rate(
                g.filter((c) => c.repair && c.repeat != null),
                (c) => c.repeat,
              ),
            ),
            pc(satisfaction(g)),
            g.length < 20 ? "Small base" : "Check mix",
          ])}
          click={(i) => list(...dims[i])}
        />
      </Panel>
      <Panel
        title="Warranty consistency review"
        sub="Decisions made during the period · mixed decisions require inspection and eligibility checks."
      >
        <Table
          heads={[
            "Model & symptom",
            "Approved",
            "Rejected",
            "Missing rejection reason",
            "Review",
          ]}
          rows={war.map(([k, g]) => [
            k,
            g.filter((c) => c.warranty.result === "Approved").length,
            g.filter((c) => c.warranty.result === "Rejected").length,
            g.filter(
              (c) => c.warranty.result === "Rejected" && !c.warranty.reason,
            ).length,
            unique(g.map((c) => c.warranty.result)).length > 1
              ? "Mixed decisions"
              : "Check exceptions",
          ])}
          click={(i) => list(...war[i])}
        />
      </Panel>
      <Panel
        title="Journey & contact points"
        sub="Possible path · purchase → delivery → installation → usage → support → diagnosis → warranty → repair or replacement → resolution → feedback. Stages may be skipped."
        extra={<Button onClick={() => go(3)}>Process times</Button>}
      >
        <Table
          heads={[
            "First complaint stage",
            "Cases",
            "Repeat contacts",
            "Cross-channel cases",
            "CSAT",
          ]}
          rows={journey.map(([k, g]) => [
            k,
            g.length,
            sum(g, (c) => c.contacts - 1),
            g.filter((c) => unique(c.events.map((v) => v.channel)).length > 1)
              .length,
            pc(satisfaction(g)),
          ])}
          click={(i) => list(...journey[i])}
        />
        <h3>Interactions by stage</h3>
        <Table
          heads={[
            "Contact point",
            "Events",
            "Subsequent contacts",
            "Unique cases",
          ]}
          rows={touch.map(([k, a]) => [
            k,
            a.length,
            a.filter((x) => x.v !== x.c.events[0]).length,
            new Set(a.map((x) => x.c.id)).size,
          ])}
          click={(i) =>
            list(touch[i][0], [...new Set(touch[i][1].map((x) => x.c))])
          }
        />
      </Panel>
      <Panel
        title="Case Explorer"
        sub="Select any category above to inspect individual cases."
        extra={
          <Button onClick={open("All complaint cases", q)}>Browse cases</Button>
        }
      >
        <details>
          <summary>Multilingual examples · offline annotations</summary>
          <Select
            label="Example"
            value={String(idx + 1) + " · " + feedbackSamples[idx].language}
            options={feedbackSamples.map((x, i) => i + 1 + " · " + x.language)}
            onChange={(s) => {
              I(parseInt(s) - 1);
              U("");
            }}
          />
          <p>{feedbackSamples[idx].text}</p>
          <textarea
            placeholder="Optional synthetic text for keyword matching only"
            value={txt}
            onChange={(e) => U(e.target.value)}
          />
          <b>
            {txt ? "Keyword suggestion" : "Prewritten example"} · {v.primary}
          </b>
          <p>
            {v.english}
            <br />
            {v.korean}
          </p>
          {v.action} · Requires review.
        </details>
      </Panel>
    </>
  );
}
function Risk() {
  const { p, inspect, work } = use(),
    [key, K] = state(0),
    a = p.open,
    sets = [
      a,
      a.filter((c) => c.left < 0),
      a.filter((c) => c.left >= 0 && c.left <= 24),
      p.high,
      a.filter((c) => c.manage),
    ],
    labels = [
      "All open",
      "Overdue",
      "Due in 24h",
      "High risk",
      "Management review",
    ],
    r = sets[key];
  return (
    <>
      <Stats
        items={sets.map((g, i) => [
          labels[i],
          g.length,
          () => K(i),
          key === i ? "Selected" : "",
        ])}
      />
      <Panel
        title={labels[key]}
        sub="Rule-based urgency score · flags overlap · no automated outreach"
        extra={<Export a={r} />}
      >
        <Table
          heads={[
            "Case / center",
            "Risk",
            "Stage",
            "SLA left",
            "Owner",
            "Drivers",
            "Intervention",
            "Review",
          ]}
          rows={r.map((c) => [
            <>
              {c.id}
              <small>{c.center}</small>
            </>,
            <Tag
              tone={c.points >= 75 ? "red" : c.points >= 50 ? "amber" : "blue"}
            >
              {c.risk} {c.points}
            </Tag>,
            c.stage,
            fmt(c.left, " h"),
            c.owner,
            c.reasons.map(([s, x]) => x + " +" + s).join(", ") || "—",
            intervention(c),
            work.reviews[c.id] || "Pending",
          ])}
          click={(i) => inspect(r[i])}
        />
        <details>
          <summary>Explain scoring</summary>Overdue +50 or due within 24h +25.
          Parts +20, escalation +35, three contacts +20, silence ≥48h +15, no
          owner +25. Cap 100. Watch ≥25, high ≥50, critical ≥75. Management
          review for escalated or critical cases. Heuristic only.
        </details>
      </Panel>
    </>
  );
}
function Process() {
  const { p, list, pr, J, go } = use(),
    [k, K] = state(0),
    [why, Y] = state(Array(5).fill(""));
  const closed = p.closed,
    repairs = closed.filter((c) => c.repair),
    exception = closed.filter((c) => c.left < 0),
    g = groups(
      closed.flatMap((c) => c.stages.map((s) => ({ ...s, c }))),
      (s) => s.stage,
    ).sort((a, b) => mean(b[1], (s) => s.wait) - mean(a[1], (s) => s.wait)),
    q = pr[k],
    age = [0, 48, 96, 168].map((n, i) =>
      p.open.filter((c) => c.age >= n && c.age < [48, 96, 168, Infinity][i]),
    ),
    pareto = groups(exception, (c) => c.issue || "No complaint"),
    wt = groups(p.open, (c) => c.stage);
  return (
    <>
      <Stats
        items={[
          [
            "Closed within SLA",
            pc(rate(closed, (c) => c.left >= 0)),
            () => list("SLA denominator", closed),
          ],
          [
            "Late closures",
            exception.length,
            () => list("Late closures", exception),
          ],
          [
            "Repeat repairs",
            pc(
              rate(
                repairs.filter((c) => c.repeat != null),
                (c) => c.repeat,
              ),
            ),
            () =>
              list(
                "Repeat repairs",
                repairs.filter((c) => c.repeat),
              ),
          ],
          ["Open backlog", p.open.length, () => list("Backlog", p.open)],
        ]}
      />
      <Panel
        title="Stage bottlenecks"
        sub="Closed cases · highest average wait first · choose a stage for its case history"
      >
        <div className="path">
          Intake → Diagnosis → Warranty → Parts → Repair → Handover
        </div>
        <Table
          heads={[
            "Stage",
            "Visits",
            "Mean wait h",
            "Mean work h",
            "Total elapsed h",
            "Wait breakdown",
            "Wait ≥24h",
          ]}
          rows={g.map(([k, a]) => [
            k,
            a.length,
            fmt(mean(a, (s) => s.wait)),
            fmt(mean(a, (s) => s.hours - s.wait)),
            fmt(sum(a, (s) => s.hours)),
            <div
              className="pct"
              style={{
                "--width": pc(
                  pct(
                    sum(a, (s) => s.wait),
                    sum(a, (s) => s.hours),
                  ),
                ),
              }}
            >
              {pc(
                pct(
                  sum(a, (s) => s.wait),
                  sum(a, (s) => s.hours),
                ),
              )}
            </div>,
            a.filter((s) => s.wait >= 24).length,
          ])}
          click={(i) =>
            list(
              g[i][0],
              [...new Set(g[i][1].map((s) => s.c))],
              "Stage visits grouped by case",
            )
          }
        />
      </Panel>
      <div className="two">
        <Panel title="Backlog age">
          <Stats
            items={age.map((a, i) => [
              ["<2 days", "2–<4 days", "4–<7 days", "7+ days"][i],
              a.length,
              () => list("Open by age", a),
            ])}
          />
          <Table
            heads={["Current stage", "Open", "Mean age h"]}
            rows={wt.map(([k, a]) => [k, a.length, fmt(mean(a, (c) => c.age))])}
            click={(i) => list(...wt[i])}
          />
        </Panel>
        <Panel title="Late closure Pareto">
          <Table
            heads={["Complaint", "Cases", "Share"]}
            rows={pareto.map(([k, g]) => [
              k,
              g.length,
              pc(pct(g.length, exception.length)),
            ])}
            click={(i) => list(...pareto[i])}
          />
        </Panel>
      </div>
      <Panel
        title="Cause & effect investigation"
        extra={
          <Select
            label="Program"
            options={pr.map((x) => x.label)}
            value={q.label}
            onChange={(s) => {
              K(pr.findIndex((x) => x.label === s));
              Y(Array(5).fill(""));
            }}
          />
        }
      >
        <p>
          Observed · {evidence(q)}. Hypothesis · {q.driver} {q.test}
        </p>
        <p>
          People · confirm the accountable role. Process · sample missed
          deadlines. Systems · reconcile handover timestamps. Measure ·{" "}
          {q.measure}.
        </p>
        <details>
          <summary>5 Whys worksheet · draft</summary>
          {why.map((v, i) => (
            <label key={i}>
              Why {i + 1}
              <input
                placeholder="Hypothesis and evidence needed"
                value={v}
                onChange={(e) =>
                  Y(why.map((w, j) => (i === j ? e.target.value : w)))
                }
              />
            </label>
          ))}
          <Button
            onClick={() =>
              csv(
                "investigation",
                why.map((v, i) => ({ program: q.name, why: i + 1, draft: v })),
              )
            }
          >
            Export worksheet
          </Button>
        </details>
        <Button
          onClick={() => {
            J(k);
            go(5);
          }}
        >
          {q.decision} <ArrowRight />
        </Button>
      </Panel>
    </>
  );
}
function Partners() {
  const { p, list } = use(),
    [dim, D] = state("center"),
    g = groups([...p.closed, ...p.open], (c) => c[dim]);
  return (
    <Panel
      title="Service network comparison"
      sub="Closures and end-of-period backlog · compare similar product mixes · small bases below 20"
      extra={
        <Select
          label="Group"
          value={dim}
          options={["center", "region"]}
          onChange={D}
        />
      }
    >
      <Table
        heads={[
          "Partner / area",
          "Resolved",
          "SLA",
          "Mobile ≤72h",
          "Parts wait h",
          "Handover wait h",
          "CSAT",
          "Open",
          "High risk",
        ]}
        rows={g.map(([k, a]) => {
          const x = a.filter((c) => c.closed),
            s = x.flatMap((c) => c.stages);
          return [
            <>
              {k}
              <small>
                {dim === "center" ? a[0].region : ""}{" "}
                {x.length < 20 ? "· Small base" : ""}
              </small>
            </>,
            x.length,
            pc(rate(x, (c) => c.left >= 0)),
            pc(
              rate(
                x.filter((c) => c.repair && c.division === "Mobile"),
                (c) => c.age <= 72,
              ),
            ),
            fmt(
              mean(
                s.filter((v) => v.stage === "Parts"),
                (v) => v.wait,
              ),
            ),
            fmt(
              mean(
                s.filter((v) => v.stage === "Handover"),
                (v) => v.wait,
              ),
            ),
            pc(satisfaction(x)),
            a.length - x.length,
            a.filter((c) => c.points >= 50).length,
          ];
        })}
        click={(i) => list(...g[i])}
      />
    </Panel>
  );
}
const lifecycle = [
  "Identified",
  "Under Review",
  "Approved",
  "In Progress",
  "Validation",
  "Closed",
];
function Form({ obj, edit, choices = {}, locked = [], numeric = [] }) {
  return (
    <div className="form">
      {Object.keys(obj).map((k) => (
        <label key={k}>
          {k.replace(/([A-Z])/g, " $1")}
          {choices[k] ? (
            <Select
              label={k}
              value={obj[k]}
              options={choices[k]}
              onChange={(v) => edit(k, v)}
            />
          ) : (
            <input
              aria-label={k}
              type={
                ["due", "opened", "closed"].includes(k)
                  ? "date"
                  : numeric.includes(k)
                    ? "number"
                    : "text"
              }
              min={numeric.includes(k) ? 0 : undefined}
              readOnly={locked.includes(k)}
              value={obj[k] ?? ""}
              onChange={(e) => edit(k, e.target.value)}
            />
          )}
        </label>
      ))}
    </div>
  );
}
function Actions() {
  const { pr, project, J, list, go, work, W, demo } = use(),
    x = pr[project];
  return (
    <>
      <div className="tabs">
        {pr.map((r) => (
          <Button
            key={r.i}
            cls={r.i === project ? "primary" : ""}
            onClick={() => J(r.i)}
          >
            {r.i + 1}. {r.label}
          </Button>
        ))}
      </div>
      <Panel
        title={x.name}
        sub={
          "Proposed pilot · " +
          (demo ? "saved in this browser when available" : "session only")
        }
        extra={
          <Button onClick={() => list(x.label, x.rows)}>
            Inspect {x.rows.length} cases
          </Button>
        }
      >
        <p>
          {evidence(x)}. {x.driver} {x.test}
        </p>
        <div className="path">
          {lifecycle.map((v) => (
            <Tag key={v} tone={v === (x.phase || "Identified") ? "blue" : ""}>
              {v}
            </Tag>
          ))}
        </div>
        <Program
          key={project + JSON.stringify(x.rows.map((c) => c.id)) + x.due}
          x={x}
        />
      </Panel>
      <Panel
        title="Decision history"
        extra={
          <Button
            disabled={!work.log.length}
            onClick={() => csv("action-log", work.log)}
          >
            Export log
          </Button>
        }
      >
        <Table
          heads={["Time (UTC)", "Program", "Phase", "Owner", "Due", "Decision"]}
          rows={work.log.map((v) => Object.values(v))}
        />
      </Panel>
    </>
  );
}
function Program({ x }) {
  const { work, W, go, p, pr, route, demo, s } = use(),
    [msg, Y] = state(""),
    [a, A] = state(
      () =>
        work.plans[x.i] || {
          phase: "Identified",
          owner: x.owner,
          sponsor: "CS leadership",
          due: x.due,
          decision: x.decision,
          action: x.action,
          milestones: "Review → 2-center pilot → 30-day validation",
          dependency: x.dependency,
          risk: x.risk,
          handover: "",
          signOff: "",
        },
    );
  function save() {
    if (
      !a.owner.trim() ||
      !a.due ||
      !a.action.trim() ||
      Object.values(a).some((v) => pii(String(v)))
    )
      return Y(
        "Check owner, date and action. Use role names and no personal data.",
      );
    if (
      a.phase === "Closed" &&
      (!a.handover ||
        !a.signOff ||
        !a.sponsor ||
        (demo &&
          (s.checks.length < 6 ||
            s.uat.length < 3 ||
            s.decision === "Pending" ||
            s.approval === "Pending" ||
            s.blocker)))
    )
      return Y(
        "Complete milestones, UAT, decision, finance review and sign-off. Clear any blocker first.",
      );
    W({
      ...work,
      plans: { ...work.plans, [x.i]: a },
      log: [
        {
          at: new Date().toISOString().slice(0, 16),
          program: x.label,
          phase: a.phase,
          owner: a.owner,
          due: a.due,
          decision: a.decision,
        },
        ...work.log,
      ],
    });
    Y("Review saved. No external action taken.");
  }
  return (
    <>
      <Form
        obj={a}
        edit={(k, v) => {
          A({ ...a, [k]: v });
          Y("Unsaved changes");
        }}
        choices={{ phase: lifecycle }}
      />
      <div className="row">
        <Button cls="primary" onClick={save}>
          Save review
        </Button>
        {demo && <Button onClick={() => route(x.i, 5)}>Model benefits</Button>}
        <Button onClick={() => (demo ? route(x.i, 6) : go(7))}>
          Prepare report
        </Button>
        {msg}
      </div>
    </>
  );
}
const options = {
  severity: ["High", "Medium", "Low"],
  uat: ["Pending", "Passed", "Failed"],
  coordination: ["Triage", "With IT", "Escalated", "Resolved"],
  implementation: ["Planned", "In progress", "Implemented", "Rolled back"],
  status: ["Open", "In Progress", "Closed"],
};
function Edit({ type, item }) {
  const { work, W, back } = use(),
    [a, A] = state(item),
    [err, E] = state("");
  function save() {
    if (
      Object.entries(a).some(
        ([k, v]) =>
          pii(String(v)) ||
          (["owner", "due", "request", "issue", "opened"].includes(k) &&
            !v.trim()),
      )
    )
      return E("Check required fields. Use anonymized roles only.");
    if (a.status === "Closed" && !a.evidence.trim())
      return E("Completion evidence required.");
    if (
      type === "it" &&
      (a.due < a.opened ||
        (a.closed && a.closed < a.opened) ||
        !a.recurrences ||
        +a.recurrences < 0 ||
        !Number.isInteger(+a.recurrences))
    )
      return E("Check chronology and frequency.");
    if (a.implementation === "Implemented" && a.uat !== "Passed")
      return E("UAT must pass before implementation.");
    if (
      type === "it" &&
      a.coordination === "Resolved" &&
      (!a.closed ||
        !a.validation.trim() ||
        a.validation === "Unmeasured" ||
        a.implementation !== "Implemented")
    )
      return E("Add implementation, close date and post-validation evidence.");
    W({
      ...work,
      [type]: work[type].some((x) => x.id === a.id)
        ? work[type].map((x) => (x.id === a.id ? a : x))
        : [...work[type], a],
    });
    back();
  }
  return (
    <>
      <p>Portfolio simulation · enter roles only, no personal data.</p>
      <Form
        obj={a}
        locked={["id"]}
        edit={(k, v) => A({ ...a, [k]: v })}
        choices={options}
        numeric={["recurrences"]}
      />
      <p>{err}</p>
      <Button cls="primary" onClick={save}>
        Save record
      </Button>
    </>
  );
}
function Tracker({ type }) {
  const { work, push, go, demo } = use(),
    it = type === "it",
    a = work[type],
    edit = (r) => push({ title: r.id, record: r, type }),
    today = iso(Date.now() + 8 * hour);
  const add = () =>
    edit(
      it
        ? {
            ...initIT()[0],
            id: "IT-" + (101 + a.length),
            issue: "",
            process: "",
            impact: "",
            system: "Demo hub",
            opened: today,
            due: today,
            enhancement: "",
            recurrences: "1",
          }
        : {
            ...initHQ()[0],
            id: "HQ-" + (101 + a.length),
            request: "",
            owner: "",
            due: today,
            blocker: "",
            decision: "",
          },
    );
  return (
    <Panel
      title={it ? "Internal systems register" : "HQ / RHQ commitments"}
      sub={
        (demo
          ? "Separate synthetic register · "
          : "Local planning register · ") +
        today +
        " PHT · independent of case filters. Select a row to edit."
      }
      extra={
        <div className="row">
          <Button onClick={() => csv(type, a)}>CSV</Button>
          <Button cls="primary" onClick={add}>
            Add {it ? "issue" : "request"}
          </Button>
        </div>
      }
    >
      {it && (
        <p>
          Use fictional system names only. The R122580 brief mentions CS Portal,
          G-CIC and GSPN. No vendor schema, access or defect is implied.
        </p>
      )}
      <Table
        heads={
          it
            ? [
                "ID / system",
                "Issue",
                "Impact",
                "Severity",
                "Count",
                "Age d",
                "Owner",
                "IT status",
                "UAT",
                "Due",
              ]
            : [
                "Ref",
                "Request",
                "Owner",
                "Due",
                "Blocker",
                "Decision",
                "Status",
                "Evidence",
              ]
        }
        rows={a.map((r) =>
          it
            ? [
                <>
                  {r.id}
                  <small>{r.system}</small>
                </>,
                r.issue,
                r.impact,
                <Tag tone={r.severity === "High" ? "red" : "amber"}>
                  {r.severity}
                </Tag>,
                r.recurrences,
                Math.max(0, (stamp(r.closed || today) - stamp(r.opened)) / day),
                r.owner,
                r.coordination,
                r.uat,
                r.due,
              ]
            : [
                r.id,
                <>
                  {r.request}
                  <small>{r.type}</small>
                </>,
                r.owner,
                r.due,
                r.blocker,
                r.decision,
                r.status,
                r.evidence || "—",
              ],
        )}
        click={(i) => edit(a[i])}
      />
    </Panel>
  );
}
function IT() {
  return <Tracker type="it" />;
}
function Reports() {
  const { p, b, pr, t, work, demo, f, F, range, N, models } = use(),
    [mode, M] = state(5),
    [k, K] = state(false);
  const build = (lang) =>
      makeReport(p, b, pr, t, work, mode, lang, demo, f).concat(
        mode === 5 && demo
          ? models.map((v) => ({
              section: v.id + " · " + (lang ? "모의 운영" : "Simulated pilot"),
              detail:
                (lang
                  ? ["72시간 내 수리율", "재수리율", "재문의율"][v.i]
                  : v.main.name) +
                " " +
                pc(v.main.base) +
                " → " +
                pc(v.main.post) +
                " · " +
                (lang ? "첫해 예상 순편익 " : "Projected year 1 net ") +
                (v.arms[0].length ? php(v.net) : "—") +
                " · " +
                (lang
                  ? {
                      Modify: "수정",
                      Scale: "단계적 확대 검토",
                      Hold: "보류",
                      Discontinue: "현 방식 중단",
                    }[v.decision]
                  : v.decision),
            }))
          : [],
      ),
    a = build(k);
  function change(v) {
    let i = reportNames.indexOf(v);
    M(i);
    if (i < 2) {
      const from = i ? f.to.slice(0, 8) + "01" : iso(stamp(f.to) - 6 * day);
      F({
        ...f,
        from:
          from < (range.min || "2025-12-01") ? range.min || "2025-12-01" : from,
      });
    }
  }
  return (
    <>
      <div className="row controls">
        <Select
          label="Report type"
          options={reportNames}
          value={reportNames[mode]}
          onChange={change}
        />
        <Button cls={!k ? "primary" : ""} onClick={() => K(false)}>
          English
        </Button>
        <Button cls={k ? "primary" : ""} onClick={() => K(true)}>
          한국어
        </Button>
        <Button onClick={() => csv("CS-report", a)}>CSV</Button>
        <Button
          onClick={() =>
            excel("CS-brief", {
              English: build(false),
              Korean: build(true),
              Actions: pr.map((x) => ({
                program: x.name,
                count: x.rows.length,
                base: x.total.length,
                owner: x.owner,
                due: x.due,
                action: x.action,
                status: x.phase || "Identified",
              })),
              IT: work.it,
              HQ: work.hq,
            }).catch((e) => N(e.message))
          }
        >
          Excel · EN + KO
        </Button>
        <Button onClick={() => window.print()}>Print / PDF</Button>
      </div>
      <div className="report panel" lang={k ? "ko" : "en"}>
        <h2>{a[0].section}</h2>
        <p>{a[0].detail}</p>
        {a.slice(1).map((r, i) => (
          <div key={i}>
            <b>{r.section}</b>
            <span>{r.detail}</span>
          </div>
        ))}
        <small>CS Intelligence · Sua · Independent portfolio</small>
      </div>
      <Tracker type="hq" />
    </>
  );
}
function ROI() {
  const { m, pr, project, J, demo, route, p, b: useB, t: useT } = use();
  if (!demo)
    return (
      <p>
        Return to synthetic data for scenario-based cost estimates. Imported
        records are not assigned hypothetical savings.
      </p>
    );
  return (
    <>
      <div className="tabs">
        {pr.map((x) => (
          <Button
            key={x.i}
            cls={project === x.i ? "primary" : ""}
            onClick={() => J(x.i)}
          >
            {IDs[x.i]} · {x.label}
          </Button>
        ))}
      </div>
      <Panel
        title="Cash sensitivity"
        sub={
          m.basePeriod +
          " · " +
          m.arms[0].length +
          " pilot cases. Assumptions use the selected intervention, with internal capacity excluded."
        }
      >
        <Table
          heads={[
            "Adoption scenario",
            "Reached",
            "Annual gross",
            "Year 1 net",
            "ROI",
            "Payback",
            "Outcome",
          ]}
          rows={[
            ["Conservative", Math.floor(m.a.adoption * 0.6)],
            ["Selected", m.a.adoption],
            ["Full coverage", 100],
          ].map(([k, v]) => {
            const g = simulate(p, useB, pr[project], useT, {
              ...m.a,
              adoption: v,
            });
            return [
              k + " · " + v + "%",
              g.coverage.length,
              php(g.gross),
              php(g.net),
              pc(g.roi),
              show(g.payback) + " mo",
              g.decision,
            ];
          })}
        />
        <Button onClick={() => route(project, 5)}>
          Edit assumptions and inspect records <ArrowRight />
        </Button>
      </Panel>
    </>
  );
}
function Validation() {
  const r = memo(() => {
    const a = join(data)
      .filter((c) => c.csat && c.end - c.start > 24 * hour)
      .map((c) => {
        let cutoff = c.start + day,
          e = c.events.filter((v) => stamp(v.time) <= cutoff);
        return {
          ...c,
          requested: c.opened,
          snapshot_parts: c.stages.some(
            (s) =>
              s.stage === "Parts" &&
              stamp(s.begin) <= cutoff &&
              stamp(s.finish) > cutoff,
          ),
          repeat_repair: c.repeat === 1,
          snapshot_contacts: e.length,
          snapshot_silence: (cutoff - stamp(e[e.length - 1]?.time || c.opened)) / hour,
          outcome_dissatisfied: c.csat <= 3,
        };
      });
    return trainModel(a);
  }, []);
  return (
    <Panel
      title="Offline validation lab"
      sub="Fixed synthetic experiment only · never used to score the risk queue"
    >
      <p>
        Predict CSAT ≤3 for surveyed cases still open at hour 24. Features use
        the parts stage, repeat flag, contact count and hours since last contact
        at that cutoff. Holdout starts {r.testStart}. Training uses earlier
        outcomes already available by the split. Threshold 0.5.
      </p>
      <Stats
        items={[
          ["Training", r.trainN],
          ["Holdout", r.testN],
          ["False positives", r.metrics.fp],
          ["False negatives", r.metrics.fn],
        ]}
      />
      <Table
        heads={["Method", "Accuracy", "Precision", "Recall", "F1", "ROC AUC"]}
        rows={[r.metrics, r.baseline].map((m, i) => [
          i ? "Research baseline" : "Logistic regression",
          ...["accuracy", "precision", "recall", "f1", "auc"].map((k) =>
            fmt(m[k], "", 3),
          ),
        ])}
      />
      <p>
        Synthetic labels, survey selection and scripted patterns limit
        transferability. Validate prospectively on approved data before any
        operational use. The text classifier is separate and has no measured
        live accuracy.
      </p>
      <Table
        heads={["Holdout errors", "Score", "Observed low CSAT"]}
        rows={r.errors.map((x) => [
          x.id,
          fmt(x.prediction, "", 3),
          x.actual ? "Yes" : "No",
        ])}
      />
    </Panel>
  );
}
function Data() {
  const { activate, demo, N } = use(),
    [cutoff, Cut] = state(""),
    [raw, R] = state({}),
    [maps, M] = state({}),
    [sheet, S] = state("Cases"),
    [aliases, A] = state("{}"),
    [result, V] = state(null),
    [ok, O] = state(false),
    [busy, B] = state(false),
    [err, E] = state("");
  async function read(files) {
    B(true);
    E("");
    V(null);
    try {
      let next = { ...raw },
        m = { ...maps };
      for (let file of files) {
        let selected =
            names.find(
              (k) => file.name.toLowerCase() === k.toLowerCase() + ".csv",
            ) || sheet,
          parts = await readFile(file, selected);
        for (let [k, a] of Object.entries(parts)) {
          next[k] = a;
          m[k] = Object.fromEntries(
            cols(k).map((f) => [
              f,
              Object.keys(a[0]).find(
                (key) =>
                  key.toLowerCase().replace(/[ _]/g, "") === f.toLowerCase(),
              ) || "",
            ]),
          );
        }
      }
      R(next);
      M(m);
    } catch (e) {
      E(e.message);
    } finally {
      B(false);
    }
  }
  function check() {
    try {
      E("");
      let v = JSON.parse(aliases);
      if (
        !v ||
        Array.isArray(v) ||
        typeof v !== "object" ||
        Object.values(v).some((x) => typeof x !== "string" || !x.trim())
      )
        throw Error();
      V(validate(raw, maps, v));
    } catch {
      E("Enter a JSON object of category aliases.");
    }
  }
  function apply() {
    const d = result.data,
      dates = d.Cases.flatMap((c) => [c.opened, c.resolved, c.escalated])
        .concat(
          d.Stages.map((s) => s.finish),
          d.VOC.map((s) => s.time),
          d.Warranty.map((s) => s.decision),
        )
        .filter(Boolean)
        .sort(),
      min = dates[0].slice(0, 10),
      latest = dates[dates.length - 1],
      to =
        cutoff ||
        iso(
          Math.max(
            stamp(min),
            stamp(latest) -
              Number(
                latest.endsWith("T00:00") &&
                  d.Stages.some((s) => s.finish === latest),
              ) *
                1000,
          ),
        );
    if (to < min) {
      E("Snapshot precedes the first case.");
      return;
    }
    activate(d, {
      ...initial,
      min,
      from: iso(Math.max(stamp(min), stamp(to) - 29 * day)),
      to,
    });
  }
  return (
    <>
      <Panel
        title="Local data workspace"
        sub="CSV / Excel · browser memory only · changing data clears unsaved work"
      >
        <div className="row">
          <Button
            onClick={() => excel("demo", data).catch((e) => N(e.message))}
          >
            Download demo XLSX
          </Button>
          <Select label="Table" options={names} value={sheet} onChange={S} />
          <Button onClick={() => csv(sheet, data[sheet])}>Sample CSV</Button>
          {!demo && (
            <Button onClick={() => location.reload()}>Restore demo</Button>
          )}
        </div>
        <p>
          Use the template sheet names or upload individual CSV files named by
          table. For other filenames select the table first. Cases is required.
          Include Products for mobile KPI, VOC for complaints and Surveys for
          sentiment-independent scores. Supply only authorized anonymized data.
        </p>
        <label>
          <input
            type="checkbox"
            checked={ok}
            onChange={(e) => O(e.target.checked)}
          />{" "}
          I have removed identities, IMEIs, contact details and personal
          information.
        </label>
        <div className="row">
          <input
            aria-label="Upload"
            type="file"
            multiple
            disabled={!ok || busy}
            accept=".csv,.xlsx"
            onChange={(e) => {
              read([...e.target.files]);
              e.target.value = "";
            }}
          />
          {busy ? "Reading locally…" : ""}
        </div>
        <p className="red">{err}</p>
        {Object.entries(raw).map(([k, a]) => (
          <details key={k}>
            <summary>
              {k} · {a.length} rows · map columns
            </summary>
            <div className="form">
              {cols(k).map((f) => (
                <label key={f}>
                  {f}
                  <Select
                    label={k + f}
                    value={maps[k][f]}
                    all="Ignore"
                    options={Object.keys(a[0])}
                    onChange={(v) => {
                      M({ ...maps, [k]: { ...maps[k], [f]: v } });
                      V(null);
                    }}
                  />
                </label>
              ))}
            </div>
          </details>
        ))}
        {!!raw.Cases && (
          <>
            <label>
              Exact category aliases · JSON (service, division, channel, issue
              or stage)
              <textarea
                value={aliases}
                onChange={(e) => {
                  A(e.target.value);
                  V(null);
                }}
              />
            </label>
            <div className="row">
              <Button disabled={!ok || busy} onClick={check}>
                Validate
              </Button>
              <Button
                onClick={() => {
                  R({});
                  M({});
                  V(null);
                }}
              >
                Clear staging
              </Button>
            </div>
          </>
        )}
      </Panel>
      {result && (
        <Panel
          title={result.errors.length + " validation errors"}
          extra={
            result.errors.length ? (
              <Button onClick={() => csv("validation", result.errors)}>
                Export errors
              </Button>
            ) : (
              <Button disabled={!ok || busy} cls="primary" onClick={apply}>
                Use local data
              </Button>
            )
          }
        >
          <label>
            Optional snapshot override · confirm export coverage
            <input
              aria-label="Snapshot"
              type="date"
              value={cutoff}
              onChange={(e) => Cut(e.target.value)}
            />
          </label>
          <p>
            Missing optional cells stay unknown. The last observed event sets
            the default snapshot. Include complete event history for
            comparisons.{" "}
            {names.filter((k) => !result.data[k].length).join(", ")}{" "}
            {names.some((k) => !result.data[k].length)
              ? "omitted. Related analyses are unavailable."
              : ""}
          </p>
          {!!result.errors.length && (
            <Table
              heads={["Table", "Row", "Issue"]}
              rows={result.errors.slice(0, 50).map((r) => Object.values(r))}
            />
          )}
        </Panel>
      )}
      <Panel
        title="Public service taxonomy"
        sub="No proprietary integrations. Use aliases above to normalize approved exports."
      >
        <Table
          heads={["Kind", "Examples"]}
          rows={[
            ["Contact", "Live Chat, Telephone, Service center"],
            [
              "Self-service",
              "Repair booking, repair status tracking, product registration, online product help",
            ],
            ["Community", "Samsung Members Community · public signal only"],
            [
              "Service",
              "Repair, Warranty Support, Samsung Care+, Remote Service, Product Delivery, Installation Services, Returns and Cancellations, Online Store Support",
            ],
          ]}
        />
      </Panel>
    </>
  );
}
function Settings() {
  const { t, T } = use();
  return (
    <>
      <Panel
        title="Proposed KPI targets"
        sub="Session only · high-risk count is a ceiling. All other targets are minimums."
      >
        <div className="form">
          {titles.map((v, i) => (
            <label key={i}>
              {v}
              <input
                type="number"
                value={t[i]}
                onChange={(e) =>
                  T(
                    t.map((x, j) =>
                      i !== j
                        ? x
                        : Math.max(
                            i === 0 ? -100 : 0,
                            Math.min(
                              i === 4 ? 100000 : 100,
                              Math.round(+e.target.value),
                            ),
                          ),
                    ),
                  )
                }
              />
            </label>
          ))}
        </div>
        <Button onClick={() => T(targets)}>Restore defaults</Button>
      </Panel>
      <Panel title="Measurement & governance">
        <Table
          heads={["KPI", "Definition"]}
          rows={titles.map((k, i) => [k, expl[i]])}
        />
        <p>
          All time filters are inclusive Philippine dates. Missing survey
          answers are excluded. A dash means no valid denominator. Count metrics
          reflect observed records only. Missing tables limit coverage. Imported
          files stay in memory. Only fictional demo plans and registers can
          persist locally. Human approval is required for any real action. The
          standalone build has no network access.
        </p>
      </Panel>
    </>
  );
}
function About() {
  return (
    <>
      {" "}
      <Methodology />
      <Panel
        title="CS Intelligence — Strategy & Process Innovation Platform"
        sub="Independent professional portfolio by Sua · no affiliation, internal records or system access"
        extra={
          <Button onClick={() => csv("evidence", sources)}>Evidence CSV</Button>
        }
      >
        <p>
          Identify exceptions, inspect the evidence, prioritize intervention,
          run a controlled pilot and measure change. The three programs are
          proposals informed by public reports. Their order does not represent
          complaint rankings.
        </p>
        {sources.map((s) => (
          <details key={s.id}>
            <summary>
              {s.id} · {s.title}
            </summary>
            <p>
              {s.type} · {s.date} · accessed {s.accessed}
            </p>
            {s.issue} {s.implication}
            <p>
              {s.limits} · {s.feature}
            </p>
            <a href={s.url} target="_blank" rel="noreferrer">
              Source page ↗
            </a>
          </details>
        ))}
      </Panel>
    </>
  );
}
