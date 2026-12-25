# envguard

[![CI](https://github.com/b964r/envguard/actions/workflows/ci.yml/badge.svg)](https://github.com/b964r/envguard/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/envguard.svg)](https://www.npmjs.com/package/envguard)
[![license: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

> Catch `.env` mistakes before they break your deploy.

**envguard** is a tiny, zero-dependency CLI and library that lints your `.env` files against a template and compares multiple environments. It catches the boring mistakes that cause real outages:

- a key exists in `.env.example` but is **missing** from your real `.env`
- a key in your `.env` is **not in the template** (typo or leftover)
- a key has an **empty value** by accident
- a key is **defined twice**
- a key exists in `dev` but **not in production**

Works anywhere Node runs: your laptop, CI, Docker, pre-commit.

## Install

```bash
# global
npm i -g envguard

# or per project (recommended)
npm i -D envguard
```

Requires **Node 18+**.

## Quick start

```bash
# lint .env against .env.example (auto-detected) in the current folder
npx envguard

# point at explicit files
npx envguard .env --example .env.example

# compare environments
npx envguard --compare .env,.env.staging,.env.production

# machine-readable output for CI scripts
npx envguard .env --json

# allow a key to be intentionally empty
npx envguard .env --allow-empty SENTRY_DSN
```

### Exit codes

`envguard` is built for CI: it exits non-zero when something is wrong.

| Code | Meaning |
|------|---------|
| `0` | clean |
| `1` | problems found |
| `2` | usage or file error |

### Example output

```
envguard: .env (vs .env.example) - 12 keys

Missing (in template, not in file):
  - DATABASE_URL
  - REDIS_URL
Empty values:
  - STRIPE_SECRET

2 problem(s) found.
```

## Use in CI (GitHub Actions)

```yaml
- run: npm ci
- run: npx envguard .env.ci --example .env.example
```

Or guard a commit with a pre-commit hook (`husky`, `lefthook`, plain `.git/hooks/pre-commit`):

```bash
npx envguard --quiet || { echo "Fix your .env first"; exit 1; }
```

## Use as a library

```js
const { lint, compareEnvs } = require('envguard');

const result = lint(process.envText, {
  exampleText: fs.readFileSync('.env.example', 'utf8'),
  allowEmpty: ['SENTRY_DSN'],
});

if (!result.ok) {
  console.error(result.problems); // { missing, extra, empty, duplicates }
}

const diff = compareEnvs([
  { name: 'dev', text: devText },
  { name: 'prod', text: prodText },
]);
// diff.inconsistent -> [{ key, presentIn, missingIn }]
```

## What envguard does and does NOT do

- ✅ Structure/consistency linting of `.env` files.
- ✅ Cross-environment key comparison.
- ❌ It does **not** read secret values, upload anything, or phone home. Everything runs locally.
- ❌ It is not a secret scanner or a validator of value *formats* (that is on the roadmap — see issues).

## Options

| Flag | Description |
|------|-------------|
| `--example <file>` | Template to compare against (default `.env.example` if present) |
| `--compare <a,b,...>` | Compare files and report keys not shared by all |
| `--allow-empty <KEY>` | Don't flag `KEY` when empty (repeatable) |
| `--json` | JSON output |
| `--quiet` | No output, exit code only |
| `-h, --help` | Help |
| `-v, --version` | Version |

## Roadmap

- [ ] Value-format checks (`URL`, `EMAIL`, `PORT`, ...)
- [ ] `.env.vault` / Doppler / 1Password reference awareness
- [ ] Config file (`.envguard.json`) instead of flags
- [ ] SARIF output for GitHub code scanning

## Contributing

Issues and PRs are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md). Good first issues are labeled `good first issue`.

## License

[MIT](LICENSE) © 2026 ovo (b964r)