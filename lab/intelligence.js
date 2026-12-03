import {retrieve} from './engine.js';
import {conflictingClaim,hasPossibleProductAssumption,StudioError} from './studio-response.js';
export function ground(data,context){
  return retrieve([...data.standards,...data.terminology,...data.components],context).filter(r=>r.category!=='Governance').map(r=>({id:r.id,title:r.title,rule:r.rule,version:r.version,definition:r.definition,prefer:r.prefer,avoid:r.avoid}));
}
function generateDraft(result,records,input){
  const supplied=Array.isArray(result.citations)?result.citations:[];
  const recordsById=new Map(records.map(record=>[record.id,record]));
  const usable=supplied.filter(id=>recordsById.has(id));
  const citations=[...new Set(usable)].map(id=>recordsById.get(id));
  const citationStatus=citations.length?(usable.length===supplied.length?'verified':'partial'):'none';
  const review=Array.isArray(result.review)?result.review.filter(note=>typeof note==='string'&&note.trim()).slice(0,12):[];
  if(!Array.isArray(result.review)||review.length!==result.review.length)review.push('Review notes are incomplete. Check the draft for assumptions the model may have left unexplained.');
  if(citationStatus==='partial')review.push('Some citations didn’t match the retrieved guidance and were omitted.');
  if(citationStatus==='none')review.push('No citations could be verified against the retrieved guidance.');
  const conflict=conflictingClaim(result.output,input);
  const factWarning=conflict?'Draft withheld because its wording may conflict with the brief. Check this phrase before revising: '+conflict:hasPossibleProductAssumption(result.output,input)
    ?'This draft may assume a product capability, status, timing or recovery step that your brief doesn’t establish. Check it before using the copy.'
    :undefined;
  return {output:conflict?'':result.output,findings:[],citations,review,reviewStatus:'unverified',citationStatus,...(factWarning?{factWarning}:{})};
}
export function validateResponse(result,records,mode,input){
  if(!result||typeof result.output!=='string'||!result.output.trim()||result.output.length>4000)throw new StudioError('output_shape_invalid',502,'The model returned an incomplete response. No draft was shown. Try a shorter brief.');
  if(mode==='generate')return generateDraft(result,records,input);

  // Evaluation remains strict: every finding needs exact input evidence and a
  // usable citation; an unverifiable evaluation is not returned as a result.
  const ids=new Set(records.map(r=>r.id));
  if(!Array.isArray(result.findings)||!Array.isArray(result.citations)||!Array.isArray(result.review))throw new StudioError('output_shape_invalid',502,'The model returned an incomplete response. No draft was shown. Try a shorter brief.');
  if(result.citations.length===0||result.citations.some(id=>!ids.has(id)))throw new StudioError('citation_invalid',502,'The model did not cite applicable knowledge. No draft was shown. Try refining the scenario.');
  const findings=result.findings;
  if(findings.length>12||findings.some(f=>!f||!ids.has(f.id)||!result.citations.includes(f.id)||typeof f.explanation!=='string'||!f.explanation.trim()||typeof f.evidence!=='string'||!f.evidence.trim()||!input.includes(f.evidence)))throw new StudioError('finding_evidence_invalid',502,'The model returned a finding that could not be verified. No result was shown.');
  if(result.review.some(s=>typeof s!=='string'||!s.trim())||result.review.length>12)throw new StudioError('review_invalid',502,'The model returned invalid review notes. No result was shown.');
  return {output:result.output,findings:findings.map(({id,explanation,evidence})=>({id,explanation,evidence})),citations:[...new Set(result.citations)].map(id=>records.find(r=>r.id===id)),review:result.review};
}
