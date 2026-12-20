import fs from "node:fs";
import Papa from "papaparse";
import Excel from "exceljs";
const seed = JSON.parse(fs.readFileSync("scripts/seed.json"));
let state = 122580;
const rand = () => (state = (state * 16807) % 2147483647) / 2147483647,
  pick = (a) => a[Math.floor(rand() * a.length)],
  n = (a, b) => Math.floor(rand() * (b - a + 1)) + a;
const data = {
  Cases: [],
  Products: [],
  Partners: [],
  VOC: [],
  Stages: [],
  Warranty: [],
  Surveys: [],
};
const date = (t) => new Date(t * 3600000).toISOString().slice(0, 16);
const end = Date.parse("2026-12-01Z") / 36e5;
const texts = {
  "Parts delay": [
    "Can you confirm when the part will arrive?",
    "Kailan po darating ang piyesa?",
    "May ETA na ba for the parts?",
    "부품 입고 예정일을 알려 주세요.",
  ],
  "Display symptoms": [
    "There is a line across the screen.",
    "May guhit sa aking telepono.",
    "May line na sa screen ko.",
    "화면에 줄이 생겼습니다.",
  ],
  "Missed updates": [
    "I still have no update on the next step.",
    "Wala pa rin akong balita.",
    "Wala pa ring status update.",
    "진행 상황을 안내받지 못했습니다.",
  ],
  "Warranty & cost": [
    "Why was I given a paid quote?",
    "Bakit may bayad ang pag-aayos?",
    "Bakit may fee sa repair?",
    "유상 수리 사유를 설명해 주세요.",
  ],
  "Late delivery": [
    "My delivery date changed again.",
    "Naantala na naman ang padala.",
    "Na-delay ulit ang delivery.",
    "배송이 또 지연됐습니다.",
  ],
  "Repeat repair": [
    "The same issue has returned.",
    "Bumalik ang parehong sira.",
    "Bumalik ang same issue.",
    "동일한 증상이 재발했습니다.",
  ],
  Appointment: [
    "My appointment was moved again.",
    "Napalitan na naman ang araw ng pagpunta.",
    "Na-move ang appointment ko.",
    "방문 일정이 다시 변경됐습니다.",
  ],
  "General support": [
    "Please confirm the next step.",
    "Ano po ang susunod?",
    "Ano po ang next step?",
    "다음 절차가 궁금합니다.",
  ],
};
for (const [id, region, center, division, s, day] of seed) {
  const mobile = division === "Mobile",
    tv = division === "Visual Display",
    category = mobile ? "Phone" : tv ? "TV" : pick(["Washer", "Refrigerator"]),
    series = mobile
      ? "Galaxy " + s
      : tv
        ? "Vision"
        : category === "Washer"
          ? "Wash"
          : "Cool",
    model = series + "-" + pick(["01", "02"]);
  if (!data.Products.some((c) => c.model === model))
    data.Products.push({ model, division, category, series });
  if (!data.Partners.some((c) => c.center === center))
    data.Partners.push({ center, region });
  const current = day >= "2026-11-01",
    start = Date.parse(day) / 36e5 + n(6, 20),
    repair = rand() < 0.66,
    service = repair
      ? "Repair"
      : pick([
          "Remote Service",
          "Online Store Support",
          "Product Delivery",
          "Installation Services",
          "Returns and Cancellations",
          "Samsung Care+",
          "Warranty Support",
        ]),
    ship = service === "Product Delivery";
  const display =
      repair && mobile && rand() < (current && s === "S" ? 0.63 : 0.08),
    repeat = repair && rand() < 0.078,
    parts = repair && rand() < (current ? 0.33 : 0.18),
    miss = rand() < (current ? 0.145 : 0.09),
    denied = repair && rand() < (display ? 0.48 : 0.16),
    late = ship && rand() < 0.5,
    appt = repair && rand() < 0.065;
  const issue = parts
    ? "Parts delay"
    : display
      ? "Display symptoms"
      : repeat
        ? "Repeat repair"
        : denied
          ? "Warranty & cost"
          : late
            ? "Late delivery"
            : appt
              ? "Appointment"
              : miss
                ? "Missed updates"
                : "General support";
  const symptom = display
    ? "Vertical line"
    : repair
      ? pick(["No power", "Intermittent fault", "Unusual noise"])
      : "Service inquiry";
  const complaint = issue !== "General support",
    extra = miss || (parts && rand() < 0.7) || rand() < 0.08;
  const plan = repair
    ? {
        Intake: [1, appt ? 30 : 1],
        Diagnosis: [3, n(1, 5)],
        Warranty: [1, denied ? n(6, 32) : 1],
        Parts: [
          1,
          parts ? n(48, 126) + (region === "Visayas" ? 18 : 0) : n(1, 12),
        ],
        Repair: [n(5, 14), n(1, 8)],
        Handover: [2, extra ? n(12, 40) : n(2, 7)],
      }
    : ship
      ? { Purchase: [1, 1], Delivery: [3, late ? 120 : 22] }
      : service === "Installation Services"
        ? { Support: [1, 3], Installation: [3, miss ? 70 : 23] }
        : { Support: [1, extra ? 16 : 0], Resolution: [1, extra ? 11 : 0] };
  let t = start;
  for (const [stage, [work, wait]] of Object.entries(plan)) {
    const from = t;
    t += work + wait;
    if (from < end)
      data.Stages.push({
        id,
        stage,
        begin: date(from),
        finish: date(Math.min(t, end)),
        wait: Math.min(wait, end - from),
      });
  }
  const closed = t < end,
    contacts = extra ? n(2, 4) : 1,
    owner =
      miss && rand() < 0.25
        ? "Unassigned"
        : parts
          ? "Parts Logistics"
          : display || denied
            ? "Quality & Warranty"
            : repair
              ? "Service Operations"
              : "Customer Care";
  const due = start + (repair ? 72 : ship ? 96 : 48),
    escalated =
      complaint && rand() < 0.24
        ? start + Math.floor((t - start) * 0.7)
        : Infinity;
  data.Cases.push({
    id,
    model,
    center,
    service,
    opened: date(start),
    due: date(due),
    resolved: closed ? date(t) : "",
    owner,
    symptom,
    repeat: +repeat,
    fcr: closed ? +(contacts === 1 && !complaint && !repeat) : "",
    escalated: escalated < end ? date(escalated) : "",
    cost: closed ? (repair ? n(1200, 5800) : 190) + 85 * contacts : "",
    source: "Synthetic",
  });
  if (repair) {
    let decision =
      start +
      Object.values(plan)
        .slice(0, 3)
        .reduce((a, [x, y]) => a + x + y, 0);
    if (decision < end)
      data.Warranty.push({
        id,
        decision: date(decision),
        result: denied ? "Rejected" : "Approved",
        reason: denied
          ? pick([
              "Coverage expired",
              "Impact reported",
              "Missing document",
              "",
            ])
          : "",
      });
  }
  const lang = n(0, 3),
    channel = pick(["Telephone", "Service center", "Live Chat"]);
  for (let k = 0; k < contacts; k++) {
    const lag = parts
      ? 12
      : issue === "Missed updates"
        ? Math.floor((t - start) * 0.52)
        : issue === "Warranty & cost"
          ? Math.floor((t - start) * 0.38)
          : late
            ? 48
            : 0;
    const time = start + lag + Math.floor(((t - start - lag) * k) / contacts);
    if (time < end)
      data.VOC.push({
        vocId: id + "-" + (k + 1),
        id,
        time: date(time),
        channel: k && rand() < 0.42 ? "Telephone" : channel,
        language: ["English", "Filipino", "Taglish", "Korean"][lang],
        issue,
        complaint: +complaint,
        sentiment: complaint
          ? rand() < 0.8
            ? "Negative"
            : "Mixed"
          : "Neutral",
        text: texts[issue][lang],
      });
  }
  const bad = rand() < (parts ? 0.55 : complaint ? 0.31 : 0.055);
  if (closed && rand() < 0.79)
    data.Surveys.push({
      id,
      nps:
        rand() < 0.09 ? "" : bad ? n(0, 6) : rand() < 0.19 ? n(7, 8) : n(9, 10),
      csat: rand() < 0.08 ? "" : bad ? n(1, 3) : n(4, 5),
    });
}
fs.writeFileSync("data/demo.json", JSON.stringify(data));
const book = new Excel.Workbook();
for (const [name, rows] of Object.entries({
  ...data,
  Evidence: JSON.parse(fs.readFileSync("data/evidence.json")),
})) {
  fs.writeFileSync(
    "data/" + name + ".csv",
    "\ufeff" + Papa.unparse(rows, { escapeFormulae: true }),
  );
  if (name !== "Evidence") {
    const sheet = book.addWorksheet(name);
    sheet.addRow(Object.keys(rows[0]));
    sheet.addRows(rows.map((r) => Object.values(r)));
  }
}
await book.xlsx.writeFile("data/demo.xlsx");
