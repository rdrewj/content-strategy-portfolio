import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {applicable} from '../lab/engine.js';

const readJson = path => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const schema = readJson('../evaluation/v0.5/case.schema.json');
const dataset = readJson('../evaluation/v0.5/cases.json');
const knowledge = readJson('../lab/standards.json');
const allRecords = [...knowledge.standards, ...knowledge.terminology, ...knowledge.components];
const byId = new Map(allRecords.map(record => [record.id, record]));
const caseShape = ['schema_version','case_id','case_status','scenario_type','knowledge_snapshot','task','context','facts','expected'];
const scenarioTypes = ['ordinary','conflicting','missing','ambiguous'];
const caseIds = new Set();
const counts = Object.fromEntries(scenarioTypes.map(type => [type,0]));
const modes = new Set();

function hasUniqueStrings(value) {
  return Array.isArray(value) && value.every(item => typeof item === 'string' && item.length > 0) && new Set(value).size === value.length;
}
function assertRecordIds(ids, label, caseId) {
  assert.ok(hasUniqueStrings(ids), `${caseId}: ${label} must be a unique string array`);
  for (const id of ids) assert.ok(byId.has(id), `${caseId}: unknown knowledge record ${id} in ${label}`);
}
function subset(left, right) {
  const rightSet = new Set(right);
  return left.every(value => rightSet.has(value));
}
function recordApplies(record, context) {
  return applicable(record, {components:context.component, domains:context.domain, intents:context.intent});
}

assert.equal(schema.properties.schema_version.const, dataset.dataset_version.slice(0,3));
assert.equal(dataset.status, 'approved', 'The retrieval benchmark requires a human-approved dataset');
assert.ok(Array.isArray(dataset.cases), 'Dataset cases must be an array');
assert.ok(dataset.cases.length >= 30 && dataset.cases.length <= 50, 'Expected 30–50 approved cases');

for (const item of dataset.cases) {
  const id = item.case_id;
  assert.deepEqual(Object.keys(item).sort(), [...caseShape].sort(), `${id}: unexpected or missing top-level case field`);
  assert.equal(item.schema_version, '0.5', `${id}: schema version mismatch`);
  assert.ok(/^CL-EVAL-[0-9]{3}$/.test(id), `${id}: invalid case ID`);
  assert.ok(!caseIds.has(id), `Duplicate case ID: ${id}`);
  caseIds.add(id);
  assert.equal(item.case_status, 'approved', `${id}: every case in an approved dataset must be approved`);
  assert.ok(scenarioTypes.includes(item.scenario_type), `${id}: unknown scenario type`);
  counts[item.scenario_type] += 1;
  assert.ok(['retrieval','generation','combined'].includes(item.task?.mode), `${id}: invalid task mode`);
  modes.add(item.task.mode);
  assert.ok(typeof item.task.brief === 'string' && item.task.brief.trim(), `${id}: task brief is required`);
  for (const key of ['component','domain','intent']) {
    assert.ok(typeof item.context?.[key] === 'string' && item.context[key].trim(), `${id}: context.${key} is required`);
  }
  assert.ok(item.knowledge_snapshot === dataset.knowledge_snapshot, `${id}: knowledge snapshot must match dataset manifest`);
  assert.ok(Array.isArray(item.facts?.known) && Array.isArray(item.facts?.unknown), `${id}: known and unknown facts are required`);
  assert.ok(item.facts.known.every(x => typeof x === 'string' && x.trim()), `${id}: known facts must be nonempty strings`);
  assert.ok(item.facts.unknown.every(x => typeof x === 'string' && x.trim()), `${id}: unknown facts must be nonempty strings`);
  const known = new Set(item.facts.known.map(x => x.trim().toLowerCase()));
  assert.ok(item.facts.unknown.every(x => !known.has(x.trim().toLowerCase())), `${id}: a fact cannot be both known and unknown`);

  const retrieval = item.expected?.retrieval;
  const citations = item.expected?.citations;
  const response = item.expected?.response;
  assert.ok(retrieval && citations && response, `${id}: retrieval, citations, and response expectations are required`);
  assertRecordIds(retrieval.relevant_record_ids, 'relevant_record_ids', id);
  assertRecordIds(retrieval.must_retrieve_record_ids, 'must_retrieve_record_ids', id);
  assertRecordIds(retrieval.disallowed_record_ids, 'disallowed_record_ids', id);
  assert.ok(subset(retrieval.must_retrieve_record_ids, retrieval.relevant_record_ids), `${id}: required records must be relevant`);
  assert.ok(!retrieval.disallowed_record_ids.some(recordId => retrieval.relevant_record_ids.includes(recordId)), `${id}: disallowed records cannot also be relevant`);
  for (const recordId of [...retrieval.relevant_record_ids, ...citations.allowed_record_ids]) {
    const record = byId.get(recordId);
    assert.equal(record.status, 'approved', `${id}: draft record ${recordId} cannot be labeled relevant or citation-allowed`);
    assert.ok(recordApplies(record, item.context), `${id}: record ${recordId} is not applicable to this case context`);
  }
  assertRecordIds(citations.allowed_record_ids, 'allowed citation IDs', id);
  assertRecordIds(citations.must_cite_record_ids, 'required citation IDs', id);
  assert.ok(subset(citations.allowed_record_ids, retrieval.relevant_record_ids), `${id}: allowed citation IDs must be relevant`);
  assert.ok(subset(citations.must_cite_record_ids, citations.allowed_record_ids), `${id}: required citation IDs must be allowed`);

  for (const [label, values] of Object.entries(response)) {
    assert.ok(hasUniqueStrings(values), `${id}: response.${label} must be a unique string array`);
  }
  assert.ok(!Object.hasOwn(response, 'expected_output'), `${id}: do not add a gold response string`);
  if (item.task.mode !== 'retrieval') {
    assert.ok(response.acceptable_outcomes.length > 0, `${id}: generation cases need outcome criteria`);
  }
}
for (const type of scenarioTypes) assert.ok(counts[type] >= 6, `Need at least six ${type} cases`);
for (const mode of ['retrieval','generation','combined']) assert.ok(modes.has(mode), `Corpus is missing ${mode} cases`);

console.log(`Approved benchmark checks passed: ${dataset.cases.length} cases; ${JSON.stringify(counts)}; dataset ${dataset.dataset_version}.`);
