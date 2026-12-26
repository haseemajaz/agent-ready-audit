// Local deterministic audit helper only. Decision 26 Dec 2026: submission runtime must be the official reference runtime copied unchanged, see conformance-checklist.md. This file is not that runtime.
import {runLocalAudit} from "./agents.js";
export const LIMITS={maxSteps:12,maxRemoteCalls:3,maxElapsedMs:30000};
export function validateNetwork(network){
  const errors=[];
  if(!network||!Array.isArray(network.tools))errors.push("Network tools array missing.");
  const names=new Set((network?.tools||[]).map(a=>a.name));
  if(names.size!==(network?.tools||[]).length)errors.push("Duplicate agent names.");
  for(const a of network?.tools||[]){
    if(!a.name)errors.push("Agent without name.");
    if(!a.function?.description)errors.push("Agent "+a.name+" missing function description.");
    if(a.function?.parameters?.type!=="object")errors.push("Agent "+a.name+" missing function.parameters JSON Schema.");
    for(const t of a.tools||[])if(typeof t==="string"&&!names.has(t)&&!t.startsWith("http")&&!t.startsWith("website_"))errors.push("Unknown tool reference "+t+" from "+a.name);
  }
  return {ok:errors.length===0,errors,frontManPresent:names.has("audit_coordinator")};
}
export async function fetchWithConsent(url,consent){
  const origin=new URL(url).origin;
  if(!consent||consent.origin!==origin||consent.approved!==true)throw new Error("Consent required before contacting "+origin);
  const res=await fetch(url,{credentials:"omit"});
  if(!res.ok)throw new Error("Fetch failed with status "+res.status+" for "+origin);
  return await res.text();
}
export function runAuditOnHtml(html){return runLocalAudit(html);}
export const BYOK_PLACEHOLDER={note:"Router base URL, model and key fields to be wired only after reference runtime behaviour is verified. Keys must stay in the caller browser, never in manifest, network file, prompts, peer requests or URLs."};
