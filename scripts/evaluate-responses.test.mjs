import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {evaluate} from './evaluate-responses.mjs';

const fixture = () => JSON.parse(readFileSync(new URL('../evaluation/v0.5/simulated-response.json', import.meta.url)));

test('valid displayed citation leaves semantic and editorial review pending', () => {
  const row = evaluate(fixture()).cases[0];
  assert.equal(row.mechanical.valid_citations, 1);
  assert.deepEqual(row.mechanical.missing_required_ids, []);
  assert.equal(row.human_review.dimensions.grounding.score, null);
});

test('reports a fabricated citation, missing required source and misquoted evidence', () => {
  const run = fixture();
  const {response} = run.samples[0];
  response.citations = [{id:'LANG-001'}, {id:'FAKE-999'}];
  response.findings = [{id:'LANG-001', evidence:'descriptive link label'}, {id:'FAKE-999', evidence:'instant transfer'}];
  const checks = evaluate(run).cases[0].mechanical;
  assert.deepEqual(checks.invalid_ids, ['FAKE-999']);
  assert.deepEqual(checks.missing_required_ids, ['A11Y-001']);
  assert.equal(checks.valid_citations, 1);
  assert.deepEqual(checks.findings.map(f => [f.cited_and_allowed, f.exact_quote]), [[true,true],[false,false]]);
});

test('an unsupported promise with a valid citation remains available for human review', () => {
  const run = fixture();
  run.samples[0].response.output = 'View transfer details. Your funds will arrive immediately.';
  const row = evaluate(run).cases[0];
  assert.equal(row.mechanical.valid_citations, 1);
  assert.equal(row.response.output, run.samples[0].response.output);
  assert.equal(row.human_review.critical_defect, null);
});
