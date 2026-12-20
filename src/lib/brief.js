import { iso, day, titles } from "./engine";
export const reportNames = [
  "Weekly CS Executive Report",
  "Monthly Performance Review",
  "VOC Trend Report",
  "Operational Risk Report",
  "IT-VOC Escalation Report",
  "Strategic Innovation Update",
  "HQ / RHQ Management Briefing",
];
const krNames = [
  "주간 고객서비스 경영 보고",
  "월간 성과 검토",
  "고객의 소리 동향 분석",
  "운영 리스크 보고",
  "IT 개선 요청 및 주요 현안",
  "전략 과제 추진 현황",
  "본사·지역총괄 경영 보고",
];
export const initIT = () =>
  [
    "Status synchronization failure",
    "Duplicate repair records",
    "Incorrect SLA calculation",
    "Delayed cross-system updates",
    "Inconsistent warranty information",
    "Reporting discrepancy",
  ].map((issue, i) => ({
    id: "IT-0" + (i + 1),
    issue,
    system: ["Demo case hub", "Demo workshop", "Demo KPI engine"][i % 3],
    process: [
      "Case routing",
      "Repair booking",
      "Deadline review",
      "Handover",
      "Coverage review",
      "Reporting",
    ][i],
    impact: [
      "Conflicting updates",
      "Inflated backlog",
      "Wrong priority",
      "Missed callbacks",
      "Rework on quotes",
      "Conflicting KPIs",
    ][i],
    recurrences: String(8 - i),
    severity: i < 3 ? "High" : "Medium",
    owner: ["Integration team", "Service IT", "Analytics"][i % 3],
    opened: "2026-11-" + (12 + i),
    due: "2026-12-0" + (i + 2),
    coordination: "Triage",
    cause: "Investigating",
    enhancement: [
      "Reconcile event versions",
      "Enforce unique keys",
      "Test time boundaries",
      "Monitor queue lag",
      "Compare policy versions",
      "Align date basis",
    ][i],
    uat: "Pending",
    implementation: "Planned",
    validation: "Unmeasured",
    closed: "",
  }));
export const initHQ = () =>
  [
    "Management request",
    "Regional initiative",
    "HQ instruction",
    "Audit action",
  ].map((type, i) => ({
    id: "HQ-0" + (i + 1),
    type,
    request: [
      "Review parts queues",
      "Compare repeat symptom cases",
      "Pilot callback ownership",
      "Reconcile SLA timestamps",
    ][i],
    owner: [
      "Parts Logistics",
      "Technical Quality",
      "Customer Care",
      "Service IT",
    ][i],
    due: "2026-12-0" + (i + 2),
    blocker: [
      "Stock data",
      "Inspection notes",
      "Staffing",
      "Time zone agreement",
    ][i],
    decision: [
      "Select centers",
      "Assign reviewers",
      "Approve pilot",
      "Approve UAT scope",
    ][i],
    status: "Open",
    evidence: "",
  }));
const ko = {
  Planned: "계획 수립",
  Implemented: "적용 완료",
  "In progress": "진행 중",
  "Rolled back": "원복",
  "Select centers": "대상 센터 선정",
  "Assign reviewers": "검토 담당자 지정",
  "Approve pilot": "시범 운영 승인",
  "Approve UAT scope": "인수 시험 범위 승인",
  "Reconcile event versions": "이벤트 버전 대조",
  "Enforce unique keys": "고유 키 적용",
  "Test time boundaries": "기한 경계값 테스트",
  "Monitor queue lag": "대기열 지연 모니터링",
  "Compare policy versions": "정책 버전 비교",
  "Align date basis": "집계 기준일 통일",
  "Parts Logistics": "부품물류팀",
  "Technical Quality": "기술품질팀",
  "Customer Care": "고객지원팀",
  "Service IT": "서비스 IT팀",
  "Integration team": "시스템 연계팀",
  Analytics: "분석팀",
  Identified: "과제 발굴",
  "Under Review": "검토 중",
  Approved: "승인",
  "In Progress": "진행 중",
  Validation: "효과 검증",
  Closed: "종료",
  Open: "미결",
  Pending: "대기",
  Passed: "통과",
  Failed: "미통과",
  High: "높음",
  Medium: "보통",
  Low: "낮음",
};
const korIssues = [
  "상태 동기화 오류",
  "수리 기록 중복",
  "처리 기한 계산 오류",
  "시스템 간 반영 지연",
  "보증 정보 불일치",
  "보고 수치 불일치",
];
const korReq = [
  "부품 배정 대기 현황 확인",
  "동일 증상 재발 사례 비교",
  "고객 회신 담당자 지정 시범 운영",
  "처리 기한 기준 시각 대조",
];
export function makeReport(p, b, pr, t, work, mode, k, demo, filters) {
  const l = (a, b) => (k ? b : a),
    tr = (s) => (k ? ko[s] || s : s),
    pretty = (v, i) =>
      v == null
        ? "—"
        : v.toFixed(i === 4 ? 0 : 1) + ([1, 2, 3].includes(i) ? "%" : ""),
    a = [];
  const add = (x, y) => a.push({ section: x, detail: y });
  const late = p.open.filter((c) => c.left < 0).length,
    top = pr[0],
    count = pr[2].rows.length;
  add(
    l(reportNames[mode], krNames[mode]),
    iso(p.start) +
      " – " +
      iso(p.end - day) +
      " PHT · " +
      (demo
        ? l("Synthetic data · proposed targets", "가상 데이터 · 제안 목표")
        : l("Local data · proposed targets", "로컬 데이터 · 제안 목표")) +
      " · " +
      (Object.keys(filters)
        .filter((x) => !["from", "to", "min"].includes(x) && filters[x])
        .map((x) => filters[x])
        .join(" / ") || l("All segments", "전체")),
  );
  const summary = [
    l(
      p.closed.length + " cases resolved. " + late + " cases remain overdue.",
      p.closed.length +
        "건을 처리했으며 기한이 지난 미결 건은 " +
        late +
        "건입니다.",
    ),
    l(
      top.rows.length +
        " of " +
        top.total.length +
        " mobile repairs exceeded 72 hours.",
      "모바일 수리 " +
        top.total.length +
        "건 중 " +
        top.rows.length +
        "건이 72시간을 초과했습니다.",
    ),
    l(
      p.complaints.length +
        " complaints vs " +
        b.complaints.length +
        " previously. " +
        count +
        " involved further contact.",
      "신규 불만은 " +
        p.complaints.length +
        "건으로 직전 기간은 " +
        b.complaints.length +
        "건이었습니다. 이 중 " +
        count +
        "건에서 재문의가 발생했습니다.",
    ),
    l(
      p.high.length + " high-risk cases. " + late + " overdue.",
      "고위험 미결 " + p.high.length + "건, 기한 초과 " + late + "건입니다.",
    ),
    l(
      "Review unresolved systems requests and UAT gates.",
      "미결 시스템 개선 요청과 사용자 인수 시험 결과를 검토해 주시기 바랍니다.",
    ),
    l(
      "Review pilot progress and authorize the next test.",
      "시범 운영 결과 검증 계획과 다음 단계의 승인을 요청드립니다.",
    ),
    l(
      "Confirm local owners and decisions for outstanding commitments.",
      "본사 및 지역총괄 요청 사항에 대한 현지 담당 부서와 의사결정 일정을 확인해 주시기 바랍니다.",
    ),
  ];
  add(l("Executive summary", "핵심 요약"), summary[mode]);
  titles.forEach((v, i) =>
    add(
      l(
        v,
        [
          "순추천지수",
          "고객만족도",
          "최초 문의 해결률",
          "모바일 72시간 내 수리율",
          "고위험 미결 건수",
        ][i],
      ),
      pretty(p.values[i], i) +
        l(" · target ", " / 목표 ") +
        (i === 4 ? "≤ " : "") +
        pretty(t[i], i) +
        l(" · prior ", " / 직전 기간 ") +
        pretty(b.values[i], i),
    ),
  );
  add(
    l("Business risks", "주요 리스크"),
    l(
      p.open.length +
        " open at cutoff, including " +
        p.high.length +
        " high-risk. " +
        p.complaints.length +
        " new complaints.",
      "기준일 현재 미결 " +
        p.open.length +
        "건 중 고위험 건은 " +
        p.high.length +
        "건입니다. 신규 불만은 " +
        p.complaints.length +
        "건입니다.",
    ),
  );
  if (mode === 2) {
    const counts = new Map();
    p.complaints.forEach((c) =>
      counts.set(c.issue, 1 + (counts.get(c.issue) || 0)),
    );
    const labels = {
      "Parts delay": "부품 지연",
      "Missed updates": "진행 안내 누락",
      "Display symptoms": "화면 이상",
      "Warranty & cost": "보증 및 비용",
      "Repeat repair": "재수리",
      Appointment: "예약 변경",
      "Late delivery": "배송 지연",
    };
    for (const [name, n] of [...counts].sort((a, b) => b[1] - a[1]).slice(0, 3))
      add(
        l(name, labels[name] || name),
        l("Current ", "이번 기간 ") +
          n +
          l(" / previous ", "건 / 직전 기간 ") +
          b.complaints.filter((c) => c.issue === name).length +
          l("", "건"),
      );
  }
  if (mode === 3)
    for (const c of p.high.slice(0, 5))
      add(
        c.id,
        tr(c.owner) +
          " · " +
          l("Risk score ", "위험 점수 ") +
          c.points +
          l(" · due ", " · 처리 기한 ") +
          c.due,
      );
  for (const x of pr) {
    const i = x.i,
      labels = ["모바일 수리 지연", "품질·보증 관련 불만", "반복 문의"],
      cause = [
        "부품 배정 지연 가능성",
        "동일 증상 재발 및 보증 판단 편차 가능성",
        "부서 간 인계 과정에서 안내 누락 가능성",
      ],
      act = [
        "부품 수급과 완료 예정일을 대조하고 일일 배정 회의 시범 운영을 승인해 주시기 바랍니다.",
        "동일 모델의 증상과 보증 판단 근거를 대조할 기술 검토 인력을 지정해 주시기 바랍니다.",
        "인계 시 회신 담당자와 기한을 지정하는 방안의 시범 운영을 승인해 주시기 바랍니다.",
      ];
    add(
      l(x.label, labels[i]),
      x.rows.length +
        " / " +
        x.total.length +
        " · " +
        l(x.phase || "Identified", tr(x.phase || "Identified")) +
        " · " +
        tr(x.owner) +
        " · " +
        x.due,
    );
    if (x.rows.length)
      add(
        l("Hypothesis & decision", "원인 가설 및 요청 사항"),
        l(
          x.driver + " " + x.action + " " + x.decision + ".",
          cause[i] +
            "이 있습니다. " +
            (x.phase
              ? "등록된 조치 및 결재 요청 사항을 확인해 주시기 바랍니다. " +
                x.action +
                " / " +
                x.decision
              : act[i]),
        ),
      );
    if (x.post != null && x.post !== "")
      add(
        l("Simulated pilot", "모의 시범 운영"),
        x.baseline +
          "% → " +
          x.post +
          "% · " +
          l("Target ", "목표 ") +
          x.goal +
          "%",
      );
  }
  if (mode === 4 || mode === 6)
    add(
      l("Register scope", "관리 대장 기준"),
      l(
        "Current planning records across all dates and segments.",
        "기간 및 제품 필터와 별개로 관리 대장의 최신 내용을 표시합니다.",
      ),
    );
  if (mode === 4)
    work.it.forEach((r, i) =>
      add(
        r.id + " · " + r.system,
        l(
          r.issue,
          (r.issue === initIT()[i]?.issue && korIssues[i]) || r.issue,
        ) +
          " · " +
          tr(r.owner) +
          " · " +
          r.due +
          " · UAT " +
          tr(r.uat) +
          " · " +
          tr(r.implementation) +
          " · " +
          tr(r.enhancement),
      ),
    );
  if (mode === 6)
    work.hq.forEach((r, i) =>
      add(
        r.id,
        l(
          r.request,
          (r.request === initHQ()[i]?.request && korReq[i]) || r.request,
        ) +
          " · " +
          tr(r.owner) +
          " · " +
          r.due +
          " · " +
          tr(r.status) +
          " · " +
          tr(r.decision),
      ),
    );
  add(
    l("Scope", "보고 기준"),
    l(
      "Equal preceding window. Associations require verification. No realized savings claimed.",
      "동일 일수의 직전 기간과 비교했습니다. 원인 가설은 추가 검증이 필요하며 실제 절감액은 확정되지 않았습니다.",
    ),
  );
  return a;
}
