import {readFileSync} from 'node:fs';
import {applicable, retrieve} from '../lab/engine.js';

const readJson = path => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const dataset = readJson('../evaluation/v0.5/cases.json');
const knowledge = readJson('../lab/standards.json');
if (dataset.status !== 'approved' || dataset.cases.some(item => item.case_status !== 'approved')) {
  throw new Error('Only a human-approved dataset can be scored.');
}
if (dataset.knowledge_snapshot !== dataset.cases[0]?.knowledge_snapshot) {
  throw new Error('Dataset and case knowledge snapshots do not match.');
}

const records = [...knowledge.standards, ...knowledge.terminology, ...knowledge.components];
const byScenario = new Map();
const results = [];
let relevantTotal = 0, relevantRetrieved = 0, mustTotal = 0, mustRetrieved = 0;
let returnedTotal = 0, irrelevantTotal = 0, disallowedCases = 0;
const disallowedIds = new Set();

for (const item of dataset.cases) {
  const context = {components:item.context.component, domains:item.context.domain, intents:item.context.intent};
  const retrieved = retrieve(records, context);
  const retrievedIds = new Set(retrieved.map(record => record.id));
  const relevant = item.expected.retrieval.relevant_record_ids;
  const mustRetrieve = item.expected.retrieval.must_retrieve_record_ids;
  const disallowed = item.expected.retrieval.disallowed_record_ids;
  const relevantHits = relevant.filter(id => retrievedIds.has(id)).length;
  const mustHits = mustRetrieve.filter(id => retrievedIds.has(id)).length;
  const irrelevant = [...retrievedIds].filter(id => !relevant.includes(id));
  const blocked = [...retrievedIds].filter(id => disallowed.includes(id));
  relevantTotal += relevant.length;
  relevantRetrieved += relevantHits;
  mustTotal += mustRetrieve.length;
  mustRetrieved += mustHits;
  returnedTotal += retrievedIds.size;
  irrelevantTotal += irrelevant.length;
  if (blocked.length) disallowedCases += 1;
  blocked.forEach(id => disallowedIds.add(id));
  const row = {
    case_id:item.case_id,
    scenario_type:item.scenario_type,
    relevant_record_coverage: relevant.length ? relevantHits / relevant.length : null,
    must_retrieve_recall: mustRetrieve.length ? mustHits / mustRetrieve.length : null,
    retrieved_record_count: retrievedIds.size,
    irrelevant_record_count: irrelevant.length,
    disallowed_retrieved_ids: blocked
  };
  results.push(row);
  if (!byScenario.has(item.scenario_type)) byScenario.set(item.scenario_type, {cases:0,relevant:0,relevant_hits:0,must:0,must_hits:0,returned:0,irrelevant:0,disallowed_cases:0});
  const group=byScenario.get(item.scenario_type);
  group.cases++;
  group.relevant+=relevant.length;
  group.relevant_hits+=relevantHits;
  group.must+=mustRetrieve.length;
  group.must_hits+=mustHits;
  group.returned+=retrievedIds.size;
  group.irrelevant+=irrelevant.length;
  if(blocked.length)group.disallowed_cases++;
}
const rate = (n,d) => d ? n/d : null;
const metrics = {
  relevant_record_coverage:rate(relevantRetrieved,relevantTotal),
  must_retrieve_recall:rate(mustRetrieved,mustTotal),
  irrelevant_retrieval_rate:rate(irrelevantTotal,returnedTotal),
  relevant_records_labeled:relevantTotal,
  relevant_records_retrieved:relevantRetrieved,
  must_retrieve_records:mustTotal,
  returned_records:returnedTotal,
  irrelevant_records:irrelevantTotal,
  cases_with_disallowed_retrieval:disallowedCases,
  disallowed_record_ids_retrieved:[...disallowedIds].sort()
};

const byScenarioMetrics = Object.fromEntries([...byScenario].map(([name,g])=>[name,{
  cases:g.cases,
  relevant_record_coverage:rate(g.relevant_hits,g.relevant),
  must_retrieve_recall:rate(g.must_hits,g.must),
  irrelevant_retrieval_rate:rate(g.irrelevant,g.returned),
  cases_with_disallowed_retrieval:g.disallowed_cases
}]));
const output = {
  evidence_type:'deterministic_retrieval',
  dataset_version:dataset.dataset_version,
  knowledge_snapshot:dataset.knowledge_snapshot,
  implementation_commit:process.env.GITHUB_SHA ?? 'local-working-tree',
  case_count:dataset.cases.length,
  metrics,
  by_scenario:byScenarioMetrics,
  not_measured:[
    'citation validity against generated output',
    'unsupported-claim coverage',
    'human editorial quality',
    'live or simulated model behavior'
  ],
  cases:results
};
console.log(JSON.stringify(output,null,2));

