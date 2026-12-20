import test from "node:test";
import assert from "node:assert/strict";
import db from "../data/demo.json" with { type: "json" };
import {
  initial,
  scope,
  join,
  day,
  period,
  score,
  programs,
  alerts,
  loyalty,
  satisfaction,
  pct,
  roi,
  stamp,
  groups,
} from "../src/lib/engine.js";
import { validate, normalize, pii } from "../src/lib/io.js";
import { makeReport, initHQ, initIT } from "../src/lib/brief.js";
const a = join(db),
  [p, b] = scope(a, initial);
test("original coverage and referential integrity", () => {
  assert.equal(a.length, 3600);
  assert.equal(db.Partners.length, 20);
  assert.deepEqual(validate(db).errors, []);
});
test("equal adjacent windows / distinct dates", () => {
  assert.equal(b.end, p.start);
  assert.equal(p.end - p.start, b.end - b.start);
  assert.equal(p.end - p.start, 30 * day);
  assert.equal(p.opened.length, 296);
  assert.equal(p.closed.length, 291);
  assert.equal(p.open.length, 24);
  assert.equal(
    p.open.length,
    b.open.length + p.opened.length - p.closed.length,
  );
});
test("all headline denominators", () => {
  assert.deepEqual(
    p.sets.map((a) => a.length),
    [203, 204, 291, 154, 9],
  );
  assert.deepEqual(
    p.values.map((x) => x.toFixed(1)),
    ["53.7", "82.4", "46.4", "59.1", "9.0"],
  );
});
test("missing is neither detractor nor unsatisfied", () => {
  const g = [
    { nps: 9, csat: 5 },
    { nps: 8 },
    { nps: 6, csat: 2 },
    { nps: null, csat: null },
  ];
  assert.equal(loyalty(g), 0);
  assert.equal(satisfaction(g), 50);
  assert.equal(loyalty([{ nps: 0 }]), -100);
  assert.equal(pct(0, 0), null);
  assert.equal(satisfaction([]), null);
});
test("risk has no future outcome or event fields", () => {
  for (const c of b.open) {
    assert.equal(c.cost, null);
    assert.equal(c.nps, null);
    assert.equal(c.resolved, null);
    assert.ok(c.events.every((v) => stamp(v.time) < b.end));
    assert.ok(c.stages.every((s) => stamp(s.finish) <= b.end));
    assert.ok(!c.warranty || stamp(c.warranty.decision) < b.end);
  }
});
test("score capped and driver aware", () => {
  const r = score({
    left: -1,
    stage: "Parts",
    escalation: true,
    contacts: 3,
    owner: "Unassigned",
  });
  assert.equal(r.points, 100);
  assert.equal(r.manage, true);
  assert.equal(score({ left: 24 }).points, 25);
});
test("72 hours inclusive and +1 second outside", () => {
  const c = {
    ...a[0],
    start: p.start,
    end: p.start + 3 * day,
    repair: true,
    division: "Mobile",
  };
  assert.equal(
    period([c, { ...c, end: c.end + 1000 }], p.start, p.end).values[3],
    50,
  );
});
test("VOC counts reconcile at distinct grains", () => {
  assert.equal(p.voc.length, 472);
  assert.equal(p.complaints.length, 150);
  assert.equal(new Set(p.complaints.map((x) => x.id)).size, 150);
  assert.equal(
    groups(p.complaints, (c) => c.issue).flatMap((x) => x[1]).length,
    150,
  );
  const pr = programs(p, b);
  assert.deepEqual(
    pr.map((x) => x.rows.length),
    [63, 59, 80],
  );
  assert.equal(
    pr[0].rows.filter((c) =>
      c.stages.some((s) => s.stage === "Parts" && s.wait >= 24),
    ).length,
    55,
  );
});
test("small signal suppression", () => {
  assert.ok(alerts(p, b).length);
  assert.equal(alerts({ complaints: p.complaints.slice(0, 4) }, b).length, 0);
});
test("all filter dimensions intersect", () => {
  const v = p.closed[0],
    f = { ...initial };
  for (const k of Object.keys(f).slice(2)) f[k] = v[k];
  let [x] = scope(a, f);
  assert.ok(x.closed.some((c) => c.id === v.id));
  assert.ok(
    x.closed.every((c) =>
      Object.keys(f)
        .slice(2)
        .every((k) => c[k] === f[k]),
    ),
  );
  assert.deepEqual(scope(a, { ...initial, region: "absent" })[0].values, [
    null,
    null,
    null,
    null,
    0,
  ]);
});
test("import dates, duplicate handling, chronology, PII and formula-like values", () => {
  assert.equal(normalize("2/29/2024"), "2024-02-29T00:00");
  assert.equal(normalize("2026-02-29"), "");
  assert.ok(pii("test@example.com"));
  let row = { ...db.Cases[0], owner: "=SUM(1)", due: "2020-12-01" };
  assert.ok(validate({ Cases: [row, row] }).errors.length >= 5);
});
test("alias and header mappings", () => {
  let r = validate(
    { Cases: [{ ...db.Cases[0], code: "NEW-1", service: "Fix" }] },
    { Cases: { id: "code" } },
    { Fix: "Repair" },
  );
  assert.equal(r.data.Cases[0].id, "NEW-1");
  assert.equal(r.data.Cases[0].service, "Repair");
});
test("annual economics and zero denominators", () => {
  let x = {
    delays: 1,
    delayCost: 100,
    contacts: 0,
    contactCost: 1,
    repairs: 0,
    repairCost: 1,
    hours: 0,
    hourCost: 1,
    setup: 600,
    recurring: 0,
  };
  assert.equal(roi(x).roi, 100);
  assert.equal(roi(x).payback, 6);
  assert.equal(roi({ ...x, setup: 0 }).roi, null);
  assert.equal(roi({ ...x, recurring: 150 }).payback, null);
});
test("seven bilingual reports share the KPI engine", () => {
  for (let i = 0; i < 7; i++)
    for (let k of [true, false]) {
      let r = makeReport(
        p,
        b,
        programs(p, b),
        [60, 85, 65, 85, 5],
        { hq: initHQ(), it: initIT() },
        i,
        k,
        true,
        initial,
      );
      assert.ok(r.some((v) => v.detail.includes("59.1%")));
      assert.ok(
        r.some((v) => v.section === (k ? "핵심 요약" : "Executive summary")),
      );
    }
});

test("Calendar days and case timestamps use a browser-independent UTC axis", () => {
  assert.equal(stamp("2026-11-01"), Date.UTC(2026, 10, 1));
  assert.equal(stamp("2026-11-01T09:05"), Date.UTC(2026, 10, 1, 9, 5));
  assert.equal(stamp("2026-11-01T09:05:42"), Date.UTC(2026, 10, 1, 9, 5, 42));
  assert.equal(stamp("2026-11-01 09:05"), stamp("2026-11-01T09:05"));
  assert.equal(stamp("2026-11-02") - stamp("2026-11-01"), day);
  assert.equal(stamp("2028-03-01") - stamp("2028-02-28"), 2 * day);
  assert.equal(normalize("2026-02-29"), "");
  assert.ok(Number.isNaN(stamp("")) && Number.isNaN(stamp(null)));
});
test("Strict WebKit-style parsing still generates the same initiatives and dates", (t) => {
  const original = Date.parse;
  t.mock.method(Date, "parse", (s) => {
    assert.match(s, /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/);
    return original(s);
  });
  const [current, previous] = scope(join(db), initial);
  assert.deepEqual(current.values, p.values);
  assert.deepEqual(programs(current, previous).map(x => x.due), [
    "2026-12-02", "2026-12-05", "2026-12-01",
  ]);
});

