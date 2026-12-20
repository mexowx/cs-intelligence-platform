export const hour = 3600000,
  day = 24 * hour,
  iso = (t) => new Date(t).toISOString().slice(0, 10),
  dt = (t) => new Date(t).toISOString().slice(0, 16).replace("T", " ");
// PHT wall-clock components use a UTC arithmetic axis, independent of the
// viewer's timezone. WebKit rejects a timezone suffix on a bare calendar day.
// Only parse the canonical date, minute and second forms used by the dataset.
export function stamp(value) {
  if (typeof value !== "string" || !value) return NaN;
  if (value.length === 10) return Date.parse(value + "T00:00:00Z");
  const time = value[10] === " " ? value.replace(" ", "T") : value;
  if (time.length === 16) return Date.parse(time + ":00Z");
  if (time.length === 19) return Date.parse(time + "Z");
  return NaN;
}
export const mean = (a, f) => {
    const b = a.map(f).filter(Number.isFinite);
    return b.length ? b.reduce((s, x) => s + x, 0) / b.length : null;
  },
  pct = (n, d) => (d ? (100 * n) / d : null),
  rate = (a, f) => pct(a.filter(f).length, a.length),
  sum = (a, f) => a.reduce((s, x) => s + f(x), 0),
  unique = (a) => [...new Set(a)].filter(Boolean).sort();
export function groups(a, f) {
  const m = new Map();
  for (const c of a) {
    let k = f(c) || "Unknown";
    if (!m.has(k)) m.set(k, []);
    m.get(k).push(c);
  }
  return [...m].sort((a, b) => b[1].length - a[1].length);
}
export const initial = {
  from: "2026-11-01",
  to: "2026-11-30",
  division: "",
  region: "",
  center: "",
  model: "",
  channel: "",
  category: "",
  series: "",
  symptom: "",
  service: "",
};
export const targets = [60, 85, 65, 85, 5];
export function join(db) {
  const dict = (k) =>
      new Map(
        (db[k] || []).map((r) => [
          r[k === "Products" ? "model" : k === "Partners" ? "center" : "id"],
          r,
        ]),
      ),
    index = (k, f) =>
      new Map(
        groups(db[k] || [], (r) => r.id).map(([id, g]) => [
          id,
          g.sort((a, b) => stamp(a[f]) - stamp(b[f])),
        ]),
      );
  const product = dict("Products"),
    partner = dict("Partners"),
    survey = dict("Surveys"),
    warranty = dict("Warranty"),
    voc = index("VOC", "time"),
    stages = index("Stages", "begin");
  return db.Cases.map((r) => ({
    ...r,
    ...product.get(r.model),
    ...partner.get(r.center),
    ...survey.get(r.id),
    nps: survey.get(r.id)?.nps === "" ? null : survey.get(r.id)?.nps,
    csat: survey.get(r.id)?.csat === "" ? null : survey.get(r.id)?.csat,
    warranty: warranty.get(r.id),
    events: voc.get(r.id) || [],
    stages: stages.get(r.id) || [],
    start: stamp(r.opened),
    end: stamp(r.resolved),
    deadline: stamp(r.due),
    repair: r.service === "Repair",
    channel: voc.get(r.id)?.[0].channel,
  }));
}
export function score(c) {
  let reasons = [];
  function add(v, x) {
    reasons.push([v, x]);
  }
  if (c.left < 0) add(50, "Overdue");
  else if (c.left <= 24) add(25, "Due within 24h");
  if (c.stage === "Parts") add(20, "Parts stage");
  if (c.escalation) add(35, "Escalation logged");
  if (c.contacts >= 3) add(20, "3+ contacts");
  if (c.silent >= 48) add(15, "48h without contact");
  if (c.owner === "Unassigned") add(25, "Missing owner");
  const points = Math.min(
    100,
    sum(reasons, (r) => r[0]),
  );
  return {
    points,
    reasons,
    manage: c.escalation || points >= 75,
    risk:
      points >= 75
        ? "Critical"
        : points >= 50
          ? "High"
          : points >= 25
            ? "Watch"
            : "Routine",
  };
}
export function period(a, start, end) {
  const all = a
    .filter((c) => c.start < end && !(c.end < start))
    .map((r) => {
      const closed = r.end < end,
        events = r.events.filter((v) => stamp(v.time) < end),
        first = events.find((v) => v.complaint === 1),
        stages = r.stages
          .filter((s) => stamp(s.begin) < end)
          .map((s) => {
            let hours =
              (Math.min(stamp(s.finish), end) - stamp(s.begin)) / hour;
            return {
              ...s,
              hours,
              wait: Math.min(s.wait, hours),
              finish: dt(Math.min(stamp(s.finish), end)).replace(" ", "T"),
            };
          });
      const c = {
        ...r,
        events,
        stages,
        channel: events[0]?.channel,
        closed,
        contacts: events.length,
        issue: first?.issue,
        signal: first,
        escalation: stamp(r.escalated) < end,
        escalated: stamp(r.escalated) < end ? r.escalated : "",
        warranty: stamp(r.warranty?.decision) < end ? r.warranty : null,
        age: ((closed ? r.end : end) - r.start) / hour,
        left: (r.deadline - (closed ? r.end : end)) / hour,
        stage: closed ? "Closed" : stages[stages.length - 1]?.stage || "Unspecified",
        silent: (end - stamp(events[events.length - 1]?.time || r.opened)) / hour,
      };
      if (!closed) {
        for (const k of ["nps", "csat", "fcr", "cost", "resolved", "end"])
          c[k] = null;
        Object.assign(c, score(c));
      }
      return c;
    });
  const opened = all.filter((c) => c.start >= start),
    closed = all.filter((c) => c.closed && c.end >= start),
    open = all
      .filter((c) => !c.closed)
      .sort((a, b) => b.points - a.points || a.left - b.left),
    high = open.filter((c) => c.points >= 50),
    voc = all.flatMap((c) => c.events.filter((v) => stamp(v.time) >= start)),
    complaints = all.filter((c) => c.signal && stamp(c.signal.time) >= start),
    nps = closed.filter((c) => Number.isFinite(c.nps)),
    csat = closed.filter((c) => Number.isFinite(c.csat)),
    fcr = closed.filter((c) => Number.isFinite(c.fcr)),
    mobile = closed.filter((c) => c.repair && c.division === "Mobile");
  const sets = [nps, csat, fcr, mobile, high],
    values = [
      loyalty(nps),
      satisfaction(csat),
      rate(fcr, (c) => c.fcr === 1),
      rate(mobile, (c) => c.age <= 72),
      high.length,
    ];
  return {
    start,
    end,
    all,
    opened,
    closed,
    open,
    high,
    voc,
    complaints,
    sets,
    values,
  };
}
export const loyalty = (a) =>
    mean(a, (c) =>
      !Number.isFinite(c.nps) ? null : c.nps >= 9 ? 100 : c.nps < 7 ? -100 : 0,
    ),
  satisfaction = (a) =>
    rate(
      a.filter((c) => Number.isFinite(c.csat)),
      (c) => c.csat >= 4,
    );
export function scope(db, f) {
  const base = db.filter((r) =>
    Object.keys(initial).every(
      (k) =>
        ["from", "to", "min"].includes(k) ||
        !f[k] ||
        (r[k] === f[k] &&
          (k !== "channel" || stamp(r.events[0]?.time) < stamp(f.to) + day)),
    ),
  );
  const start = stamp(f.from),
    end = stamp(f.to) + day;
  return [
    period(base, start, end),
    period(
      f.channel ? base.filter((c) => stamp(c.events[0]?.time) < start) : base,
      2 * start - end,
      start,
    ),
    base,
  ];
}
export function alerts(p, b) {
  const group = (x) => x.model + " · " + x.symptom;
  const prev = new Map(groups(b.complaints, group));
  return groups(p.complaints, group)
    .map(([key, rows]) => ({ key, rows, prior: prev.get(key) || [] }))
    .filter(
      (x) =>
        x.rows.length >= 5 &&
        x.rows.length >= 1.5 * x.prior.length &&
        x.rows.length - x.prior.length >= 3,
    );
}
export const titles = [
  "Net Promoter Score",
  "CSAT",
  "First contact resolution",
  "Mobile 3-day repair",
  "High-risk open cases",
];
export function programs(p, b) {
  const a = p.sets[3],
    q = p.complaints,
    miss = a.filter((c) => c.age > 72),
    display = (x) =>
      x.complaints.filter(
        (c) =>
          ["Display symptoms", "Warranty & cost", "Repeat repair"].includes(
            c.issue,
          ) || c.symptom === "Vertical line",
      ),
    follow = (x) => x.complaints.filter((c) => c.contacts > 1),
    d = display(p),
    r = follow(p);
  return [
    {
      name: "Repair & Parts Optimization",
      label: "Mobile repairs over 72h",
      unit: "late repairs",
      rows: miss,
      total: a,
      prev: b.sets[3].filter((c) => c.age > 72),
      base: b.sets[3],
      driver: "Parts allocation may delay handover.",
      action: "Check parts availability and revise ETAs.",
      owner: "Parts Logistics",
      days: 2,
      measure: "Late repair rate",
      decision: "Approve a daily allocation review",
      test: "Match order and dispatch logs to the promised date. Compare pilot and control centers.",
      risk: "Stock diverted from other centers",
      dependency: "Inventory timestamps",
      refs: [4, 7, 11],
    },
    {
      name: "Product Quality & Warranty Intelligence",
      label: "Quality & warranty complaints",
      unit: "flagged cases",
      rows: d,
      total: q,
      prev: display(b),
      base: b.complaints,
      driver: "Symptom clusters need technical review.",
      action: "Audit repeat faults and coverage decisions.",
      owner: "Technical Quality",
      days: 5,
      measure: "Quality share of complaints",
      decision: "Authorize a model-level case audit",
      test: "Pair repeat symptoms with inspection results and compare like-for-like decisions.",
      risk: "Different device conditions",
      dependency: "Inspection notes and policy version",
      refs: [3, 12],
    },
    {
      name: "Customer Resolution & Proactive Care",
      label: "Complaints with repeat contact",
      unit: "repeat cases",
      rows: r,
      total: q,
      prev: follow(b),
      base: b.complaints,
      driver: "Handoffs may leave updates unassigned.",
      action: "Assign one owner and a callback deadline.",
      owner: "Customer Care",
      days: 1,
      measure: "Repeat contact rate",
      decision: "Pilot a callback at each handoff",
      test: "Review channel logs and compare seven-day follow-ups in matched cohorts.",
      risk: "Additional outbound workload",
      dependency: "Callback capacity",
      refs: [6, 9, 13, 14],
    },
  ].map((x, i) => ({
    ...x,
    i,
    value: pct(x.rows.length, x.total.length),
    before: pct(x.prev.length, x.base.length),
    due: iso(p.end + (x.days - 1) * day),
  }));
}
export function roi(a, m = 1) {
  const benefits = [
    a.delays * a.delayCost,
    a.contacts * a.contactCost,
    a.repairs * a.repairCost,
    a.hours * a.hourCost,
  ].map((x) => x * m * 12);
  const gross = sum(benefits, (x) => x),
    net = gross - a.recurring * 12,
    cost = a.setup + a.recurring * 12;
  return {
    benefits,
    gross,
    net,
    first: net - a.setup,
    roi: pct(gross - cost, cost),
    payback: net > 0 ? a.setup / (net / 12) : null,
  };
}
