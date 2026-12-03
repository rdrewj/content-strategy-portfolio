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
import {selectVettedDraft} from '../lab/studio-fallback.js';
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
async function callStudio({input=simple,mode='generate',provider=basic,ip=true,global=true,context={}}={}){
  const logs=[], warnings=[], trace=[];
  const handler=createStudioHandler({
    env:fakeEnv,
    createLimits:()=>({perIp:{limit:()=>{trace.push('ip');return {success:ip};}},global:{limit:()=>{trace.push('global');return {success:global};}}}),
    createClient:()=>({messages:{create:async request=>{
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
      }
      assert.ok(payload.knowledge.some(r=>r.id==='LANG-001'));
      if(provider instanceof Error)throw provider;
      return provider.stop_reason?provider:responseFor(provider);
    }}}),
    logger:{error:(_,value)=>logs.push(value),warn:(_,value)=>warnings.push(value)}
  });
  const out={trace,logs,warnings};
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
  assert.match(out.data.review.at(-1),/Verify product capabilities/);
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

const fallbackCases=[
  [simple,inventedAccount,'LANG-001',/Account summary/,{}],
  [complex,inventedAccount,'LANG-001',/Account summary[\s\S]*Money transfer[\s\S]*Watchlist[\s\S]*Positions/,{}],
  [transferError,inventedRecovery,'COMP-003',/^We couldn’t complete your transfer\.$/,{components:'Errors',domains:'Money movement',intents:'Transfer funds'}]
];
for(const [input,output,rule,expected,context] of fallbackCases){
  const result=await callStudio({input,provider:draft(output),context});
  assert.equal(result.status,200);
  assert.equal(result.data.source,'vetted_fallback');
  assert.match(result.data.notice,/unconfirmed product detail/);
  assert.match(result.data.output,expected);
  assert.doesNotMatch(result.data.output,/recent activity|start a transfer|try again|tomorrow/i);
  assert.deepEqual(result.data.citations.map(r=>r.id),[rule]);
  assert.deepEqual(result.data.findings,[]);
  assert.deepEqual(result.trace,['ip','global','provider']);
  assert.deepEqual(result.warnings,[{stage:'response-validation',code:'product_fact_unverified'}]);
}
assert.equal(selectVettedDraft(transferError,{},[]),null);
assert.equal(selectVettedDraft(transferError,{},[{id:'COMP-003',version:'2.0'}]),null);
assert.ok(selectVettedDraft('  '+simple.toUpperCase().replace('headline and','headline   and')+'  ',{},ground(data,{})));

const failures=[
  [{input:complex,provider:responseFor('{"output":','max_tokens')},422,'response-parse','output_truncated'],
  [{provider:responseFor('{"output":')},502,'response-parse','output_parse_failed'],
  [{provider:responseFor('','refusal')},422,'response-parse','provider_refusal'],
  [{provider:responseFor('', 'stop_sequence')},502,'response-parse','output_incomplete'],
  [{provider:{output:'Hi'}},502,'response-validation','output_shape_invalid'],
  [{provider:{...basic,citations:[]}},502,'response-validation','citation_invalid'],
  [{provider:{...basic,citations:['UNKNOWN']}},502,'response-validation','citation_invalid'],
  [{provider:{...basic,findings:[{id:'LANG-001',evidence:'',explanation:'Evaluation-only content'}]}},502,'response-validation','output_shape_invalid'],
  [{mode:'evaluate',provider:basic},502,'response-validation','output_shape_invalid'],
  [{mode:'evaluate',provider:{...basic,findings:[{id:'LANG-001',evidence:'Not in input',explanation:'Unsupported evidence'}]}},502,'response-validation','finding_evidence_invalid'],
  [{mode:'evaluate',input:evaluationInput,provider:{...basic,findings:[{...validFinding,id:'UNKNOWN'}]}},502,'response-validation','finding_evidence_invalid'],
  [{mode:'evaluate',input:evaluationInput,provider:{...basic,findings:[{...validFinding,evidence:' ' }]}},502,'response-validation','finding_evidence_invalid'],
  [{input:simple+' with actual capabilities',provider:draft(inventedAccount)},422,'response-validation','product_fact_unverified'],
  [{input:simple,context:{components:'Errors'},provider:draft(inventedAccount)},422,'response-validation','product_fact_unverified'],
  [{input:transferError,context:{domains:'Account balances'},provider:draft(inventedRecovery)},422,'response-validation','product_fact_unverified'],
  [{input:transferError.replace('could not','could'),provider:draft(inventedRecovery)},422,'response-validation','product_fact_unverified'],
  [{input:transferError.replace('unknown','known'),provider:draft(inventedRecovery)},422,'response-validation','product_fact_unverified'],
  [{input:transferError+' Actually, the transfer completed.',provider:draft(inventedRecovery)},422,'response-validation','product_fact_unverified'],
  [{input:transferError,provider:{...draft(inventedRecovery),citations:['UNKNOWN']}},502,'response-validation','citation_invalid'],
  [{input:'The transfer failed. The recovery path is unknown.',provider:draft('Your transfer failed. Try again tomorrow or start another transfer.')},422,'response-validation','product_fact_unverified'],
  [{provider:Object.assign(Error('secret-input and fake-key'),{status:429})},502,'provider','upstream_failure']
];
for(const [options,status,stage,code] of failures){
  const result=await callStudio(options);
  assert.equal(result.status,status,code);
  assert.equal(result.logs[0].stage,stage,code);
  assert.equal(result.logs[0].code,code);
  assert.equal(result.data.output,undefined);
  assert.equal(result.data.source,undefined);
  assert.deepEqual(result.warnings,[]);
  assert.doesNotMatch(JSON.stringify(result),/secret-input|fake-key|stub-key|stub-token/);
}
const provided=await callStudio({input:simple+'\nConfirmed product fact: You can start a transfer.',provider:draft('Account summary\nYou can start a transfer.')});
assert.equal(provided.status,200);
assert.equal((await callStudio({input:simple+'\nConfirmed product fact: You can start a transfer.',provider:draft('You can schedule a transfer.')})).status,422);
const ipLimit=await callStudio({ip:false});
assert.equal(ipLimit.status,429);
assert.deepEqual(ipLimit.trace,['ip']);
const globalLimit=await callStudio({global:false});
assert.equal(globalLimit.status,429);
assert.deepEqual(globalLimit.trace,['ip','global']);
console.log('Studio API regression checks passed (synthetic provider responses; no live model calls)');
