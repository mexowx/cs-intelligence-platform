export const stages = ['Request received','Registration','Diagnosis','Warranty assessment','Parts allocation','Repair execution','Quality assurance','Customer notification','Product handover','Satisfaction feedback'] as const;
export const issues = ['Parts availability','Repair delay','Repeat repair','Repair quality','Communication gap','Warranty dispute','Service center experience','Technician-related issue','Product performance','Pricing or repair cost','Delivery and logistics','Digital service experience','Other or unclear'] as const;
export type Case = {
 id:string; customer_id:string; product:string; model:string; region:string; center:string; channel:string; warranty:string; repair_type:string; issue:string;
 requested:string; diagnosis:string|null; parts_requested:string|null; parts_available:string|null; repair_started:string|null; repair_completed:string|null; qa_completed:string|null; notified:string|null; handed_over:string|null; promised:string;
 target_days:number; eligible_mobile:boolean; status:string; current_stage:number; stage_hours:number[]; wait_hours:number[];
 repeat_repair:boolean; same_symptom:boolean; contacts:number; last_contact:string; feedback:string; feedback_id:number; nps:number|null; csat:number|null;
 repair_cost:number; parts_cost:number; contact_cost:number; escalation:boolean; pending_approval:boolean; parts_pending:boolean; workload:number;
 snapshot_age:number; snapshot_parts:boolean; snapshot_contacts:number; snapshot_silence:number; outcome_dissatisfied:boolean;
 synthetic:boolean;
};
export type Filters = {from:string;to:string;product:string;region:string;center:string;search:string};
export type Targets = {nps:number;csat:number;threeDay:number;repeat:number;critical:number;high:number;medium:number};
export const defaultTargets:Targets={nps:60,csat:85,threeDay:85,repeat:5,critical:75,high:50,medium:25};
export const snapshot='2026-11-30T23:59:59.000Z';
export type VOC = {language:string;original:string;english:string;korean:string;sentiment:string;emotion:string;primary:string;secondary:string;product:string;impact:string;stage:string;priority:string;possible_cause:string;evidence:string;action:string;owner:string;uncertainty:string;human_review:boolean};
