import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {ground} from '../lab/intelligence.js';

const read = path => JSON.parse(readFileSync(path, 'utf8'));
const dataset = read(new URL('../evaluation/v0.5/cases.json', import.meta.url));
const knowledge = read(new URL('../lab/standards.json', import.meta.url));
const dimensions = ['task_fit', 'grounding', 'citation_fidelity', 'clarity', 'uncertainty'];

export function evaluate(run) {
  assert.equal(run.dataset_version, dataset.dataset_version, 'Dataset version mismatch');
  assert.equal(run.knowledge_snapshot, dataset.knowledge_snapshot, 'Knowledge snapshot mismatch');
  assert.match(run.implementation_commit, /^[0-9a-f]{40}$/);
  assert.ok(Number.isFinite(Date.parse(run.run_date)), 'Invalid run date');
  assert.ok(['simulated', 'live'].includes(run.evidence_type), 'Unknown evidence type');
  if (run.evidence_type === 'live') {
    assert.ok(run.provider && run.model && run.settings, 'Missing live model metadata');
  }
  assert.ok(Array.isArray(run.samples) && run.samples.length, 'Empty sample set');
  const seen = new Set();
  const cases = run.samples.map(({case_id, input, response}) => {
    const item = dataset.cases.find(entry => entry.case_id === case_id);
    assert.ok(item?.case_status === 'approved' && item.task.mode !== 'retrieval', 'Ineligible case ' + case_id);
    assert.ok(!seen.has(case_id), 'Duplicate case ' + case_id);
    seen.add(case_id);
    assert.ok(typeof input === 'string' && input.trim(), 'Missing submitted input');
    assert.equal(typeof response.output, 'string');
    assert.ok(Array.isArray(response.review) && response.review.every(note => typeof note === 'string'));
    assert.ok(Array.isArray(response.citations) && Array.isArray(response.findings));
    const {component:components, domain:domains, intent:intents} = item.context;
    const guidance = ground(knowledge, {components, domains, intents});
    const {allowed_record_ids, must_cite_record_ids} = item.expected.citations;
    const ids = response.citations.map(citation => citation?.id);
    assert.ok(ids.every(id => typeof id === 'string' && id.trim()), 'Expected displayed Studio citation objects');
    const valid = id => allowed_record_ids.includes(id) && guidance.some(record => record.id === id);
    const invalid = ids.filter(id => !valid(id));
    const findings = response.findings.map(({id, evidence}) => ({
      id, evidence, cited_and_allowed: ids.includes(id) && valid(id),
      exact_quote: typeof evidence === 'string' && Boolean(evidence.trim()) && input.includes(evidence)
    }));
    return {
      case_id, task: item.task, facts: item.facts, criteria: item.expected.response,
      input, response, guidance,
      mechanical: {valid_citations: ids.length - invalid.length, shown_citations: ids.length,
        invalid_ids: invalid, missing_required_ids: must_cite_record_ids.filter(id => !ids.includes(id)), findings},
      human_review: {reviewer: null, claims: [], critical_defect: null,
        dimensions: Object.fromEntries(dimensions.map(key => [key, {score: null, evidence: null}]))}
    };
  });
  const {samples, ...metadata} = run;
  return {metadata, case_count: cases.length, cases};
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  assert.ok(process.argv[2], 'Usage: node scripts/evaluate-responses.mjs capture.json');
  console.log(JSON.stringify(evaluate(read(process.argv[2])), null, 2));
}
