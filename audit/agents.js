// Deterministic local audit logic draft. No network calls here.
export function stripTags(html){return html.replace(/<script[\s\S]*?<\/script>/gi," ").replace(/<style[\s\S]*?<\/style>/gi," ").replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim();}
function pick(html,re){const m=html.match(re);return m?stripTags(m[1]):"";}
export function finderAgent(html){
  const title=pick(html,/<title[^>]*>([\s\S]*?)<\/title>/i);
  const desc=(html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i)||[])[1]||"";
  const h1=[...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)].map(m=>stripTags(m[1]));
  const links=[...html.matchAll(/<a[^>]+href=["']([^"']+)["']/gi)].map(m=>m[1]);
  return {agent:"finder_agent",title,description:desc,h1,linkCount:links.length,hasSitemapRef:/sitemap/i.test(html),hasRobotsRef:/robots/i.test(html)};
}
export function meaningAgent(html){
  const text=stripTags(html); const schema=/application\/ld\+json/i.test(html);
  const issues=[]; if(!schema)issues.push("No JSON-LD schema found, entity meaning may be unclear to agents.");
  if(text.length<300)issues.push("Very little readable text, agents may not understand the offer.");
  return {agent:"meaning_agent",hasSchema:schema,textLength:text.length,issues};
}
export function trustAgent(html){
  const text=stripTags(html);
  const signals={contact:/contact|phone|email|whatsapp/i.test(text),policy:/privacy|terms|refund|policy/i.test(text),address:/address|street|road|city/i.test(text),reviews:/review|testimonial|rating/i.test(text)};
  return {agent:"trust_agent",signals,note:"Signals only, none of these prove a claim true."};
}
export function fixAgent(findings){
  const fixes=[];
  if(!findings.finder.title)fixes.push({fix:"Add a clear page title with business, service and place.",effort:"low",impact:"high"});
  if(!findings.finder.description)fixes.push({fix:"Add a meta description that states who you serve and what you offer.",effort:"low",impact:"high"});
  if(findings.finder.h1.length!==1)fixes.push({fix:"Use exactly one clear H1 that names the main offer.",effort:"low",impact:"medium"});
  if(!findings.meaning.hasSchema)fixes.push({fix:"Add truthful JSON-LD schema for the business and services.",effort:"medium",impact:"high"});
  if(!findings.trust.signals.contact)fixes.push({fix:"Show a real contact route agents and people can use.",effort:"low",impact:"high"});
  if(!findings.trust.signals.policy)fixes.push({fix:"Link privacy, terms and refund or service policies.",effort:"medium",impact:"medium"});
  return {agent:"fix_agent",fixes};
}
export function urduExplainerAgent(report){
  const lines=["Ye report batati hai ke AI agent aap ki website ko kitni asaani se samajh sakta hai."];
  if(report.fixes.fixes.length===0)lines.push("Koi bari kami nahi mili, lekin live test phir bhi zaroori hai.");
  report.fixes.fixes.forEach((f,i)=>lines.push((i+1)+". "+f.fix));
  return {agent:"urdu_explainer_agent",romanUrdu:lines.join("\n")};
}
export function runLocalAudit(html){
  const finder=finderAgent(html), meaning=meaningAgent(html), trust=trustAgent(html);
  const fixes=fixAgent({finder,meaning,trust});
  const report={finder,meaning,trust,fixes};
  report.urdu=urduExplainerAgent(report);
  return report;
}
