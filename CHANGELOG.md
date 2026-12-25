# Changelog

All notable changes to this project are documented here.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-12-25

### Added
- `lint` core: detects missing, extra, empty and duplicate keys against a template.
- `compareEnvs` core: reports keys not shared by all compared env files.
- CLI with `--example`, `--compare`, `--allow-empty`, `--json`, `--quiet`.
- CI-friendly exit codes (0 clean, 1 problems, 2 usage/file error).
- Full test suite using the built-in `node:test` runner.