import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validateKnowledge,retrieve,evaluateText} from '../lab/engine.js';
const data=validateKnowledge(JSON.parse(readFileSync(new URL('../lab/standards.json',import.meta.url),'utf8')));
assert.equal(data.standards.length,18);
assert.equal(retrieve(data.standards).length,16);
assert.equal(evaluateText(data.standards,'Click here to successfully execute.').findings.length,2);
assert.equal(evaluateText(data.standards,'Click here',{components:'Errors'}).findings.length,0);
assert.equal(evaluateText(data.standards,'Click here',{components:'Links'}).findings[0].id,'A11Y-001');
assert.equal(evaluateText(data.standards,'   ').eligible.length,0);
assert.equal(retrieve(data.terminology,{domains:'Money movement'}).length,3);
assert.equal(retrieve(data.components,{components:'Errors'}).length,1);
assert.throws(()=>validateKnowledge({...data,components:[...data.components,data.components[0]]}));
console.log('Content Layer checks passed');

import {ground,validateResponse} from '../lab/intelligence.js';
const grounded=ground(data,{components:'Errors'});
assert.ok(grounded.some(r=>r.id==='COMP-003'));
assert.ok(!grounded.some(r=>r.id==='A11Y-001'||r.id==='TRUST-002'||r.id==='GOV-001'));
const example={output:'Review recovery.',findings:[{id:'COMP-003',evidence:'Error 500',explanation:'Technical error'}],citations:['COMP-003'],review:['Verify recovery path']};
assert.equal(validateResponse(example,grounded,'evaluate','Error 500').citations[0].version,'1.0');
assert.throws(()=>validateResponse({...example,citations:['UNKNOWN']},grounded,'evaluate','Error 500'));
assert.throws(()=>validateResponse(example,grounded,'evaluate','Different input'));
console.log('Grounding and citation checks passed');

import {createStudioHandler} from '../api/content-layer.js';
import {renderStudioCopy} from '../lab/studio-render.js';
const simple='Write headline and intro copy for account summary for a financial website.';
const complex='Write engaging headlines and intro copy for account summary, money transfer, watchlist, and positions pages for a financial website.';
const transferError='Write an error message for a transfer that could not be completed. The recovery path is unknown.';
const inventedAccount='Account summary\nView recent activity and start a transfer.';
const inventedRecovery='Your transfer failed. Try again tomorrow or start another transfer.';
const responseFor=(content,stop_reason='end_turn')=>({stop_reason,content:[{type:'text',text:typeof content==='string'?content:JSON.stringify(content)}]});
const draft=output=>({output,citations:['LANG-001'],review:[]});
const basic=draft('Account summary\nA snapshot of your account.');
const four=draft('**Account summary**\nA snapshot of your account.\n\n**Money transfer**\nAbout money transfers.\n\n**Watchlist**\nA closer look at your watchlist.\n\n**Positions**\nAn overview of your positions.');
const fakeEnv={ENABLE_CONTENT_LAYER_AI:'true',ANTHROPIC_API_KEY:'stub-key',UPSTASH_REDIS_REST_URL:'https://example.invalid',UPSTASH_REDIS_REST_TOKEN:'stub-token'};
async function callStudio({input=simple,mode='generate',provider=basic,ip=true,global=true,context={},noGuidance=false,setupFailure=false}={}){
  const logs=[], trace=[];
  const gate=(name,result)=>({limit:async()=>{
    trace.push(name);
    if(result instanceof Error)throw result;
    return typeof result==='boolean'?{success:result}:result;
  }});
  const handler=createStudioHandler({
    env:fakeEnv,
    ...(noGuidance?{retrieveKnowledge:()=>[]}:{}),
    createLimits:()=>({perIp:gate('ip',ip),global:gate('global',global)}),
    createClient:()=>{if(setupFailure)throw Error('fake-key');return {messages:{create:async request=>{
      trace.push('provider');
      const payload=JSON.parse(request.messages[0].content);
      assert.equal(payload.input,input);
      assert.equal(payload.mode,mode);
      assert.equal(request.model,'claude-sonnet-4-6');
      assert.equal(request.max_tokens,1400);
      assert.equal(request.output_config.format.type,'json_schema');
      const schema=request.output_config.format.schema;
      assert.equal(schema.additionalProperties,false);
      const fields=mode==='generate'?['citations','output','review']:['citations','findings','output','review'];
      assert.deepEqual([...schema.required].sort(),fields);
      assert.deepEqual(Object.keys(schema.properties).sort(),fields);
      if(mode==='evaluate'){
        assert.deepEqual([...schema.properties.findings.items.required].sort(),['evidence','explanation','id']);
        assert.match(request.system,/verbatim substring/);
      }else{
        assert.match(request.system,/Do not report findings/);
        assert.match(request.system,/ordinary-language brief/);
        assert.match(request.system,/reasonable drafting choices/);
        assert.match(request.system,/concrete question to review/);
        assert.match(request.system,/use an empty citations list/);
      }
      if(noGuidance)assert.deepEqual(payload.knowledge,[]);
      else assert.ok(payload.knowledge.some(r=>r.id==='LANG-001'));
      if(provider instanceof Error)throw provider;
      return provider.stop_reason?provider:responseFor(provider);
    }}};},
    logger:{error:(_,value)=>logs.push(value)}
  });
  const out={trace,logs};
  const res={setHeader(){},status(code){out.status=code;return this;},json(data){out.data=data;}};
  await handler({method:'POST',body:{mode,input,context},headers:{}},res);
  return out;
}
for(const [input,provider] of [[simple,basic],[complex,four]]){
  const out=await callStudio({input,provider});
  assert.equal(out.status,200);
  assert.deepEqual(out.trace,['ip','global','provider']);
  assert.equal(out.data.output,provider.output);
  assert.equal(out.data.source,undefined);
  assert.deepEqual(out.data.findings,[]);
  assert.equal(out.data.citations[0].id,'LANG-001');
  assert.equal(out.data.reviewStatus,'unverified');
  assert.equal(out.data.citationStatus,'verified');
  assert.equal(out.data.factWarning,undefined);
}
assert.match(renderStudioCopy(four.output),/<strong>Watchlist<\/strong>/);
assert.equal(renderStudioCopy('## Example\n\n- **Draft**\n- <img src=x onerror=alert(1)>'),'<h4>Example</h4><ul><li><strong>Draft</strong></li><li>&lt;img src=x onerror=alert(1)&gt;</li></ul>');

const evaluationInput='Click here for more information.';
const validFinding={id:'LANG-001',evidence:'Click here',explanation:'The link text is not specific.'};
const evaluated=await callStudio({input:evaluationInput,mode:'evaluate',provider:{...basic,findings:[validFinding]}});
assert.equal(evaluated.status,200);
assert.deepEqual(evaluated.data.findings,[validFinding]);
assert.deepEqual(evaluated.trace,['ip','global','provider']);
const noFindings=await callStudio({input:evaluationInput,mode:'evaluate',provider:{...basic,findings:[]}});
assert.equal(noFindings.status,200);
assert.deepEqual(noFindings.data.findings,[]);

const errorResult=await callStudio({input:transferError,context:{components:'Errors',domains:'Money movement',intents:'Transfer funds'},provider:{output:'We couldn’t complete your transfer.',citations:['COMP-003'],review:['Recovery is unknown.']}});
assert.equal(errorResult.status,200);
assert.equal(errorResult.data.output,'We couldn’t complete your transfer.');
assert.equal(errorResult.data.factWarning,undefined);
assert.equal(errorResult.data.reviewStatus,'unverified');
assert.deepEqual(errorResult.data.citations.map(r=>r.id),['COMP-003']);

const provided=await callStudio({
  input:'Write microcopy for this fictional transfer page. You can start a transfer here.',
  provider:draft('You can start a transfer.')
});
assert.equal(provided.status,200);
assert.equal(provided.data.factWarning,undefined);

for(const [input,output] of [[simple,inventedAccount],[complex,inventedAccount],[transferError,inventedRecovery],['Write a pending payment reminder', 'You can cancel a payment.']]){
  const result=await callStudio({input,provider:draft(output)});
  assert.equal(result.status,200);
  assert.equal(result.data.output,output);
  assert.match(result.data.factWarning,/may assume a product capability/);
  assert.equal(result.data.reviewStatus,'unverified');
  assert.deepEqual(result.data.citations.map(r=>r.id),['LANG-001']);
  assert.deepEqual(result.trace,['ip','global','provider']);
  assert.deepEqual(result.logs,[]);
}

for(const citations of [undefined,[],['UNKNOWN'],[' UNKNOWN '],[{id:'LANG-001'}]]){
  const result=await callStudio({provider:{...basic,citations}});
  assert.equal(result.status,200);
  assert.equal(result.data.output,basic.output);
  assert.equal(result.data.citationStatus,'none');
  assert.deepEqual(result.data.citations,[]);
  assert.match(result.data.review.at(-1),/No citations could be verified/);
}
const partial=await callStudio({provider:{...basic,citations:['LANG-001','GOV-001','UNKNOWN','LANG-001'],review:[null,'','Model review note.'],findings:[validFinding],source:'verified'}});
assert.equal(partial.status,200);
assert.equal(partial.data.citationStatus,'partial');
assert.deepEqual(partial.data.citations.map(r=>r.id),['LANG-001']);
assert.equal(partial.data.source,undefined);
assert.deepEqual(partial.data.findings,[]);
assert.equal(partial.data.review[0],'Model review note.');
assert.match(partial.data.review.at(-1),/were omitted/);

// Unfamiliar scenarios exercise transport and review behavior, not live model quality.
const unfamiliar=[
  {
    input:'Need a quick confirmation for freezing a debit card. They pressed Freeze and it worked. We have not decided what happens to recurring payments.',
    output:'Card frozen',
    review:['Assumed a short confirmation title because the action is already complete. Confirm what happens to recurring payments before describing their status.'],
    citations:['LANG-001','UNRETRIEVED-CARD-RULE'], status:'partial'
  },
  {
    input:'Switching from paper to digital statements. They still arrive monthly. Please write a settings label and helper text. No launch date has been set.',
    output:'Paperless statements\nGet your monthly statements digitally.',
    review:['Should the helper text say when the change takes effect? No effective date was supplied.'],
    citations:[], status:'none'
  },
  {
    input:'I need two brief lines introducing a joint account application. The audience is couples, but we do not know whether both people need to be present or what they must bring.',
    output:'Apply for a joint account\nStart setting up an account together.',
    review:['Assumed an invitation to begin rather than a checklist. Confirm who must be present and what information applicants need before adding instructions.'],
    citations:['LANG-001'], status:'verified'
  },
  {
    input:'Our fictional app couldn’t send the money. Write the error text. Nobody’s told us what to recommend next.',
    output:'We couldn’t send your money.',
    review:['What should customers do after this error? No next step was supplied.'],
    citations:['COMP-003'], status:'verified'
  }
];
for(const novel of unfamiliar){
  const {input,output,review,citations,status}=novel;
  const out=await callStudio({input,provider:{output,review,citations}});
  assert.equal(out.status,200);
  assert.equal(out.data.output,output);
  assert.deepEqual(out.data.review.slice(0,review.length),review);
  assert.equal(out.data.citationStatus,status);
  assert.equal(out.data.reviewStatus,'unverified');
  assert.deepEqual(out.data.citations.map(record=>record.id),citations.filter(id=>id!=='UNRETRIEVED-CARD-RULE'));
  assert.equal(out.data.source,undefined);
  assert.deepEqual(out.trace,['ip','global','provider']);
}

const noGuidance=await callStudio({input:unfamiliar[1].input,provider:unfamiliar[1],noGuidance:true});
assert.equal(noGuidance.status,200);
assert.equal(noGuidance.data.output,unfamiliar[1].output);
assert.equal(noGuidance.data.citationStatus,'none');
assert.deepEqual(noGuidance.trace,['ip','global','provider']);
const noEvaluationGuidance=await callStudio({mode:'evaluate',noGuidance:true});
assert.equal(noEvaluationGuidance.status,422);
assert.deepEqual(noEvaluationGuidance.trace,[]);

const failures=[
  [{input:complex,provider:responseFor('{"output":','max_tokens')},422,'response-parse','output_truncated'],
  [{provider:responseFor('{"output":')},502,'response-parse','output_parse_failed'],
  [{provider:responseFor('','refusal')},422,'response-parse','provider_refusal'],
  [{provider:responseFor('', 'stop_sequence')},502,'response-parse','output_incomplete'],
  [{provider:{...basic,output:''}},502,'response-validation','output_shape_invalid'],
  [{mode:'evaluate',provider:{...basic,findings:[],citations:[]}},502,'response-validation','citation_invalid'],
  [{mode:'evaluate',provider:{...basic,findings:[],citations:['LANG-001','UNKNOWN']}},502,'response-validation','citation_invalid'],
  [{mode:'evaluate',provider:basic},502,'response-validation','output_shape_invalid'],
  [{mode:'evaluate',provider:{...basic,findings:[{id:'LANG-001',evidence:'Not in input',explanation:'Unsupported evidence'}]}},502,'response-validation','finding_evidence_invalid'],
  [{mode:'evaluate',input:evaluationInput,provider:{...basic,findings:[{...validFinding,id:'UNKNOWN'}]}},502,'response-validation','finding_evidence_invalid'],
  [{mode:'evaluate',input:evaluationInput,provider:{...basic,findings:[{...validFinding,evidence:' ' }]}},502,'response-validation','finding_evidence_invalid'],
  [{provider:Object.assign(Error('secret-input and fake-key'),{status:429})},502,'provider','upstream_failure']
];
for(const [options,status,stage,code] of failures){
  const result=await callStudio(options);
  assert.equal(result.status,status,code);
  assert.equal(result.logs[0].stage,stage,code);
  assert.equal(result.logs[0].code,code);
  assert.equal(result.data.output,undefined);
  assert.equal(result.data.source,undefined);
  assert.doesNotMatch(JSON.stringify(result),/secret-input|fake-key|stub-key|stub-token/);
}
const ipLimit=await callStudio({ip:false});
assert.equal(ipLimit.status,429);
assert.deepEqual(ipLimit.trace,['ip']);
const globalLimit=await callStudio({global:false});
assert.equal(globalLimit.status,429);
assert.deepEqual(globalLimit.trace,['ip','global']);
for(const gate of ['ip','global']){
  for(const failure of [{success:true,reason:'timeout'},Error('fake-key'),null]){
    const result=await callStudio({[gate]:failure});
    assert.ok([502,503].includes(result.status));
    assert.deepEqual(result.trace,gate==='ip'?['ip']:['ip','global']);
    assert.equal(result.logs[0].stage,'rate-limit-'+gate);
    assert.doesNotMatch(JSON.stringify(result),/fake-key/);
  }
}
const setup=await callStudio({setupFailure:true});
assert.deepEqual(setup.trace,[]);
assert.equal(setup.logs[0].stage,'provider-setup');
for(const provider of [Error('network timeout'),responseFor('{')]){
  const result=await callStudio({provider});
  assert.deepEqual(result.trace,['ip','global','provider']);
  assert.equal(result.status,502);
}
for(const [input,output] of [
  ['Do not promise no fees.','No fees.'],
  ['Visitors cannot reserve lockers.','You can reserve lockers.'],
  ['Write a pickup reminder. Avoid promising overnight delivery.','Overnight delivery.'],
  ["A tram arrival display. Don’t say arrivals update instantly.",'Updates arrive instantly.']
]){
  const result=await callStudio({input,provider:draft(output)});
  assert.equal(result.status,200);
  assert.equal(result.data.output,'');
  assert.match(result.data.factWarning,/may conflict/);
}
for(const review of [undefined,'unclear',['  '],[null,'Check the date.'],Array(13).fill('Check the date.')]){
  const result=await callStudio({input:'Friendly heading for a museum kiosk. Do not use slang.',provider:{...draft('Welcome to the museum'),review}});
  assert.equal(result.data.output,'Welcome to the museum');
  assert.equal(result.data.factWarning,undefined);
  assert.ok(result.data.review.some(note=>note.includes('notes are incomplete')));
  if(Array.isArray(review)&&review.includes('Check the date.'))assert.ok(result.data.review.includes('Check the date.'));
  const evaluated=await callStudio({mode:'evaluate',provider:{...basic,findings:[],review}});
  assert.equal(evaluated.status,502);
}
console.log('Studio API regression checks passed (synthetic provider responses; no live model calls)');
