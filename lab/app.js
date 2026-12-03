import {applicable,evaluateText,validateKnowledge} from './engine.js';
import {renderStudioCopy} from './studio-render.js';
const $ = id => document.getElementById(id);
const state = { standards: [], terminology: [], components: [], ready:false };
const context=()=>({components:$('context-component').value,domains:$('context-domain').value,intents:$('context-intent').value});
let aiRevision=0,aiBusy=false;
const invalidateAI=()=>{aiRevision++;$('ai-context').textContent='Scenario: '+(Object.values(context()).filter(Boolean).join(' / ')||'Any context');$('ai-run').disabled=!state.ready||aiBusy||!$('ai-input').value.trim();$('ai-result').textContent='Ready when you are.';};
const invalidate=()=>{invalidateAI();$('evaluation-output').hidden=true;$('evaluation-empty').hidden=false;$('evaluate-btn').disabled=!state.ready||!$('sample').value.trim();$('evaluation-context').textContent='Scenario: '+(Object.values(context()).filter(Boolean).join(' / ')||'Any context');};
const escapeHtml = text => String(text ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const escapeRx = text => text.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function setTab(tab) {
  document.querySelectorAll('[data-tab]').forEach(button => {
    if (button.classList.contains('tab')) {
      if (button.dataset.tab === tab) button.setAttribute('aria-current','page');
      else button.removeAttribute('aria-current');
    }
  });
  document.querySelectorAll('.view').forEach(view => { view.hidden = view.id !== tab; });
}
document.querySelectorAll('.tab').forEach(button => button.addEventListener('click', () => setTab(button.dataset.tab)));
function card(standard) {
  const details = [
    ['Owner',standard.owner],['Version',standard.version],['Evaluation',standard.evaluation],
    ['Applies to',(standard.applies_to||standard.context.components).join(', ')],['Why it matters',standard.rationale],
    ['Avoid',(standard.avoid||[]).join(' · ')],['Prefer',(standard.prefer||[]).join(' · ')],
    ['Review cadence',standard.review_cycle_days ? standard.review_cycle_days + ' days':'Not specified'],['Related records',standard.related_ids.join(', ')],['Authority',standard.authority?.source||'Fictional brokerage demonstration'],['Definition',standard.definition||'—']
  ];
  return '<article class="standard"><div class="standard-head"><span class="mono">'+escapeHtml(standard.id)+'</span><div class="pills"><span class="pill">'+escapeHtml(standard.category||$('kind').value)+'</span><span class="pill '+(standard.status === 'draft'?'draft':'')+'">'+escapeHtml(standard.status)+'</span></div></div><h3>'+escapeHtml(standard.title)+'</h3><p>'+escapeHtml(standard.rule)+'</p><details><summary>View standard &amp; governance metadata</summary><div class="details"><dl>'+details.map(([label,value])=>'<dt>'+escapeHtml(label)+'</dt><dd>'+escapeHtml(value)+'</dd>').join('')+'</dl></div></details></article>';
}
function renderLibrary(){
  const query=$('search').value.toLocaleLowerCase().trim();
  const category=$('category').value,status=$('status').value;
  if(!state.ready)return;
  const records=state[$('kind').value];
  const filtered=records.filter(s=>applicable(s,context())&&(!category||s.category===category)&&(!status||s.status===status)&&(!query||[s.id,s.title,s.category,s.rule,s.owner,...(s.tags||[]),...(s.applies_to||[]),s.definition].join(' ').toLocaleLowerCase().includes(query)));
  $('standards-list').innerHTML=filtered.length?filtered.map(card).join(''):'<p>No matching standards. Try another search or filter.</p>';
  $('result-count').textContent=filtered.length+' of '+records.length+' records';
}
function evaluate(){
  if(!state.ready||!$('sample').value.trim())return;
  const {eligible,findings,manual}=evaluateText(state.standards,$('sample').value,context());
  $('evaluation-empty').hidden=true;$('evaluation-output').hidden=false;
  const opening='<p class="eyebrow">Findings / Deterministic checks</p><h3>'+ (findings.length ? findings.length+' potential issue'+(findings.length===1?'':'s') : 'No matches found')+'</h3><p class="summary-line">'+(eligible.length-findings.length)+' of '+eligible.length+' automated checks had no phrase matches. This does not certify the content as compliant or accessible.</p>';
  const markup=findings.map(f=>'<div class="finding"><div class="finding-top"><h4>'+escapeHtml(f.standard.title)+'</h4><span class="mono">'+escapeHtml(f.id)+'</span></div><p>Matched: '+f.matched.map(t=>'<code>'+escapeHtml(t)+'</code>').join(' ')+'</p><p>'+escapeHtml(f.suggestion)+'</p><p><strong>Grounding:</strong> '+escapeHtml(f.standard.rule)+'</p></div>').join('');
  const clear='<p class="good">No listed phrase patterns detected. Context, factual accuracy, component behavior, and policy still require human review.</p>';
  $('evaluation-output').innerHTML=opening+(findings.length?markup:eligible.length?clear:'<p>No automated checks apply to this scenario.</p>')+'<h4>Manual review ('+manual.length+')</h4>'+manual.map(s=>'<p><strong>'+escapeHtml(s.id)+'</strong> '+escapeHtml(s.rule)+'</p>').join('');
}
function renderGovernance(){
  const list=[...state.standards,...state.terminology,...state.components];
  const approved=list.filter(s=>s.status==='approved').length;
  const counts=[['Knowledge records',list.length],['Approved',approved],['Draft',list.length-approved]];
  $('governance-stats').innerHTML=counts.map(([label,n])=>'<div class="stat"><strong>'+n+'</strong><span>'+label+'</span></div>').join('');
  const owners={};list.forEach(s=>{owners[s.owner]=(owners[s.owner]||0)+1});
  $('owner-list').innerHTML=Object.entries(owners).sort((a,b)=>b[1]-a[1]).map(([owner,n])=>'<div class="owner"><span>'+escapeHtml(owner)+'</span><span>'+n+' record'+(n===1?'':'s')+'</span></div>').join('');
}
for(const id of ['context-component','context-domain','context-intent']) $(id).addEventListener('change',()=>{renderLibrary();invalidate();});
$('kind').addEventListener('change',()=>{$('category').value='';$('category').disabled=$('kind').value!=='standards';renderLibrary();});
$('search').addEventListener('input',renderLibrary);
$('category').addEventListener('change',renderLibrary);
$('status').addEventListener('change',renderLibrary);
$('sample').addEventListener('input',()=>{$('character-count').textContent=$('sample').value.length+' / 4000';invalidate();});
$('evaluate-btn').addEventListener('click',evaluate);
const examples={transaction:'Your transaction has been successfully executed. Click here to view details.',error:"We couldn't load your account details. Try again.",clear:'Your transfer request is submitted. View transfer details.'};
document.querySelectorAll('[data-example]').forEach(b=>b.addEventListener('click',()=>{$('sample').value=examples[b.dataset.example];$('sample').dispatchEvent(new Event('input'));evaluate();}));
(async()=>{
 try{
  const response=await fetch('/lab/standards.json',{cache:'no-store'});
  if(!response.ok)throw new Error('Could not load standards');
  const data=await response.json();
  if(!Array.isArray(data.standards))throw new Error('Invalid standards payload');
  Object.assign(state,validateKnowledge(data));state.ready=true;
  const records=[...state.standards,...state.terminology,...state.components];
  for(const [id,key] of [['context-component','components'],['context-domain','domains'],['context-intent','intents']]) [...new Set(records.flatMap(r=>r.context[key]))].filter(v=>v!=='*').sort().forEach(v=>$(id).add(new Option(v,v)));
  document.querySelectorAll('[data-example]').forEach(b=>b.disabled=false);
  [...new Set(state.standards.map(s=>s.category))].sort().forEach(c=>{$('category').add(new Option(c,c))});
  renderLibrary();renderGovernance();$('sample').dispatchEvent(new Event('input'));
 }catch(error){
  state.ready=false;document.querySelectorAll('[data-example]').forEach(b=>b.disabled=true);
  $('standards-list').textContent='The standards library is unavailable. Please try again later.';
  $('result-count').textContent='Unable to load standards';
  $('evaluate-btn').disabled=true;
  $('governance-stats').textContent='Governance data unavailable.';
  console.error(error);
 }
})();
$('ai-input').addEventListener('input',invalidateAI);
$('ai-mode').addEventListener('change',()=>{
 $('ai-run').textContent=$('ai-mode').value==='evaluate'?'Evaluate copy':'Generate draft';
 invalidateAI();
});
$('ai-run').addEventListener('click',async()=>{
 if(!state.ready||aiBusy||!$('ai-input').value.trim())return;
 const mode=$('ai-mode').value;
 const revision=++aiRevision;aiBusy=true;$('ai-run').disabled=true;$('ai-result').textContent=mode==='evaluate'?'Evaluating your copy…':'Preparing your draft…';
 try{
  const response=await fetch('/api/content-layer',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mode,input:$('ai-input').value,context:context()})});
  const result=await response.json().catch(()=>{throw Error('The Studio returned an unreadable response. Try again later.');});
  if(revision!==aiRevision)return;
  if(!response.ok)throw Error(result.error||'AI unavailable');
  const draft=mode==='generate';
  const warning=draft&&typeof result.factWarning==='string'&&result.factWarning.trim()?'<p><strong>Check product details.</strong> '+escapeHtml(result.factWarning)+'</p>':'';
  const findings=!draft&&result.findings.length?'<h4>Findings</h4>'+result.findings.map(f=>'<div class="finding"><strong>'+escapeHtml(f.id)+'</strong><p>'+escapeHtml(f.evidence)+'</p><p>'+escapeHtml(f.explanation)+'</p></div>').join(''):'';
  const citations=result.citations.length?'<h4>Cited guidance</h4>'+result.citations.map(r=>'<div class="finding"><strong>'+escapeHtml(r.id+' · '+r.title+' · v'+r.version)+'</strong><p>'+escapeHtml(r.rule)+'</p></div>').join(''):'';
  const review=result.review.length?'<h4>Things to check</h4>'+result.review.map(renderStudioCopy).join(''):'';
  $('ai-result').innerHTML='<h3>'+(draft?(result.output?'Draft':'Needs review'):'Evaluation')+'</h3>'+warning+renderStudioCopy(result.output)+findings+citations+review+(draft?'':'<p>Experimental evaluation; not compliance certification.</p>');
 }catch(error){if(revision===aiRevision)$('ai-result').textContent=error.message;}
 finally{aiBusy=false;$('ai-run').disabled=!state.ready||!$('ai-input').value.trim();}
});
