import data from "../data/demo.json" with { type: "json" };
import Papa from "papaparse";
import fs from "node:fs";
import { join, scope, initial, programs, targets } from "../src/lib/engine.js";
import { simulate, ledger, listData } from "../src/lib/impact.js";
import {
  briefing,
  progress,
  hypotheses,
  intervention,
} from "../src/lib/cases.js";
const [p, b] = scope(join(data), initial);
const root = "data/pilot/";
fs.mkdirSync(root, { recursive: true });
const sets = {};
function append(k, rows) {
  (sets[k] ??= []).push(...rows);
}
for (const x of programs(p, b)) {
  const m = simulate(p, b, x, targets);
  const initiative = m.id,
    key = { initiative, basePeriod: m.basePeriod, postPeriod: m.postPeriod };
  append("paired-records", listData(m));
  append("supplemental-ledger", ledger(m));
  append(
    "scorecard",
    m.metrics.map(({ filter, ...r }) => ({ ...key, ...r })),
  );
  append("assumptions", [{ ...key, ...m.a }]);
  append(
    "costs",
    m.expenses.map((r) => ({ ...key, ...r })),
  );
  append(
    "checks",
    hypotheses(m, x).map((r) => ({
      ...key,
      topic: r.topic,
      ...intervention(m, r.topic),
      predicate: r.predicate,
      source: r.addon ? "Synthetic ledger" : "V2",
      support: r.yes.length,
      against: r.no.length,
      unknown: r.unknown,
      reviewer: r.owner,
      validation: r.verify,
      supportIds: r.yes.map((c) => c.id).join("|"),
      againstIds: r.no.map((c) => c.id).join("|"),
    })),
  );
  for (const [scenario, changes] of [
    ["Base", {}],
    ["Failed adoption", { adoption: 0 }],
    ["Disruption", { externalHours: 18 }],
    [
      "Revision",
      {
        adoption: 100,
        waitCap: [8, 2, 3][m.i],
        callbacks: 100,
        reviewMinutes: 1,
      },
    ],
  ]) {
    const r = simulate(p, b, x, targets, changes);
    append("scenarios", [
      {
        ...key,
        scenario,
        pilotN: r.arms[0].length,
        controlN: r.arms[2].length,
        reached: r.coverage.length,
        measure: r.main.name,
        goal: r.main.goal,
        before: r.main.base,
        after: r.main.post,
        adjusted: r.main.adjusted,
        CSATpp: r.metrics[1].change,
        capacityH: r.capacity,
        gross: r.gross,
        yearOneCost: r.cost,
        net: r.net,
        roi: r.roi,
        payback: r.payback,
        decision: r.decision,
        reason: r.reason,
      },
    ]);
  }
  for (const lang of ["ko", "en"])
    append(
      "briefs",
      briefing(m, x, progress({}, m.i), lang).map((v) => ({
        initiative,
        lang,
        ...v,
      })),
    );
}
for (const [k, rows] of Object.entries(sets))
  fs.writeFileSync(root + k + ".csv", "\ufeff" + Papa.unparse(rows));
