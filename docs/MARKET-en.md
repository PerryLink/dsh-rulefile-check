# Rule File Self-Check (dsh-rulefile-check)

Offline, read-only DeepSeek Harness self-check plugin for PerryLink checker authors and ruleset maintainers. Applies 10 bundled lint rules (`RF-001`–`RF-010`) to JSON / YAML ruleset files.

## When to Use

- Pre-commit structural review of custom or bundled ruleset files
- Checking `ruleId` uniqueness, basis field completeness, minimum `excerpt` length, `source` HTTP/HTTPS URL syntax, and header metadata
- Verifying severity-basis declarations on `derived-from-principle` and `institutional-configuration` rules

## Core Capabilities

- **Citation Discipline (`RF-001`–`RF-004`)**: Checks unique `ruleId`, basis field presence, 8+ char `excerpt`, and valid HTTP/HTTPS URL syntax for `source`.
- **Contract & Header Checks (`RF-005`–`RF-010`)**: Checks severity-basis fields, engine `check.kind` allowlists (`RF-006`, skipped by default until configured), and `plugin` / `version` headers.
- **Offline & Read-Only**: Declares `network: false`, `writes: []`, and `external: []`; never fetches remote URLs or edits target files.

## Try This First

> Run the bundled sample check and tell me how many issues were found and their severity levels.

Bundled sample: `samples/quickstart/input/RF-001-unsafe.json` (expected: `1 issue(s) — error 0, warn 1, info 0`, `skipped: 4`).

## Scope Notice

All 10 rules are form-only checks capped at `warn`. Verbatim citation matching belongs to `check:citations`, and hard severity-ceiling enforcement runs at load time in `shared/ruleset.ts`.
