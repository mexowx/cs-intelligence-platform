import {sameOrigin,readJSON,HTTPError,validSession,tokenFrom,enforceQuota,apiError} from '../../../src/lib/security';
import {classifyVOC,liveInput} from '../../../src/lib/ai';
export const runtime='nodejs';
export const maxDuration=30;
export async function POST(request:Request){try{sameOrigin(request);if(process.env.AI_ENABLED!=='true')throw new HTTPError(503,'Live AI is disabled; use the labeled demonstration mode.');if(!validSession(tokenFrom(request)))throw new HTTPError(401,'A valid owner session is required.');const parsed=liveInput.safeParse(await readJSON(request));if(!parsed.success)throw new HTTPError(400,'Provide 3–4,000 characters and explicit consent.');await enforceQuota('ai');const result=await classifyVOC(parsed.data.text);return Response.json({mode:'live',result},{headers:{'Cache-Control':'no-store'}});}catch(e){return apiError(e);}}
