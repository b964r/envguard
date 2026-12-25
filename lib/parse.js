'use strict';

/**
 * Parse a .env document into structured entries.
 *
 * Supports:
 *   - KEY=VALUE
 *   - export KEY=VALUE
 *   - comments (# ...) and blank lines
 *   - single / double quoted values
 *   - inline comments on unquoted values (VALUE # comment)
 *
 * @param {string} text
 * @returns {{entries: Array<{key:string,value:string,line:number,quoted:boolean}>, duplicates: string[]}}
 */
function parseEnv(text) {
  const entries = [];
  const duplicates = [];
  const seen = new Map();
  const lines = String(text).split(/\r?\n/);

  lines.forEach((raw, index) => {
    const line = raw.trim();
    if (!line || line.startsWith('#')) return;

    let body = line;
    if (body.startsWith('export ')) body = body.slice(7).trim();

    const eq = body.indexOf('=');
    if (eq === -1) return;

    const key = body.slice(0, eq).trim();
    if (!key) return;

    let value = body.slice(eq + 1).trim();
    let quoted = false;

    const isDouble = value.length >= 2 && value[0] === '"' && value.endsWith('"');
    const isSingle = value.length >= 2 && value[0] === "'" && value.endsWith("'");
    if (isDouble || isSingle) {
      value = value.slice(1, -1);
      quoted = true;
    } else {
      const hash = value.indexOf(' #');
      if (hash !== -1) value = value.slice(0, hash).trim();
    }

    const count = (seen.get(key) || 0) + 1;
    seen.set(key, count);
    if (count === 2) duplicates.push(key);

    entries.push({ key, value, line: index + 1, quoted });
  });

  return { entries, duplicates };
}

module.exports = { parseEnv };