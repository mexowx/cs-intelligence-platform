type Case={id:string;requested:string;resolved:string;snapshot_parts:boolean;repeat_repair:boolean;snapshot_contacts:number;snapshot_silence:number;outcome_dissatisfied:boolean};
export const modelVersion='synthetic-logistic-v1';
const features=(c:Case)=>[1,Number(c.snapshot_parts),Number(c.repeat_repair),(c.snapshot_contacts-1)/3,c.snapshot_silence/72];
const sigmoid=(x:number)=>1/(1+Math.exp(-Math.max(-30,Math.min(30,x))));
export function evaluate(labels:boolean[],scores:number[],threshold=.5){let tp=0,tn=0,fp=0,fn=0;labels.forEach((y,i)=>{const p=scores[i]>=threshold;if(y&&p)tp++;else if(!y&&!p)tn++;else if(!y&&p)fp++;else fn++;});const precision=tp/(tp+fp||1),recall=tp/(tp+fn||1);let pairs=0,correct=0;labels.forEach((y,i)=>{if(y)labels.forEach((z,j)=>{if(!z){pairs++;correct+=scores[i]>scores[j]?1:scores[i]===scores[j]?.5:0;}});});return {accuracy:(tp+tn)/(labels.length||1),precision,recall,f1:2*precision*recall/(precision+recall||1),auc:pairs?correct/pairs:null,tp,tn,fp,fn,n:labels.length};}
export function trainModel(data:Case[]){
 const sorted=[...data].sort((a,b)=>a.requested.localeCompare(b.requested));const split=Math.floor(sorted.length*.7),test=sorted.slice(split),train=sorted.slice(0,split).filter(c=>!c.resolved||c.resolved<test[0].requested);let weights=[0,0,0,0,0];
 for(let epoch=0;epoch<350;epoch++){const grad=[0,0,0,0,0];for(const c of train){const x=features(c),err=sigmoid(x.reduce((s,v,j)=>s+v*weights[j],0))-Number(c.outcome_dissatisfied);x.forEach((v,j)=>grad[j]+=err*v);}weights=weights.map((w,j)=>w-.2*(grad[j]/(train.length||1)+(j?.005*w:0)));}
 const predict=(c:Case)=>sigmoid(features(c).reduce((s,v,j)=>s+v*weights[j],0));const scores=test.map(predict),labels=test.map(c=>c.outcome_dissatisfied);
 const baseline=test.map(c=>Math.min(1,(Number(c.snapshot_parts)*25+Number(c.repeat_repair)*30+(c.snapshot_contacts>3?20:0)+(c.snapshot_silence>48?25:0))/100));
 return {weights,trainN:train.length,testN:test.length,trainEnd:train[train.length-1]?.requested,testStart:test[0]?.requested,metrics:evaluate(labels,scores),baseline:evaluate(labels,baseline),errors:test.filter((c,i)=>(scores[i]>=.5)!==c.outcome_dissatisfied).slice(0,6).map(c=>({id:c.id,prediction:predict(c),actual:c.outcome_dissatisfied}))};
}
