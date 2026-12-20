import {
  day,
  hour,
  dt,
  stamp,
  iso,
  mean,
  sum,
  rate,
  loyalty,
  satisfaction,
  pct,
  groups,
} from "./engine.js";
export const IDs = ["RP-01", "QW-02", "CR-03"];
export const populations = [
  "Mobile repair closures",
  "All repair closures",
  "All service closures",
];
export const defaults = (i) => ({
  adoption: 90,
  waitCap: [18, 4, 6][i],
  callbacks: 80,
  externalHours: 0,
  contactPHP: 65,
  repairPHP: 1350,
  logisticsPHP: 440,
  setupPHP: [24000, 16000, 9700][i],
  monthlyPHP: [950, 600, 460][i],
  caseMinutes: 8,
  reviewMinutes: 2,
});
export const stages = [
  "Problem",
  "Evidence",
  "Root causes",
  "Redesign",
  "Implementation",
  "Impact",
  "Decision",
];
export const impactName = ["72h compliance", "Repeat repair", "Repeat contact"];
export const metricKey = [5, 7, 3];
export const delta = (a, b) =>
  Number.isFinite(a) && Number.isFinite(b) ? a - b : null;
export const show = (v, d = 1) =>
  Number.isFinite(v)
    ? v.toLocaleString("en-US", {
        minimumFractionDigits: d,
        maximumFractionDigits: d,
      })
    : "—";
export const php = (v) =>
  v == null ? "—" : (v < 0 ? "−" : "") + "₱" + show(Math.abs(v), 0);
export const signed = (v) => (v == null ? "—" : (v > 0 ? "+" : "") + show(v));
const draw = (id, s) => {
  let h = 2166136261;
  for (const ch of id + "#" + s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  h = Math.imul(h ^ (h >>> 16), 0x45d9f3b);
  return ((h ^ (h >>> 16)) >>> 0) % 100;
};
export const stage = (c, k) => c.stages.find((s) => s.stage === k);
export const wait = (c, k) => stage(c, k)?.wait;
export const expensive = (c) => wait(c, "Parts") >= 24;
// Illustrative ledger: seeded from the case ID. Never a finding in V2.
export function trace(c) {
  const part = stage(c, "Parts"),
    w = part?.wait ?? 0,
    need = 1 + (draw(c.id, "need") % 5),
    stock = draw(c.id, "stock") < (w >= 24 ? 44 : 14) ? need - 1 : need + 1;
  const stockHours = stock < need ? Math.floor(w * 0.45) : 0,
    approval = Math.floor(
      (w - stockHours) * (draw(c.id, "review") < 40 ? 0.42 : 0.08),
    ),
    dispatch = Math.floor((w - stockHours - approval) * 0.85);
  const order = stamp(part?.begin),
    updates = draw(c.id, "updates") < 35 ? 0 : Math.floor(c.age / 30);
  return {
    id: c.id,
    source: "Synthetic support ledger",
    demand: part ? need : null,
    available: part ? stock : null,
    stockHours: part ? stockHours : null,
    approvalHours: part ? approval : null,
    dispatchQueue: part ? dispatch : null,
    ordered: part ? dt(order) : null,
    approved: part ? dt(order + (stockHours + approval) * hour) : null,
    dispatched: part
      ? dt(order + (stockHours + approval + dispatch) * hour)
      : null,
    orderToDispatch: part ? stockHours + approval + dispatch : null,
    updates,
    verifiedETA: part ? Number(draw(c.id, "eta") < 50) : null,
    expedite: Number(w >= 24 && draw(c.id, "ship") < 67),
  };
}
export function analysis(p, b, x) {
  const parts = (z) => z.complaints.filter((c) => c.issue === "Parts delay"),
    cur = parts(p),
    prior = parts(b),
    repairs = p.closed.filter((c) => c.repair),
    mobile = p.sets[3],
    late = mobile.filter((c) => c.age > 72),
    pool = [mobile, repairs, p.closed][x.i];
  return {
    cur,
    prior,
    repairs,
    late,
    mobile,
    pool,
    share: pct(cur.length, p.complaints.length),
    growth: pct(cur.length - prior.length, prior.length),
    wait: mean(mobile, (c) => wait(c, "Parts")),
    process: mean(mobile, (c) => {
      const z = stage(c, "Parts");
      return z ? z.hours - z.wait : null;
    }),
    cost: sum(cur, (c) => (Number.isFinite(c.cost) ? c.cost : 0)),
    long: late.filter(expensive),
  };
}
function before(c, i, arm) {
  const s = trace(c);
  return {
    initiative: IDs[i],
    id: c.id,
    arm,
    period: "Baseline",
    center: c.center,
    region: c.region,
    model: c.model,
    division: c.division,
    service: c.service,
    repair: +c.repair,
    closedDay: c.resolved.slice(0, 10),
    hours: c.age,
    limit: i === 0 ? 72 : (c.deadline - c.start) / hour,
    waiting: sum(c.stages, (t) => t.wait),
    parts: wait(c, "Parts") ?? 0,
    warranty: wait(c, "Warranty") ?? 0,
    handover: wait(c, "Handover") ?? wait(c, "Resolution") ?? 0,
    complaint: +!!c.issue,
    repeat: c.repeat,
    extra: Math.max(0, c.contacts - 1),
    expedite: s.expedite,
    nps: c.nps ?? null,
    csat: c.csat ?? null,
    minutes: 18 + Math.max(0, c.contacts - 1) * 8 + 6 * Number(c.repair),
    applied: 0,
    prompt: 0,
    removedHours: 0,
    shockHours: 0,
  };
}
function replay(c, r, i, a, shift) {
  const l = trace(c),
    z = {
      ...r,
      period: "Simulated post",
      closedDay: iso(stamp(r.closedDay) + shift),
    };
  // Matched shocks for both arms. Only pilot rows receive the intervention.
  const shock = c.repair ? a.externalHours : 0;
  z.shockHours = shock;
  z.hours += shock;
  z.waiting += shock;
  z.parts += shock;
  const eligible = [
    expensive(c),
    c.repeat === 1 || r.warranty > 4 || c.symptom === "Vertical line",
    r.extra > 0 || r.handover > 6 || c.owner === "Unassigned",
  ][i];
  if (r.arm === "Pilot" && eligible && draw(r.id, "adopt" + i) < a.adoption) {
    z.applied = 1;
    const key = ["parts", "warranty", "handover"][i],
      floor = i === 0 ? Math.max(a.waitCap, l.stockHours || 0) : a.waitCap;
    const cut = Math.max(0, r[key] - floor);
    z[key] -= cut;
    z.waiting -= cut;
    z.hours -= cut;
    z.removedHours = cut;
    if (i === 0 && z.parts < 24) z.expedite = 0;
    if (i === 1 && r.repeat && draw(c.id, "QA") < 72) z.repeat = 0;
    if (draw(c.id, "callback") < a.callbacks) {
      z.prompt = 1;
      z.extra = Math.max(0, z.extra - (i === 2 ? 2 : 1));
    }
    if (
      (i === 0 && c.issue === "Parts delay" && z.parts < 24) ||
      (i === 1 && c.issue === "Repeat repair" && !z.repeat) ||
      (i === 2 && c.issue === "Missed updates" && z.prompt)
    )
      z.complaint = 0;
    z.minutes +=
      a.reviewMinutes + 2 * z.prompt - a.caseMinutes * (r.extra - z.extra);
    z.minutes = Math.max(5, z.minutes);
  }
  const improved =
    z.extra < r.extra || z.repeat < r.repeat || z.hours < r.hours - 12;
  const harm = z.hours > r.limit && r.hours <= r.limit;
  const response = harm ? -1 : improved ? 1 : 0;
  if (r.nps != null) z.nps = Math.max(0, Math.min(10, r.nps + 2 * response));
  if (r.csat != null) z.csat = Math.max(1, Math.min(5, r.csat + response));
  return z;
}
const subset = (a, k) =>
  k === "repair"
    ? a.filter((c) => c.repair)
    : k
      ? a.filter((c) => Number.isFinite(c[k]))
      : a;
export function simulate(p, b, x, t, changes = {}) {
  const i = x.i,
    a = { ...defaults(i), ...changes },
    e = analysis(p, b, x),
    days = (p.end - p.start) / day,
    shift = (days + 14) * day;
  const pre = e.pool.map((c) =>
    before(
      c,
      i,
      Number(c.center.split("-").pop()) % 2 ? "Pilot" : "Comparison",
    ),
  );
  const after = pre.map((r, j) => replay(e.pool[j], r, i, a, shift));
  const arms = ["Pilot", "Comparison"].flatMap((k) =>
    [pre, after].map((g) => g.filter((r) => r.arm === k)),
  );
  const [base, post, control, controlPost] = arms;
  const definitions = [
    ["NPS", "pts", loyalty, "nps", t[0], 1, "Survey"],
    ["CSAT", "%", satisfaction, "csat", t[1], 1, "Survey"],
    [
      "Complaint rate",
      "%",
      (r) => rate(r, (c) => c.complaint),
      null,
      -5,
      -1,
      "VOC",
    ],
    [
      "Repeat contact",
      "%",
      (r) => rate(r, (c) => c.extra > 0),
      null,
      -8,
      -1,
      "VOC",
    ],
    [
      "Repair turnaround",
      "h",
      (r) => mean(r, (c) => c.hours),
      "repair",
      -6,
      -1,
      "Cases",
    ],
    [
      i === 0 ? "Mobile ≤72h" : "SLA compliance",
      "%",
      (r) => rate(r, (c) => c.hours <= c.limit),
      null,
      i === 0 ? t[3] : 90,
      1,
      "Cases",
    ],
    [
      "Waiting time",
      "h",
      (r) => mean(r, (c) => c.waiting),
      null,
      -5,
      -1,
      "Stages",
    ],
    [
      "Repeat repair",
      "%",
      (r) => rate(r, (c) => c.repeat),
      "repair",
      -3,
      -1,
      "Cases",
    ],
    [
      "Staff productivity",
      "cases/h",
      (r) => (r.length ? (60 * r.length) / sum(r, (c) => c.minutes) : null),
      null,
      0.1,
      1,
      "Work estimate",
    ],
  ];
  const metrics = definitions.map(
    ([name, unit, calc, filter, target, dir, source], k) => {
      const sets = arms.map((g) => subset(g, filter)),
        [v, w, u, z] = sets.map(calc),
        change = delta(w, v),
        ctrl = delta(z, u);
      const goal = [0, 1, 5].includes(k)
        ? target
        : v == null
          ? null
          : Math.max(0, v + target);
      return {
        name,
        unit,
        source,
        base: v,
        post: w,
        goal,
        change,
        variance: delta(w, goal),
        control: u,
        controlPost: z,
        adjusted: delta(change, ctrl),
        direction: dir,
        n: sets[0].length,
        cn: sets[2].length,
        filter,
      };
    },
  );
  const annual = 365 / days,
    expenses = [
      ["Extra contacts", "extra", a.contactPHP],
      ["Repeat repair", "repeat", a.repairPHP],
      ["Expedited freight", "expedite", a.logisticsPHP],
    ].map(([name, key, price]) => {
      const [v, w, u, z] = arms.map((g) => sum(g, (c) => c[key]));
      const cash = (v - w) * price;
      return {
        name,
        key,
        price,
        base: v,
        post: w,
        control: u,
        controlPost: z,
        cash,
        annual: cash * annual,
      };
    });
  const cash = sum(expenses, (r) => r.cash),
    gross = cash * annual,
    recurring = 12 * a.monthlyPHP,
    cost = a.setupPHP + recurring,
    net = base.length ? gross - cost : null,
    roi = base.length ? pct(net, cost) : null,
    payback =
      gross > recurring ? (12 * a.setupPHP) / (gross - recurring) : null;
  const capacity =
    (sum(base, (c) => c.minutes) - sum(post, (c) => c.minutes)) / 60;
  const main = metrics[metricKey[i]],
    coverage = post.filter((c) => c.applied),
    small =
      Math.min(base.length, control.length) < 20 ||
      metrics[1].n < 10 ||
      main.adjusted == null;
  const decision = small
    ? "Hold"
    : !coverage.length ||
        main.adjusted * main.direction <= 0 ||
        metrics[1].change < 0 ||
        net <= 0
      ? "Discontinue"
      : main.variance * main.direction < 0 ||
          metrics[1].change <= 0 ||
          metrics[8].change < 0
        ? "Modify"
        : "Scale";
  const reason = small
    ? "Sample gate not met"
    : !coverage.length
      ? "No eligible cases reached"
      : main.adjusted * main.direction <= 0
        ? "No comparative gain"
        : metrics[1].change < 0
          ? "CSAT deteriorated"
          : net <= 0
            ? "First-year cash does not cover cost"
            : main.variance * main.direction < 0
              ? "Primary target missed"
              : metrics[1].change <= 0
                ? "No CSAT gain"
                : metrics[8].change < 0
                  ? "Productivity declined"
                  : "Pilot gates met";
  return {
    a,
    e,
    days,
    residual: e.late.filter((c) => c.age - (wait(c, "Parts") || 0) > 72),
    withoutFreight: base.length ? net - expenses[2].annual : null,
    required:
      i === 0 && base.length
        ? Math.max(
            0,
            Math.ceil((base.length * t[3]) / 100) -
              post.filter((c) => c.hours <= 72).length,
          )
        : null,
    pre,
    after,
    arms,
    metrics,
    expenses,
    cash,
    gross,
    net,
    cost,
    recurring,
    roi,
    payback,
    capacity,
    main,
    decision,
    reason,
    coverage,
    annual,
    id: IDs[i],
    i,
    basePeriod: iso(p.start) + " – " + iso(p.end - day),
    postPeriod: iso(p.start + shift) + " – " + iso(p.end - day + shift),
  };
}
export function trustRows(m, k, g = 0) {
  const ids = new Set(subset(m.arms[g], m.metrics[k].filter).map((r) => r.id));
  return m.e.pool.filter((c) => ids.has(c.id));
}
export function ledger(m) {
  return m.e.pool.map((c) => ({ initiative: m.id, ...trace(c) }));
}
export const listData = (m) =>
  [...m.pre, ...m.after].map((c) => ({
    ...c,
    scenario: "Synthetic",
    slaMet: Number(c.hours <= c.limit),
  }));
