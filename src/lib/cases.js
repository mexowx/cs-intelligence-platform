import { stage, wait, expensive, trace, show, php, signed } from "./impact.js";
import { rate, mean, groups, iso, day } from "./engine.js";
export const design = [
  [
    [
      "Confirm the part",
      "Manual stock checks delay routing.",
      "Reserve available stock against demand. Flag shortages before confirming the date.",
      "Parts Logistics",
      "Reserved quantity ≥ demand or logged stock exception",
    ],
    [
      "Verify the ETA",
      "An unverified promise may be copied across teams.",
      "Read the dispatch scan once. Publish an ETA only after stock and carrier confirmation.",
      "Service Operations",
      "Missing scan at 12h → allocation lead",
    ],
    [
      "Keep the customer informed",
      "A handover can leave a callback unowned.",
      "Assign one case owner. Trigger a reviewed update when the ETA changes or 24h elapses.",
      "Customer Care",
      "Suppress duplicates using case and ETA version",
    ],
    [
      "Escalate exceptions",
      "Routine chasers compete with genuine delays.",
      "Route unresolved 24h waits to the duty manager and audit the closure reason.",
      "CS Strategy",
      "Escalation record linked to case ID",
    ],
  ],
  [
    [
      "Capture symptoms",
      "Free text can hide repeated faults.",
      "Tag model, symptom and prior repair at intake.",
      "Service Operations",
      "Require inspection reference",
    ],
    [
      "Review coverage",
      "Repeated checks delay decisions.",
      "Route mismatched decisions to a specialist. Reuse policy version and documented evidence.",
      "Technical Quality",
      "No automatic rejection",
    ],
    [
      "Verify repair",
      "An intermittent fault can survive routine QA.",
      "Repeat the symptom test before release. Notify the owner of failed checks.",
      "Technical Quality",
      "Block release without retest evidence",
    ],
  ],
  [
    [
      "Accept the transfer",
      "Repeated handoffs can lose context.",
      "Record one accountable owner and a next-contact deadline.",
      "Customer Care",
      "Reject orphan transfers",
    ],
    [
      "Reconcile updates",
      "Agents may repeat manual status checks.",
      "Consolidate status events by case and remove duplicate notices.",
      "IT",
      "Flag conflicting timestamps",
    ],
    [
      "Confirm resolution",
      "A missed update can trigger another call.",
      "Flag missed commitments for callback with consent. Confirm closure with the customer.",
      "Service Operations",
      "Escalate missed callbacks after one shift",
    ],
  ],
];
export const why = [
  [
    "Why were mobile repairs late?",
    "Check whether long parts waits were common among late repairs.",
    "Was demand covered at intake, or was stock allocated elsewhere?",
    "Did the approval queue delay release of available stock?",
    "Did missing dispatch evidence leave staff without a reliable ETA?",
  ],
  [
    "Why did quality cases recur?",
    "Did the same symptom show up after a repair?",
    "Did inspection records support consistent warranty decisions?",
    "Were retest criteria applied uniformly?",
    "Who approves exceptions to the testing checklist?",
  ],
  [
    "Why did customers follow up?",
    "Did an update go missing between channels?",
    "Was a callback assigned when ownership changed?",
    "Did staff see conflicting timestamps?",
    "Was anyone accountable for missed commitments?",
  ],
];
export function hypotheses(m, x) {
  const source = x.rows,
    checks = [
      [
        "Availability",
        "Stock short at request",
        (c) => {
          let l = trace(c);
          return l.demand != null && l.available < l.demand;
        },
        "Reconcile on-hand stock with reservations.",
        "Parts Logistics",
        1,
      ],
      [
        "Allocation",
        "Stock covers demand despite a long wait",
        (c) => expensive(c) && trace(c).available >= trace(c).demand,
        "Compare demand, safety stock and release sequence by SKU.",
        "Parts Logistics",
        1,
      ],
      [
        "Dispatch",
        "Order to dispatch ≥24h",
        (c) => trace(c).orderToDispatch >= 24,
        "Match order and carrier scans.",
        "Service Operations",
        1,
      ],
      [
        "Approval",
        "Approval queue ≥8h",
        (c) => trace(c).approvalHours >= 8,
        "Validate approver timestamps and exception reasons.",
        "Service Operations",
        1,
      ],
      [
        "Handover",
        "Handover wait ≥12h",
        (c) => wait(c, "Handover") >= 12,
        "Compare assignment, acceptance and release times.",
        "Service Operations",
        0,
      ],
      [
        "Updates",
        "At least 24h open without a full daily update cadence",
        (c) => c.age >= 24 && trace(c).updates < Math.floor(c.age / 24),
        "Check outbound attempts, delivery and consent.",
        "Customer Care",
        1,
      ],
      [
        "Warranty",
        "Decision wait ≥8h",
        (c) => wait(c, "Warranty") >= 8,
        "Audit the condition report and policy version.",
        "Technical Quality",
        0,
      ],
      [
        "Recurring fault",
        "Prior repair flag present",
        (c) => c.repeat === 1,
        "Review same-unit history and retest results.",
        "Technical Quality",
        0,
      ],
      [
        "Ownership",
        "Owner missing or channel changed",
        (c) =>
          c.owner === "Unassigned" ||
          new Set(c.events.map((v) => v.channel)).size > 1,
        "Review transfer acknowledgments and callback logs.",
        "Customer Care",
        0,
      ],
      [
        "ETA integrity",
        "Long wait without a verified ETA",
        (c) => expensive(c) && !trace(c).verifiedETA,
        "Compare promised date revisions with shipment milestones.",
        "Parts Logistics",
        1,
      ],
    ];
  return [
    [0, 1, 2, 3, 9, 4, 5],
    [7, 6, 3, 4],
    [8, 5, 4, 9],
  ][x.i].map((i) => {
    const [topic, predicate, f, verify, owner, addon] = checks[i];
    const eligible = source.filter((c) =>
      [0, 1, 2, 3, 9].includes(i)
        ? !!stage(c, "Parts")
        : i === 4
          ? !!stage(c, "Handover")
          : i === 6
            ? !!stage(c, "Warranty")
            : i === 7
              ? c.repair
              : true,
    );
    return {
      topic,
      predicate,
      verify,
      owner,
      addon,
      yes: eligible.filter(f),
      no: eligible.filter((c) => !f(c)),
      unknown: source.length - eligible.length,
    };
  });
}
export const milestones = [
  "Confirm scope and source coverage",
  "Verify root-cause evidence",
  "Approve process design",
  "Pass user acceptance tests",
  "Review pilot outcomes",
  "Finance and operations sign-off",
];
export const testRules = [
  [
    "Missing stock blocks ETA",
    "Duplicate scans send one notice",
    "24h exception reaches owner",
  ],
  [
    "Policy mismatch opens review",
    "Missing inspection blocks denial",
    "Retest evidence required",
  ],
  [
    "Transfer requires owner",
    "Duplicate status is suppressed",
    "Overdue callback reaches supervisor",
  ],
];
export const nextAction = [
  "Check residual stock shortages and test earlier reservation.",
  "Reduce manual review time with risk-based QA sampling.",
  "Test callback coverage across additional shifts.",
];
export const directions = {
  Modify: "수정 후 재검증",
  Scale: "단계적 확대 검토",
  Discontinue: "현 방식 중단",
  Hold: "판단 보류",
};
export const taskKey = (i) => "initiative-" + i;
export function progress(w, i) {
  const v = w[taskKey(i)] || {};
  return {
    checks: [],
    uat: [],
    blocker: "",
    action: "",
    decision: "Pending",
    approval: "Pending",
    findings: {},
    notes: {},
    ...v,
  };
}
export function briefing(m, x, state, lang) {
  const k = lang === "ko",
    i = x.i,
    e = m.e,
    l = (a, b) => (k ? b : a),
    q = m.main,
    labels = [
      "부품 배정 및 수리 기간 개선",
      "제품 품질 및 보증 심사 개선",
      "고객 재문의 및 인계 절차 개선",
    ];
  const approval = (v) =>
    k
      ? { Pending: "대기", Approved: "승인", Rejected: "반려", ...directions }[
          v
        ] || v
      : v;
  const results = [],
    add = (section, text) => results.push({ section, text });
  const actions = [
    "재고를 먼저 배정하고 출고 기록으로 예정일을 확인합니다. 변경 시 고객에게 안내하고 24시간 이상 대기한 건은 상신합니다.",
    "증상과 보증 근거를 대조하고 수리 후 동일 증상을 재검사합니다.",
    "인계 시 담당자와 회신 기한을 지정하고 미회신 건은 상급자에게 알립니다.",
  ];
  const problem = [
    l(
      e.late.length +
        " of " +
        e.mobile.length +
        " mobile repairs exceeded 72 hours.",
      "모바일 수리 " +
        e.mobile.length +
        "건 중 " +
        e.late.length +
        "건이 72시간을 초과했습니다.",
    ),
    l(
      x.rows.length +
        " of " +
        x.total.length +
        " complaints involved quality or coverage.",
      "신규 불만 " +
        x.total.length +
        "건 중 " +
        x.rows.length +
        "건이 품질 또는 보증 관련 건입니다.",
    ),
    l(
      x.rows.length +
        " of " +
        x.total.length +
        " complaints involved repeat contact.",
      "신규 불만 " +
        x.total.length +
        "건 중 " +
        x.rows.length +
        "건에서 재문의가 발생했습니다.",
    ),
  ];
  add(
    m.id + " · " + l(x.name, labels[i]),
    l("Synthetic analysis · baseline ", "가상 분석 · 기준 기간 ") +
      m.basePeriod +
      l(" · simulated post ", " · 모의 운영 ") +
      m.postPeriod,
  );
  add(l("Business problem", "경영 현안"), problem[i]);
  add(
    l("Evidence", "분석 근거"),
    [
      e.long.length +
        l(
          " late cases waited ≥24h for parts. New parts complaints ",
          "건의 지연 수리에서 부품 대기가 24시간 이상이었습니다. 부품 관련 신규 불만 ",
        ) +
        e.prior.length +
        " → " +
        e.cur.length,
      x.rows.filter((c) => c.repeat).length +
        l(
          " cases carried a prior repair flag.",
          "건에서 재수리 이력이 확인됐습니다.",
        ),
      x.rows.filter((c) => new Set(c.events.map((v) => v.channel)).size > 1)
        .length +
        l(" cases crossed channels.", "건은 두 개 이상의 채널을 이용했습니다."),
    ][i],
  );
  const confirmed = Object.values(state.findings).filter(
    (v) => v === "Verified in simulation",
  ).length;
  add(
    l("Investigation", "원인 검증"),
    l("Simulated checks signed off: ", "모의 검토 완료 ") +
      confirmed +
      " / " +
      hypotheses(m, x).length +
      l(
        ". Causal evidence still required.",
        "건. 실제 원인은 별도 검증이 필요합니다.",
      ),
  );
  add(
    l("Process change", "개선안"),
    l(x.action + " " + x.decision + ".", actions[i]),
  );
  add(
    l("Implementation", "추진 현황"),
    l(
      x.owner,
      {
        "Parts Logistics": "부품물류팀",
        "Technical Quality": "기술품질팀",
        "Customer Care": "고객지원팀",
      }[x.owner] || x.owner,
    ) +
      " · " +
      x.due +
      " · " +
      l("Milestones ", "완료 단계 ") +
      state.checks.length +
      "/6 · UAT " +
      state.uat.length +
      "/3 · " +
      l("Blocker ", "장애 요인 ") +
      (state.blocker || l("None logged", "등록 내역 없음")),
  );
  add(
    l("Pilot / comparison", "시범군 및 비교군"),
    m.arms[0].length +
      " / " +
      m.arms[2].length +
      l(" closures · no expansion assumed", "건 · 시범군 기준으로 산출"),
  );
  add(
    l("Primary measure", "핵심 지표"),
    l(q.name, ["72시간 내 수리율", "재수리율", "재문의율"][i]) +
      " " +
      show(q.base) +
      "% → " +
      show(q.post) +
      "% · " +
      l("target ", "목표 ") +
      show(q.goal) +
      "% · " +
      l("adjusted change ", "비교군 대비 변화 ") +
      signed(q.adjusted) +
      " pp",
  );
  add(
    l("Customer / operations", "고객 및 운영 영향"),
    "CSAT " +
      show(m.metrics[1].base) +
      "% → " +
      show(m.metrics[1].post) +
      "% · " +
      l("wait ", "대기 시간 ") +
      show(m.metrics[6].base) +
      " → " +
      show(m.metrics[6].post) +
      " h",
  );
  add(
    l("Projected year one", "첫해 예상 효과"),
    l("Cash net ", "순편익 ") +
      php(m.net) +
      " · ROI " +
      show(m.roi) +
      "% · " +
      l("capacity excluded", "인력 재배치 효과 제외"),
  );
  if (!i && m.arms[0].length)
    add(
      l("Sensitivity", "민감도 검토"),
      l(
        m.required +
          " additional on-time closures needed. Excluding assumed freight savings, year-one net is " +
          php(m.withoutFreight) +
          ".",
        "목표 달성까지 기한 내 완료 " +
          m.required +
          "건이 더 필요합니다. 긴급 배송비 절감 가정을 제외하면 첫해 순편익은 " +
          php(m.withoutFreight) +
          "입니다.",
      ),
    );
  add(
    l("Decision rationale", "판단 근거"),
    l(
      m.reason,
      {
        "Sample gate not met": "비교 표본 부족",
        "No eligible cases reached": "시범 조치 적용 건 없음",
        "No comparative gain": "비교군 대비 개선 미확인",
        "CSAT deteriorated": "고객만족도 하락",
        "First-year cash does not cover cost": "첫해 비용 회수 불가",
        "Primary target missed": "핵심 목표 미달",
        "No CSAT gain": "고객만족도 개선 미확인",
        "Productivity declined": "생산성 하락",
        "Pilot gates met": "모의 운영 수치 기준 충족",
      }[m.reason],
    ),
  );
  add(
    l("Management request", "경영진 요청 사항"),
    l(m.decision, directions[m.decision]) +
      " · " +
      (state.action ||
        l(
          nextAction[i],
          [
            "재고 부족 건을 확인하고 선배정 절차를 검토해 주시기 바랍니다.",
            "검토 대상 선별을 통해 품질 심사 시간을 줄이는 방안을 검토해 주시기 바랍니다.",
            "교대조별 고객 회신 체계 확대를 검토해 주시기 바랍니다.",
          ][i],
        )),
  );
  add(
    l("Approval", "승인 현황"),
    l("Management ", "경영진 ") +
      approval(state.decision) +
      " · " +
      l("Finance ", "재무 ") +
      approval(state.approval) +
      l(" · No realized benefits.", " · 실제 성과로 확정된 수치가 아닙니다."),
  );
  return results;
}
// Each hypothesis references one design step and a program-level scorecard KPI.
// The AI suggestions are design proposals and never enter the simulated economics.
const links = [
  {
    Availability: [
      0,
      6,
      "Predict shortages by part and center before booking.",
    ],
    Allocation: [0, 6, "Flag orders skipped despite sufficient stock."],
    Dispatch: [1, 5, "Estimate late dispatch risk from missing carrier scans."],
    Approval: [3, 6, "Rank stalled approvals by expected breach risk."],
    "ETA integrity": [
      1,
      5,
      "Flag promised dates inconsistent with carrier history.",
    ],
    Handover: [2, 5, "Extract unaccepted assignments from transfer notes."],
    Updates: [2, 3, "Draft a status update using verified milestones only."],
  },
  {
    "Recurring fault": [
      2,
      7,
      "Match repeat symptom descriptions to prior device repairs.",
    ],
    Warranty: [1, 6, "Retrieve comparable inspections under the same policy."],
    Approval: [1, 4, "Flag parts holds that may delay the coverage review."],
    Handover: [
      0,
      4,
      "Extract missing symptom and inspection references at transfer.",
    ],
  },
  {
    Ownership: [0, 3, "Find contradictory owner names across channel notes."],
    Updates: [2, 3, "Extract missed callback promises from conversations."],
    Handover: [
      0,
      6,
      "Predict which transfers are likely to remain unaccepted.",
    ],
    "ETA integrity": [1, 3, "Compare dates in messages with dispatch records."],
  },
];
export function intervention(m, topic) {
  const [index, key, proposedAI] = links[m.i][topic];
  const [step, , intervention, owner, control] = design[m.i][index];
  const k = m.metrics[key];
  return {
    initiative: m.id,
    step,
    intervention,
    owner,
    control,
    proposedAI,
    kpi: k.name,
    goal: k.goal,
    unit: k.unit,
    direction: k.direction > 0 ? "≥" : "≤",
  };
}
