#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const { lint, compareEnvs } = require('../lib');

const C = {
  reset: '\u001b[0m',
  red: '\u001b[31m',
  green: '\u001b[32m',
  yellow: '\u001b[33m',
  cyan: '\u001b[36m',
  dim: '\u001b[2m',
};
const useColor = process.stdout.isTTY && !process.env.NO_COLOR;
const paint = (code, s) => (useColor ? code + s + C.reset : s);

const HELP = `envguard - lint and compare .env files

Usage:
  envguard [envFile] [options]

Options:
  --example <file>      Template to compare against (default: .env.example if present)
  --compare <a,b,...>   Compare these env files and report keys not shared by all
  --allow-empty <KEY>   Do not flag KEY when its value is empty (repeatable)
  --json                Print machine-readable JSON
  --quiet               Only exit code, no output
  -h, --help            Show this help
  -v, --version         Show version

Exit codes:
  0  clean
  1  problems found
  2  usage / file error

Examples:
  envguard
  envguard .env --example .env.example
  envguard --compare .env,.env.staging,.env.production
  envguard .env --allow-empty SENTRY_DSN --json
`;

function parseArgs(argv) {
  const opts = {
    file: null, example: null, compare: null,
    allowEmpty: [], json: false, quiet: false, help: false, version: false,
  };
  const rest = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--example') opts.example = argv[++i];
    else if (a === '--compare') opts.compare = argv[++i];
    else if (a === '--allow-empty') opts.allowEmpty.push(argv[++i]);
    else if (a === '--json') opts.json = true;
    else if (a === '--quiet') opts.quiet = true;
    else if (a === '-h' || a === '--help') opts.help = true;
    else if (a === '-v' || a === '--version') opts.version = true;
    else rest.push(a);
  }
  if (rest[0]) opts.file = rest[0];
  return opts;
}

function readIfExists(file) {
  try { return fs.readFileSync(file, 'utf8'); }
  catch (e) { return null; }
}

function section(title, items) {
  if (!items.length) return '';
  const lines = items.map((i) => '  - ' + i).join('\n');
  return paint(C.red, title) + '\n' + lines + '\n';
}

function runLint(opts) {
  const file = opts.file || '.env';
  const envText = readIfExists(file);
  if (envText == null) {
    if (!opts.quiet) console.error(`envguard: cannot read ${file}`);
    return 2;
  }
  let exampleText = null;
  let exampleSource = null;
  if (opts.example) {
    exampleText = readIfExists(opts.example);
    if (exampleText == null) { if (!opts.quiet) console.error(`envguard: cannot read example ${opts.example}`); return 2; }
    exampleSource = opts.example;
  } else {
    exampleText = readIfExists('.env.example');
    if (exampleText != null) exampleSource = '.env.example';
  }

  const result = lint(envText, { exampleText, allowEmpty: opts.allowEmpty });
  const p = result.problems;

  if (opts.json) {
    console.log(JSON.stringify({ file, example: exampleSource, ...result }, null, 2));
    return result.ok ? 0 : 1;
  }
  if (opts.quiet) return result.ok ? 0 : 1;

  const problemsFound = p.missing.length + p.extra.length + p.empty.length + p.duplicates.length;
  if (!problemsFound) {
    console.log(paint(C.green, `envguard: ${file} OK`) + (exampleSource ? paint(C.dim, ` (vs ${exampleSource})`) : '') + paint(C.dim, ` - ${result.keyCount} keys`));
    return 0;
  }

  console.log(paint(C.cyan, `envguard: ${file}`) + (exampleSource ? paint(C.dim, ` (vs ${exampleSource})`) : '') + ` - ${result.keyCount} keys\n`);
  process.stdout.write(
    section('Missing (in template, not in file):', p.missing) +
    section('Extra (in file, not in template):', p.extra) +
    section('Empty values:', p.empty) +
    section('Duplicate keys:', p.duplicates)
  );
  console.log(paint(C.red, `\n${problemsFound} problem(s) found.`));
  return 1;
}

function runCompare(opts) {
  const names = opts.compare.split(',').map((s) => s.trim()).filter(Boolean);
  if (names.length < 2) { if (!opts.quiet) console.error('envguard: --compare needs at least two files'); return 2; }

  const files = [];
  for (const n of names) {
    const text = readIfExists(n);
    if (text == null) { if (!opts.quiet) console.error(`envguard: cannot read ${n}`); return 2; }
    files.push({ name: n, text });
  }
  const result = compareEnvs(files);

  if (opts.json) {
    console.log(JSON.stringify(result, null, 2));
    return result.inconsistent.length ? 1 : 0;
  }
  if (opts.quiet) return result.inconsistent.length ? 1 : 0;

  if (!result.inconsistent.length) {
    console.log(paint(C.green, `envguard: all ${files.length} files share the same keys`));
    return 0;
  }
  console.log(paint(C.cyan, `envguard: comparing ${names.join(', ')}\n`));
  for (const row of result.inconsistent) {
    console.log(paint(C.yellow, row.key) + paint(C.dim, `  present in [${row.presentIn.join(', ')}]  missing in [${row.missingIn.join(', ')}]`));
  }
  console.log(paint(C.red, `\n${result.inconsistent.length} key(s) not shared by all files.`));
  return 1;
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) { process.stdout.write(HELP); return 0; }
  if (opts.version) {
    const pkg = require(path.join(__dirname, '..', 'package.json'));
    console.log(pkg.version);
    return 0;
  }
  return opts.compare ? runCompare(opts) : runLint(opts);
}

process.exitCode = main();