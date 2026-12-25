# Contributing to envguard

Thanks for wanting to help! This project aims to stay tiny, dependency-free and easy to audit.

## Setup

```bash
git clone https://github.com/b964r/envguard.git
cd envguard
npm test
```

There are no runtime dependencies. Tests use Node's built-in test runner (`node --test`).

## Guidelines

- Keep the runtime **dependency-free** unless there is a very strong reason.
- Add a test for every behavior change.
- Follow the existing code style (2-space indent, semicolons, `'use strict'`).
- Keep the CLI output stable and script-friendly; put structured data behind `--json`.
- Update `CHANGELOG.md` for user-visible changes.

## Commit messages

Use short, imperative subjects, e.g. `fix: handle inline comments in unquoted values`.

## Pull requests

- Keep PRs focused on one thing.
- Make sure `npm test` passes.
- Link the issue you are fixing when there is one.

## Reporting bugs

Open an issue with a minimal `.env` / `.env.example` that reproduces the problem and the exact command you ran.