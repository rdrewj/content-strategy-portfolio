const $ = id => document.getElementById(id);
const state = { standards: [] };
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
    ['Applies to',standard.applies_to.join(', ')],['Why it matters',standard.rationale],
    ['Avoid',standard.avoid.join(' · ')],['Prefer',standard.prefer.join(' · ')],
    ['Review cadence',standard.review_cycle_days + ' days']
  ];
  return '<article class="standard"><div class="standard-head"><span class="mono">'+escapeHtml(standard.id)+'</span><div class="pills"><span class="pill">'+escapeHtml(standard.category)+'</span><span class="pill '+(standard.status === 'draft'?'draft':'')+'">'+escapeHtml(standard.status)+'</span></div></div><h3>'+escapeHtml(standard.title)+'</h3><p>'+escapeHtml(standard.rule)+'</p><details><summary>View standard &amp; governance metadata</summary><div class="details"><dl>'+details.map(([label,value])=>'<dt>'+escapeHtml(label)+'</dt><dd>'+escapeHtml(value)+'</dd>').join('')+'</dl></div></details></article>';
}
function renderLibrary(){
  const query=$('search').value.toLocaleLowerCase().trim();
  const category=$('category').value,status=$('status').value;
  const filtered=state.standards.filter(s=>(!category||s.category===category)&&(!status||s.status===status)&&(!query||[s.id,s.title,s.category,s.rule,s.owner,...s.tags,...s.applies_to].join(' ').toLocaleLowerCase().includes(query)));
  $('standards-list').innerHTML=filtered.length?filtered.map(card).join(''):'<p>No matching standards. Try another search or filter.</p>';
  $('result-count').textContent=filtered.length+' of '+state.standards.length+' standards';
}
const checks = [
  {id:'A11Y-001',terms:['click here','read more','learn more'],suggestion:'Replace generic link text with a description of the destination or action.'},
  {id:'LANG-001',terms:['utilize','commence','facilitate','subsequent','executed'],suggestion:'Use a familiar alternative where its meaning remains accurate.'},
  {id:'LANG-002',terms:['successfully','please note that','in order to'],suggestion:'Remove wording that does not add meaningful information.'}
];
function evaluate(){
  const sample=$('sample').value;
  const eligible=checks.map(c=>({...c,standard:state.standards.find(s=>s.id===c.id)})).filter(c=>c.standard?.status==='approved');
  const findings=eligible.flatMap(c=>{
    const matched=c.terms.filter(term=>new RegExp('\\b'+escapeRx(term)+'\\b','i').test(sample));
    return matched.length?[{...c,matched}]:[];
  });
  $('evaluation-empty').hidden=true;$('evaluation-output').hidden=false;
  const opening='<p class="eyebrow">Findings / Deterministic checks</p><h3>'+ (findings.length ? findings.length+' potential issue'+(findings.length===1?'':'s') : 'No matches found')+'</h3><p class="summary-line">'+(eligible.length-findings.length)+' of '+eligible.length+' automated checks passed. This does not certify the content as compliant or accessible.</p>';
  const markup=findings.map(f=>'<div class="finding"><div class="finding-top"><h4>'+escapeHtml(f.standard.title)+'</h4><span class="mono">'+escapeHtml(f.id)+'</span></div><p>Matched: '+f.matched.map(t=>'<code>'+escapeHtml(t)+'</code>').join(' ')+'</p><p>'+escapeHtml(f.suggestion)+'</p><p><strong>Grounding:</strong> '+escapeHtml(f.standard.rule)+'</p></div>').join('');
  const clear='<p class="good">No listed phrase patterns detected. Context, factual accuracy, component behavior, and policy still require human review.</p>';
  $('evaluation-output').innerHTML=opening+(findings.length?markup:clear);
}
function renderGovernance(){
  const list=state.standards;
  const approved=list.filter(s=>s.status==='approved').length;
  const counts=[['Standards',list.length],['Approved',approved],['Draft',list.length-approved]];
  $('governance-stats').innerHTML=counts.map(([label,n])=>'<div class="stat"><strong>'+n+'</strong><span>'+label+'</span></div>').join('');
  const owners={};list.forEach(s=>{owners[s.owner]=(owners[s.owner]||0)+1});
  $('owner-list').innerHTML=Object.entries(owners).sort((a,b)=>b[1]-a[1]).map(([owner,n])=>'<div class="owner"><span>'+escapeHtml(owner)+'</span><span>'+n+' standard'+(n===1?'':'s')+'</span></div>').join('');
}
$('search').addEventListener('input',renderLibrary);
$('category').addEventListener('change',renderLibrary);
$('status').addEventListener('change',renderLibrary);
$('sample').addEventListener('input',()=>{$('character-count').textContent=$('sample').value.length+' / 4000'});
$('evaluate-btn').addEventListener('click',evaluate);
const examples={transaction:'Your transaction has been successfully executed. Click here to view details.',error:"We couldn't load your account details. Try again.",clear:'Your transfer request is submitted. View transfer details.'};
document.querySelectorAll('[data-example]').forEach(b=>b.addEventListener('click',()=>{$('sample').value=examples[b.dataset.example];$('sample').dispatchEvent(new Event('input'));evaluate();}));
(async()=>{
 try{
  const response=await fetch('/lab/standards.json',{cache:'no-store'});
  if(!response.ok)throw new Error('Could not load standards');
  const data=await response.json();
  if(!Array.isArray(data.standards))throw new Error('Invalid standards payload');
  state.standards=data.standards;
  [...new Set(state.standards.map(s=>s.category))].sort().forEach(c=>{$('category').add(new Option(c,c))});
  renderLibrary();renderGovernance();$('sample').dispatchEvent(new Event('input'));
 }catch(error){
  $('standards-list').textContent='The standards library is unavailable. Please try again later.';
  $('result-count').textContent='Unable to load standards';
  $('evaluate-btn').disabled=true;
  $('governance-stats').textContent='Governance data unavailable.';
  console.error(error);
 }
})();