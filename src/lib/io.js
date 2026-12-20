import Papa from "papaparse";
import { stamp, iso } from "./engine";
export const fields = {
  Cases:
    "id model center service opened due resolved owner symptom repeat fcr escalated cost source",
  Products: "model division category series",
  Partners: "center region",
  VOC: "vocId id time channel language issue complaint sentiment text",
  Stages: "id stage begin finish wait",
  Warranty: "id decision result reason",
  Surveys: "id nps csat",
};
export const names = Object.keys(fields);
const required = {
  Cases: "id model center service opened due",
  Products: "model division",
  Partners: "center region",
  VOC: "vocId id time channel issue complaint",
  Stages: "id stage begin finish wait",
  Warranty: "id decision result",
  Surveys: "id",
};
export const cols = (k) => fields[k].split(" ");
const limits = {
  nps: 10,
  csat: 5,
  fcr: 1,
  repeat: 1,
  complaint: 1,
  cost: 1e9,
  wait: 1e6,
};
const dates = [
  "opened",
  "due",
  "resolved",
  "escalated",
  "decision",
  "time",
  "begin",
  "finish",
];
export const pii = (v) =>
  /@|(?:\d[ ().+-]*){10,}|\b(imei|passport|mobile number|address:)\b/i.test(v);
export function normalize(v) {
  if (typeof v === "number" && v > 20000 && v < 90000)
    return new Date(Math.round((v - 25569) * 1440) * 60000)
      .toISOString()
      .slice(0, 16);
  let s = String(v).trim().replace(" ", "T"),
    m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(.*)$/);
  if (m)
    s = m[3] + "-" + m[1].padStart(2, "0") + "-" + m[2].padStart(2, "0") + m[4];
  if (/^\d{4}-\d\d-\d\d$/.test(s)) s += "T00:00";
  if (
    !/^\d{4}-\d\d-\d\dT\d\d:\d\d(:\d\d)?$/.test(s) ||
    !Number.isFinite(stamp(s)) ||
    new Date(stamp(s)).toISOString().slice(0, s.length) !== s
  )
    return "";
  return s;
}
export function validate(raw, maps = {}, aliases = {}) {
  const data = {},
    errors = [];
  for (const k of names) {
    const seen = new Set();
    data[k] = (raw[k] || []).map((record, i) => {
      let x = {},
        bad = (error) => errors.push({ table: k, row: i + 2, error });
      for (const f of cols(k)) {
        let value = record[maps[k]?.[f] ?? f] ?? "";
        if (typeof value === "string") value = value.trim();
        if (value === "" || value === null) {
          if (required[k].split(" ").includes(f)) bad("Missing " + f);
          x[f] = f === "owner" ? "Unassigned" : null;
          continue;
        }
        if (dates.includes(f)) {
          x[f] = normalize(value);
          if (!x[f]) bad("Invalid local time " + f);
        } else if (Object.hasOwn(limits, f)) {
          let n = Number(value);
          if (
            !Number.isFinite(n) ||
            n < (f === "csat" ? 1 : 0) ||
            n > limits[f] ||
            (!["cost", "wait"].includes(f) && !Number.isInteger(n))
          )
            bad("Invalid " + f);
          x[f] = n;
        } else {
          let val = String(value);
          if (["issue", "service", "division", "channel", "stage"].includes(f))
            val = Object.hasOwn(aliases, val) ? String(aliases[val]) : val;
          if (
            pii(val) ||
            val.length > (f === "text" ? 1200 : 100) ||
            /^[=+\-@]/.test(val)
          )
            bad("Unsafe or sensitive field " + f);
          x[f] = val;
        }
      }
      const key =
        k === "Products"
          ? x.model
          : k === "Partners"
            ? x.center
            : k === "Stages"
              ? x.id + "|" + x.begin
              : k === "VOC"
                ? x.vocId
                : x.id;
      if (seen.has(key)) bad("Duplicate identifier or stage start");
      seen.add(key);
      if (
        k === "Cases" &&
        (stamp(x.opened) > stamp(x.resolved) ||
          stamp(x.due) < stamp(x.opened) ||
          stamp(x.escalated) < stamp(x.opened) ||
          stamp(x.escalated) > stamp(x.resolved) ||
          (!x.resolved && x.fcr != null))
      )
        bad("Inconsistent case chronology or outcome");
      return x;
    });
  }
  if (!data.Cases.length)
    errors.push({ table: "Cases", row: 1, error: "Cases required" });
  const index = (a, f) => new Map(a.map((x) => [x[f], x])),
    cases = index(data.Cases, "id"),
    products = index(data.Products, "model"),
    partners = index(data.Partners, "center"),
    last = new Map();
  for (const k of names)
    data[k].forEach((x, i) => {
      let c = cases.get(x.id),
        bad = (error) => errors.push({ table: k, row: i + 2, error });
      if (k === "Cases") {
        if (
          (products.size && !products.has(x.model)) ||
          (partners.size && !partners.has(x.center))
        )
          bad("Missing dimension key");
        return;
      }
      if (["Partners", "Products"].includes(k)) return;
      if (!c) return bad("Unknown case reference");
      if (k === "Surveys" && !c.resolved) bad("Survey on unresolved case");
      for (let f of ["begin", "finish", "time", "decision"])
        if (stamp(x[f]) < stamp(c.opened) || stamp(x[f]) > stamp(c.resolved))
          bad("Outside case window");
      if (k === "Stages") {
        if (
          x.wait > (stamp(x.finish) - stamp(x.begin)) / 36e5 ||
          stamp(x.begin) < last.get(x.id)
        )
          bad("Wait exceeds duration or stages overlap / out of order");
        last.set(x.id, stamp(x.finish));
      }
    });
  return { data, errors };
}
export function download(filename, body, type = "text/csv;charset=utf-8") {
  let a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([body], { type }));
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
export const csv = (name, rows) =>
  download(
    name + ".csv",
    "\ufeff" + Papa.unparse(rows, { escapeFormulae: true }),
  );
export async function excel(name, tables) {
  const { default: Excel } = await import("exceljs"),
    book = new Excel.Workbook();
  for (const [k, a] of Object.entries(tables)) {
    if (!a.length) continue;
    const sh = book.addWorksheet(k),
      keys = Object.keys(a[0]);
    sh.columns = keys.map((x) => ({
      header: x,
      key: x,
      width: Math.min(
        64,
        Math.max(16, ...a.slice(0, 80).map((r) => String(r[x]).length + 2)),
      ),
    }));
    sh.addRows(a);
    if (["Korean", "English"].includes(k)) {
      sh.getColumn(1).width = 35;
      sh.getColumn(2).width = 88;
      sh.eachRow((r) => {
        r.alignment = { vertical: "middle", wrapText: true };
        r.height = r.number === 1 ? 22 : 54;
      });
    }
    sh.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
    sh.getRow(1).fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF142747" },
    };
    sh.views = [{ state: "frozen", ySplit: 1 }];
    sh.autoFilter = {
      from: { row: 1, column: 1 },
      to: { row: 1, column: keys.length },
    };
  }
  download(
    name + ".xlsx",
    await book.xlsx.writeBuffer(),
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  );
}
export async function readFile(file, sheet) {
  if (file.size > 8e6) throw Error("File exceeds 8 MB");
  let tables = {};
  if (/\.csv$/i.test(file.name)) {
    const r = Papa.parse(await file.text(), {
      header: true,
      skipEmptyLines: "greedy",
    });
    if (r.errors.length || r.meta.renamedHeaders)
      throw Error("Check CSV quoting, headers and column counts");
    tables[sheet] = r.data;
  } else if (/\.xlsx$/i.test(file.name)) {
    const buf = await file.arrayBuffer(),
      v = new DataView(buf);
    let bytes = 0;
    for (let i = 0; i < v.byteLength - 46; i++)
      if (v.getUint32(i, true) === 0x02014b50) {
        bytes += v.getUint32(i + 24, true);
        if (bytes > 60e6) throw Error("Workbook expands beyond 60 MB");
      }
    const { default: Excel } = await import("exceljs"),
      book = new Excel.Workbook();
    await book.xlsx.load(buf);
    for (const s of book.worksheets) {
      if (s.rowCount > 30001 || s.columnCount > 80)
        throw Error("Workbook dimensions exceed limits");
      const name =
        names.find((x) => x.toLowerCase() === s.name.toLowerCase()) ||
        (book.worksheets.length === 1 ? sheet : null);
      if (!name) throw Error("Unknown worksheet. Use template names.");
      const h = s.getRow(1).values.slice(1);
      if (new Set(h).size !== h.length) throw Error("Duplicate columns");
      const rows = [];
      s.eachRow((r, i) => {
        if (i === 1) return;
        rows.push(
          Object.fromEntries(
            h.map((key, j) => {
              let t = r.getCell(j + 1).value;
              if (t instanceof Date) t = t.toISOString().slice(0, 16);
              if (t && typeof t === "object")
                throw Error("Use plain values only");
              return [key, t];
            }),
          ),
        );
      });
      tables[name] = rows;
    }
  } else throw Error("CSV or XLSX required");
  for (const a of Object.values(tables))
    if (!a.length || a.length > 30000 || Object.keys(a[0]).length > 80)
      throw Error("Use 1–30,000 data rows and ≤80 columns");
  return tables;
}
