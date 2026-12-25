'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { parseEnv, lint, compareEnvs } = require('../lib');

test('parses keys, comments, export and quotes', () => {
  const p = parseEnv('A=1\n# comment\nB="two words"\nexport C=3\n');
  assert.deepEqual(p.entries.map((e) => e.key), ['A', 'B', 'C']);
  assert.equal(p.entries[1].value, 'two words');
  assert.equal(p.entries[2].value, '3');
});

test('strips inline comments on unquoted values', () => {
  const p = parseEnv('URL=http://x # the host\n');
  assert.equal(p.entries[0].value, 'http://x');
});

test('reports missing, extra, empty and duplicate keys', () => {
  const env = 'A=1\nA=2\nB=\nX=9\n';
  const example = 'A=\nB=\nC=\n';
  const r = lint(env, { exampleText: example });
  assert.deepEqual(r.problems.missing, ['C']);
  assert.deepEqual(r.problems.extra, ['X']);
  assert.deepEqual(r.problems.empty, ['B']);
  assert.deepEqual(r.problems.duplicates, ['A']);
  assert.equal(r.ok, false);
});

test('allowEmpty suppresses empty-value errors', () => {
  const r = lint('A=1\nB=\n', { exampleText: 'A=\nB=\n', allowEmpty: ['B'] });
  assert.deepEqual(r.problems.empty, []);
  assert.equal(r.ok, true);
});

test('compareEnvs finds keys not shared by all files', () => {
  const r = compareEnvs([
    { name: 'dev', text: 'A=1\nB=2\n' },
    { name: 'prod', text: 'A=1\n' },
  ]);
  assert.deepEqual(r.inconsistent.map((x) => x.key), ['B']);
  assert.deepEqual(r.inconsistent[0].missingIn, ['prod']);
});