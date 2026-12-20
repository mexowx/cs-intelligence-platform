import {sameOrigin,apiError} from '../../../src/lib/security';
export async function POST(request:Request){try{sameOrigin(request);return Response.json({ok:true},{headers:{'Set-Cookie':'cs_owner=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0','Cache-Control':'no-store'}});}catch(e){return apiError(e);}}
