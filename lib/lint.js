'use strict';

const { parseEnv } = require('./parse');

function firstValueByKey(entries) {
  const map = new Map();
  for (const e of entries) if (!map.has(e.key)) map.set(e.key, e.value);
  return map;
}

/**
 * Lint a single .env file, optionally against an example/template.
 *
 * @param {string} envText
 * @param {{exampleText?: string|null, allowEmpty?: string[]}} [options]
 */
function lint(envText, options = {}) {
  const { exampleText = null, allowEmpty = [] } = options;
  const env = parseEnv(envText);
  const envKeys = new Set(env.entries.map((e) => e.key));
  const values = firstValueByKey(env.entries);

  const problems = {
    missing: [],
    extra: [],
    empty: [],
    duplicates: [...new Set(env.duplicates)],
  };

  if (exampleText != null) {
    const exampleKeys = new Set(parseEnv(exampleText).entries.map((e) => e.key));
    problems.missing = [...exampleKeys].filter((k) => !envKeys.has(k));
    problems.extra = [...envKeys].filter((k) => !exampleKeys.has(k));
  }

  const allow = new Set(allowEmpty);
  problems.empty = [...envKeys].filter((k) => values.get(k) === '' && !allow.has(k));

  const ok =
    problems.missing.length === 0 &&
    problems.extra.length === 0 &&
    problems.empty.length === 0 &&
    problems.duplicates.length === 0;

  return { ok, problems, keyCount: envKeys.size };
}

/**
 * Compare several env files and report keys that are not present in all of them.
 *
 * @param {Array<{name:string,text:string}>} files
 */
function compareEnvs(files) {
  const parsed = files.map((f) => ({
    name: f.name,
    keys: new Set(parseEnv(f.text).entries.map((e) => e.key)),
  }));

  const allKeys = new Set();
  for (const f of parsed) for (const k of f.keys) allKeys.add(k);

  const inconsistent = [];
  for (const key of allKeys) {
    const missingIn = parsed.filter((f) => !f.keys.has(key)).map((f) => f.name);
    if (missingIn.length > 0) {
      inconsistent.push({
        key,
        presentIn: parsed.filter((f) => f.keys.has(key)).map((f) => f.name),
        missingIn,
      });
    }
  }

  return { files: parsed.map((f) => f.name), inconsistent };
}

module.exports = { lint, compareEnvs };