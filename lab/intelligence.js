import {retrieve} from './engine.js';
export function ground(data,context){
  return retrieve([...data.standards,...data.terminology,...data.components],context).filter(r=>r.category!=='Governance').map(r=>({id:r.id,title:r.title,rule:r.rule,version:r.version,definition:r.definition,prefer:r.prefer,avoid:r.avoid}));
}
export function validateResponse(result,records,mode,input){
  const ids=new Set(records.map(r=>r.id));
  if(!result||typeof result.output!=='string'||!result.output.trim()||result.output.length>4000||!Array.isArray(result.findings)||!Array.isArray(result.citations)||!Array.isArray(result.review))throw Error('Invalid model response');
  if(result.citations.length===0||result.citations.some(id=>!ids.has(id)))throw Error('Unknown or missing citation');
  if(result.findings.length>12||result.findings.some(f=>!f||!ids.has(f.id)||!result.citations.includes(f.id)||typeof f.explanation!=='string'||typeof f.evidence!=='string'||!f.evidence.trim()||(mode==='evaluate'&&!input.includes(f.evidence))))throw Error('Invalid finding evidence');
  if(result.review.some(s=>typeof s!=='string')||result.review.length>12)throw Error('Invalid review');
  return {output:result.output,findings:result.findings.map(({id,explanation,evidence})=>({id,explanation,evidence})),citations:[...new Set(result.citations)].map(id=>records.find(r=>r.id===id)),review:result.review};
}
