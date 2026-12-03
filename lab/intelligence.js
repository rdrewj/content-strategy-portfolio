import {retrieve} from './engine.js';
import {checkProductClaims,StudioError} from './studio-response.js';
export function ground(data,context){
  return retrieve([...data.standards,...data.terminology,...data.components],context).filter(r=>r.category!=='Governance').map(r=>({id:r.id,title:r.title,rule:r.rule,version:r.version,definition:r.definition,prefer:r.prefer,avoid:r.avoid}));
}
export function validateResponse(result,records,mode,input){
  const ids=new Set(records.map(r=>r.id));
  const evaluating=mode==='evaluate';
  if(!result||typeof result.output!=='string'||!result.output.trim()||result.output.length>4000||(evaluating?!Array.isArray(result.findings):Object.hasOwn(result,'findings'))||!Array.isArray(result.citations)||!Array.isArray(result.review))throw new StudioError('output_shape_invalid',502,'The model returned an incomplete response. No draft was shown. Try a shorter brief.');
  if(result.citations.length===0||result.citations.some(id=>!ids.has(id)))throw new StudioError('citation_invalid',502,'The model did not cite applicable knowledge. No draft was shown. Try refining the scenario.');
  const findings=evaluating?result.findings:[];
  if(findings.length>12||findings.some(f=>!f||!ids.has(f.id)||!result.citations.includes(f.id)||typeof f.explanation!=='string'||!f.explanation.trim()||typeof f.evidence!=='string'||!f.evidence.trim()||!input.includes(f.evidence)))throw new StudioError('finding_evidence_invalid',502,'The model returned a finding that could not be verified. No result was shown.');
  if(result.review.some(s=>typeof s!=='string')||result.review.length>12)throw new StudioError('review_invalid',502,'The model returned invalid review notes. No result was shown.');
  if(mode==='generate')checkProductClaims(result.output,input);
  const review=mode==='generate'?[...result.review,'Verify product capabilities, policies, timing and recovery paths before using this draft.']:result.review;
  return {output:result.output,findings:findings.map(({id,explanation,evidence})=>({id,explanation,evidence})),citations:[...new Set(result.citations)].map(id=>records.find(r=>r.id===id)),review};
}
