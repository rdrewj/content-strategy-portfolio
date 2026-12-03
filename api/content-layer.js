import Anthropic from '@anthropic-ai/sdk';
import {readFile} from 'node:fs/promises';
import {Redis} from '@upstash/redis';
import {Ratelimit} from '@upstash/ratelimit';
import {isIP} from 'node:net';
import {validateKnowledge} from '../lab/engine.js';
import {ground,validateResponse} from '../lab/intelligence.js';
import {selectVettedDraft} from '../lab/studio-fallback.js';
import {parseStudioResponse,responseFormats,StudioError,studioInstructions} from '../lab/studio-response.js';
function createRateLimiters(url,token){
  const redis=new Redis({url,token});
  return {
    perIp:new Ratelimit({redis,limiter:Ratelimit.fixedWindow(5,'1 d'),prefix:'content-layer-ip'}),
    global:new Ratelimit({redis,limiter:Ratelimit.fixedWindow(30,'1 d'),prefix:'content-layer-global'})
  };
}
export function createStudioHandler({
  env=process.env,
  createLimits=createRateLimiters,
  createClient=apiKey=>new Anthropic({apiKey,maxRetries:0,timeout:25000}),
  logger=console
}={}){
  return async function handler(req,res){
    res.setHeader('Cache-Control','no-store');
    if(req.method!=='POST')return res.status(405).json({error:'Method not allowed'});
    if(env.ENABLE_CONTENT_LAYER_AI!=='true'||!env.ANTHROPIC_API_KEY||!env.UPSTASH_REDIS_REST_URL||!env.UPSTASH_REDIS_REST_TOKEN)return res.status(503).json({error:'Live AI is not enabled. The knowledge library and deterministic evaluator remain available.'});
    const {mode,input,context={}}=req.body||{};
    if(!['generate','evaluate'].includes(mode)||typeof input!=='string'||!input.trim()||input.length>1500||!context||typeof context!=='object'||Array.isArray(context))return res.status(400).json({error:'Provide a valid mode and 1–1500 characters of fictional content.'});
    let stage='knowledge';
    try{
      const data=validateKnowledge(JSON.parse(await readFile(new URL('../lab/standards.json',import.meta.url),'utf8')));
      const records=[...data.standards,...data.terminology,...data.components];
      for(const [k,v] of Object.entries(context))if(!['components','domains','intents'].includes(k)||typeof v!=='string'||(v&&!records.some(r=>r.context[k].includes(v))))return res.status(400).json({error:'Invalid scenario context'});
      const knowledge=ground(data,context);
      if(!knowledge.length)return res.status(422).json({error:'No approved knowledge applies.'});
      stage='rate-limit';
      const {perIp,global}=createLimits(env.UPSTASH_REDIS_REST_URL,env.UPSTASH_REDIS_REST_TOKEN);
      stage='client-ip';
      const forwarded=req.headers?.['x-forwarded-for'];
      const candidate=(Array.isArray(forwarded)?forwarded[0]:forwarded);
      const first=typeof candidate==='string'?candidate.split(',')[0].trim():'';
      const remote=req.socket?.remoteAddress;
      const ip=isIP(first)?first:(typeof remote==='string'&&isIP(remote)?remote:'unknown');
      stage='rate-limit-ip';
      const ipResult=await perIp.limit(ip);
      if(!ipResult.success)return res.status(429).json({error:'Daily demonstration limit reached.'});
      stage='rate-limit-global';
      const globalResult=await global.limit('all');
      if(!globalResult.success)return res.status(429).json({error:'Daily demonstration limit reached.'});
      stage='provider';
      const client=createClient(env.ANTHROPIC_API_KEY);
      const response=await client.messages.create({model:'claude-sonnet-4-6',max_tokens:1400,system:studioInstructions[mode],output_config:{format:responseFormats[mode]},messages:[{role:'user',content:JSON.stringify({mode,input,context,knowledge})}]});
      stage='response-parse';
      const parsed=parseStudioResponse(response);
      stage='response-validation';
      let result;
      try{
        result=validateResponse(parsed,knowledge,mode,input);
      }catch(error){
        if(mode!=='generate'||!(error instanceof StudioError)||error.code!=='product_fact_unverified')throw error;
        const draft=selectVettedDraft(input,context,knowledge);
        if(!draft)throw error;
        result={
          ...validateResponse(draft,knowledge,mode,input),
          source:'vetted_fallback',
          notice:'The AI draft included an unconfirmed product detail. This neutral draft uses only information in your brief.'
        };
        logger.warn?.('Content Layer used vetted fallback',{stage,code:error.code});
      }
      return res.status(200).json(result);
    }catch(error){
      const expected=error instanceof StudioError;
      const status=Number.isInteger(error?.status)&&error.status>=400&&error.status<=599?error.status:undefined;
      // Do not log raw provider errors, model output, user input, IPs, or credentials.
      logger.error('Content Layer failure',{stage,code:expected?error.code:'upstream_failure',upstreamStatus:expected?undefined:status});
      return res.status(expected?error.status:502).json({error:expected?error.publicMessage:'The AI service is unavailable. Try again later. The knowledge library and deterministic evaluator still work.'});
    }
  };
}
export default createStudioHandler();
