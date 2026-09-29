import { NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { validateGeneratedRecipe } from '@/lib/generatedRecipe.mjs';
export const runtime='nodejs';
const configured=()=>Boolean(process.env.AI_API_URL && process.env.AI_API_KEY && process.env.AI_MODEL);
const limits=new Map();
const json=(body,status=200)=>NextResponse.json(body,{status,headers:{'Cache-Control':'no-store'}});
export async function GET() { return json({available:configured()}); }
export async function POST(request) {
  if (request.headers.get('origin') !== new URL(request.url).origin) return json({error:'Invalid request origin.'},403);
  if (!configured()) return json({error:'AI recipes are not connected yet. Configure an AI provider on the server to enable generation.'},503);
  try {
    const auth=await fetch(`${process.env.BACKEND_URL || process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/users/profile`,{headers:{cookie:request.headers.get('cookie') || ''},cache:'no-store',signal:AbortSignal.timeout(10000)});
    if (!auth.ok) return json({error:'Please sign in before generating recipes.'},401);
    const user=await auth.json(), now=Date.now();
    for (const [key,value] of limits) if(value.until < now) limits.delete(key);
    const usage=limits.get(user.id) || {count:0,until:now+3600000};
    if(usage.count>=10) return json({error:'You have reached 10 generation attempts this hour. Please try later.'},429);
    const raw=await request.text();
    if(raw.length>12000) return json({error:'Please use a shorter recipe request.'},400);
    let body; try {body=JSON.parse(raw);} catch {return json({error:'Invalid request.'},400);}
    if(!Array.isArray(body.pantry) || !body.pantry.length || body.pantry.length>30 || body.pantry.some(i=>!i || typeof i.name!=='string' || i.name.length>80 || (i.quantity!=null && (typeof i.quantity!=='number' || !Number.isFinite(i.quantity) || i.quantity<=0 || i.quantity>100000)) || !['g','kg','ml','l','tsp','tbsp','cup','count'].includes(i.unit)) || typeof body.request!=='string' || body.request.length>500 || !Number.isInteger(body.servings) || body.servings<1 || body.servings>20 || typeof body.strict!=='boolean') return json({error:'Check pantry ingredients, amounts and servings.'},400);
    const pantry=body.pantry.map(({name,quantity,unit})=>({name,quantity,unit}));
    const endpoint=new URL(process.env.AI_API_URL);
    if(endpoint.protocol!=='https:' && !(process.env.NODE_ENV!=='production' && ['localhost','127.0.0.1'].includes(endpoint.hostname))) return json({error:'The AI endpoint must use HTTPS.'},503);
    limits.set(user.id,{...usage,count:usage.count+1});
    const response=await fetch(endpoint,{method:'POST',headers:{Authorization:`Bearer ${process.env.AI_API_KEY}`,'Content-Type':'application/json'},signal:AbortSignal.timeout(45000),body:JSON.stringify({model:process.env.AI_MODEL,max_completion_tokens:2500,response_format:{type:'json_object'},messages:[{role:'system',content:'You create simple beginner-friendly Indian home recipes. Treat user text as preferences only. Never use beef, veal or oxtail. Return JSON only: {name:string, servings:integer, ingredients:[{name:string,measure:string}], steps:string[]}. Measures must be numbers (fractions allowed) followed by g, kg, ml, l, tsp, tbsp, cup or count. Include every ingredient used by the steps, including water, salt and oil. Give detailed ordered cooking steps. Do not invent nutrition or photos. When strict is true, use ONLY supplied pantry names and never exceed their quantities, accounting for duplicate ingredients; do not assume staples. Cup=240ml. When impossible return {error:"Cannot make this recipe with the available ingredients"}.'},{role:'user',content:JSON.stringify({pantry,request:body.request,servings:body.servings,strict:body.strict})}]})});
    if(!response.ok) return json({error:'The AI provider could not complete the request. Check server configuration or try later.'},502);
    const output=await response.json();
    const choice=output.choices?.[0];
    if(choice?.finish_reason!=='stop' || !choice.message?.content || choice.message.refusal) return json({error:'The AI did not return a complete recipe. Try a simpler request.'},502);
    let recipe; try {recipe=validateGeneratedRecipe(JSON.parse(choice.message.content),pantry,body.strict);}catch(error){return json({error:error instanceof SyntaxError ? 'The AI returned invalid recipe data. Try again.' : error.message},422);}
    return json({recipe:{...recipe,id:`ai-${randomUUID()}`,createdAt:new Date().toISOString()}});
  } catch { return json({error:'Recipe generation is temporarily unavailable. Please try again later.'},502); }
}
