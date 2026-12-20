import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import crypto from "node:crypto";
import data from "../data/demo.json" with { type: "json" };
import {
  join,
  scope,
  initial,
  programs,
  targets,
  stamp,
  day,
} from "../src/lib/engine.js";
import {
  simulate,
  trustRows,
  trace,
  wait,
  ledger,
  listData,
} from "../src/lib/impact.js";
import { hypotheses, briefing, progress } from "../src/lib/cases.js";
const rows = join(data),
  [p, b] = scope(rows, initial),
  pr = programs(p, b);
const run = (i, v) => simulate(p, b, pr[i], targets, v);
const cases = pr.map((_, i) => run(i)),
  m = cases[0];
test("V2 dataset retained byte for byte", () =>
  assert.equal(
    crypto
      .createHash("sha256")
      .update(fs.readFileSync("data/demo.json"))
      .digest("hex"),
    "6c262a768101c0b0db5fc0dbbf1501192d37348333d55a98abf786ff9010b5f7",
  ));
test("full cohort and complaint population are distinct", () => {
  const e = m.e;
  assert.deepEqual(
    [
      e.mobile.length,
      e.late.length,
      e.long.length,
      e.cur.length,
      e.prior.length,
      e.growth,
      e.cost,
      m.residual.length,
    ],
    [154, 63, 55, 74, 37, 100, 231384, 10],
  );
  assert.equal(e.process, 1);
  assert.equal(e.wait.toFixed(2), "34.25");
});
test("addendum timestamps and durations fit inside the existing wait", () => {
  for (const c of p.closed.filter((r) => r.repair)) {
    const z = trace(c);
    assert.ok(z.ordered <= z.approved && z.approved <= z.dispatched);
    assert.ok(z.orderToDispatch <= wait(c, "Parts"));
    assert.deepEqual(trace(c), z);
  }
});
test("paired records have equal windows, stable IDs and valid clocks", () => {
  for (const g of cases) {
    assert.equal(g.pre.length, g.after.length);
    assert.equal(ledger(g).length, g.pre.length);
    assert.equal(listData(g).length, 2 * g.pre.length);
    for (const [j, r] of g.after.entries()) {
      const v = g.pre[j];
      assert.equal(
        stamp(r.closedDay) - stamp(v.closedDay),
        (g.days + 14) * day,
      );
      assert.equal(r.id, v.id);
      assert.equal(v.arm, r.arm);
      assert.ok(r.waiting >= 0 && r.waiting <= r.hours);
      assert.equal(r.hours, v.hours + r.shockHours - r.removedHours);
      assert.equal(r.nps == null, v.nps == null);
      assert.equal(r.csat == null, v.csat == null);
      if (r.arm === "Comparison") assert.equal(r.applied, 0);
    }
  }
});
test("all hypothesis populations reconcile", () =>
  cases.forEach((g, i) =>
    hypotheses(g, pr[i]).forEach((h) =>
      assert.equal(h.yes.length + h.no.length + h.unknown, pr[i].rows.length),
    ),
  ));
test("metric drill-downs reproduce sample sizes", () =>
  cases.forEach((g) =>
    g.metrics.forEach((r, i) => {
      assert.equal(trustRows(g, i).length, r.n);
      assert.equal(trustRows(g, i, 2).length, r.cn);
    }),
  ));
test("RP pilot calculation from individual records", () => {
  assert.deepEqual(
    m.arms.map((g) => g.length),
    [71, 71, 83, 83],
  );
  assert.equal(m.main.base, 4200 / 71);
  assert.equal(m.main.post, 5400 / 71);
  assert.equal(m.required, 7);
  assert.equal(m.metrics[1].n, 48);
  assert.equal(m.decision, "Modify");
});
test("capacity excluded, cost units independent and forecast reconciled", () => {
  assert.equal(m.cash, 13 * 65 + 11 * 440);
  assert.equal(m.net, 33767.5);
  assert.ok(
    Math.abs(run(0, { logisticsPHP: 0 }).net - m.withoutFreight) < 1e-8,
  );
  assert.equal(m.withoutFreight.toFixed(2), "-25119.17");
  assert.equal(run(0, { caseMinutes: 1 }).net, m.net);
  assert.equal(run(0, { setupPHP: 0, monthlyPHP: 0 }).roi, null);
});
test("zero uptake kills returns and no proxy benefit is claimed", () => {
  for (let i = 0; i < 3; i++) {
    const g = run(i, { adoption: 0 });
    assert.equal(g.cash, 0);
    assert.equal(g.payback, null);
    assert.equal(g.main.change, 0);
    assert.equal(g.decision, "Discontinue");
  }
});
test("shared shock changes comparison and adjusted change", () => {
  const g = run(0, { externalHours: 18 });
  assert.ok(g.main.controlPost < g.main.control);
  assert.notEqual(g.main.change, g.main.adjusted);
  assert.equal(
    g.main.adjusted,
    g.main.change - (g.main.controlPost - g.main.control),
  );
});
test("no control group and empty selection hold decision", () => {
  for (const center of ["SYN-01", "None"]) {
    let [q, r] = scope(rows, { ...initial, center }),
      g = simulate(q, r, programs(q, r)[0], targets);
    assert.equal(g.decision, "Hold");
    assert.equal(g.main.adjusted, null);
    if (!g.pre.length) assert.equal(g.net, null);
  }
});
test("both management outputs reflect scenario updates", () =>
  cases.forEach((g, i) =>
    ["ko", "en"].forEach((lang) => {
      let out = briefing(g, pr[i], progress({}, i), lang)
        .map((v) => v.text)
        .join(" ");
      assert.ok(out.includes(g.main.post.toFixed(1)));
      assert.ok(out.includes(g.basePeriod));
      assert.ok(out.includes(g.postPeriod));
    }),
  ));

import { intervention, design } from "../src/lib/cases.js";
test("Every investigation links to a proposed control, owner, AI suggestion and a real scorecard goal", () => {
  let count = 0;
  for (const model of cases) {
    for (const h of hypotheses(model, pr[model.i])) {
      const a = intervention(model, h.topic);
      const step = design[model.i].find((s) => s[0] === a.step);
      assert.equal(a.initiative, model.id);
      assert.equal(a.owner, step[3]);
      assert.equal(a.intervention, step[2]);
      assert.equal(a.control, step[4]);
      assert.ok(a.proposedAI.length > 15);
      const k = model.metrics.find((k) => k.name === a.kpi);
      assert.equal(k.goal, a.goal);
      assert.equal(k.unit, a.unit);
      assert.equal(k.direction > 0 ? "≥" : "≤", a.direction);
      count++;
    }
  }
  assert.equal(count, 15);
});
test("Targets in the investigation change with the selected scenario", () => {
  const revised = simulate(p, b, pr[0], [...targets.slice(0, 3), 88, 5]);
  assert.equal(intervention(revised, "Dispatch").goal, 88);
  assert.notEqual(intervention(m, "Dispatch").goal, 88);
});
