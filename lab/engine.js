export function applicable(record, context = {}) {
  return Object.entries(context).every(([key,value]) => !value || record.context[key].includes('*') || record.context[key].includes(value));
}
export function retrieve(records, context = {}) {
  return records.filter(r => r.status === 'approved' && applicable(r,context));
}
export function evaluateText(standards, sample, context = {}) {
  if (!sample.trim()) return {eligible:[],findings:[],manual:[]};
  const relevant=retrieve(standards,context);
  const eligible=relevant.filter(s=>s.check?.type==='phrase');
  const escapeRx=t=>t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  const findings=eligible.flatMap(s=>{
    const matched=s.check.terms.filter(t=>new RegExp('\\b'+escapeRx(t)+'\\b','i').test(sample));
    return matched.length?[{standard:s,id:s.id,matched,suggestion:s.check.suggestion}]:[];
  });
  return {eligible,findings,manual:relevant.filter(s=>s.evaluation==='human-review')};
}
export function validateKnowledge(data) {
  if(data.schema_version!=='2.0') throw Error('Unsupported schema');
  const records=[...data.standards,...data.terminology,...data.components];
  const ids=new Set(records.map(r=>r.id));
  if(ids.size!==records.length) throw Error('Duplicate knowledge IDs');
  for(const r of records){
    if(!r.id||!r.title||!r.owner||!r.version||!['approved','draft'].includes(r.status)||!r.rule) throw Error('Incomplete record: '+r.id);
    for(const k of ['components','domains','intents']) if(!Array.isArray(r.context?.[k])||!r.context[k].length) throw Error('Missing context: '+r.id);
    if(!Array.isArray(r.related_ids)||r.related_ids.some(id=>!ids.has(id))) throw Error('Invalid relationship: '+r.id);
    if(r.evaluation==='deterministic' && (r.check?.type!=='phrase'||!r.check.terms?.length||r.check.terms.some(t=>typeof t!=='string'||!t.trim()))) throw Error('Invalid check: '+r.id);
  }
  return data;
}
