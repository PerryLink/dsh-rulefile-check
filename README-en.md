# dsh-rulefile-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode) · Node `^24.22.3 || >=26.13.1` · Offline read-only local plugin
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **4,879** (2026-10-07 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-rulefile-check); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Overview

`dsh-rulefile-check` is a DeepSeek Harness self-check plugin for PerryLink checker authors and ruleset maintainers. It reads a JSON or YAML ruleset file, applies 10 bundled lint rules (`RF-001` through `RF-010`), and verifies rule ID uniqueness, basis field presence, minimum excerpt length, source URL syntax, severity-basis classification, supported engine kinds, and ruleset header metadata.

![dsh-rulefile-check tool result card](docs/assets/dsh-rulefile-check-tool-card-2026-12-13.png)

> **Scope & Boundary Notice**: This plugin enforces the PerryLink plugin family's internal citation discipline, engine contract, and ruleset contract—not national standards or statutory laws. All 10 rules perform structural/syntax checks only and cap at `warn` (no `error` rules): they cannot verify whether an `excerpt` is truly verbatim or logically matches the rule, and `RF-004` does not make network requests to test `source` reachability. `RF-005` only checks that a severity-basis field is populated; hard enforcement of severity ceilings (`strongest permitted severity`) is performed at load time by `shared/ruleset.ts`.

## Quick Start

1. Install the plugin:

   ```sh
   dsh plugin --profile <name> add dsh-rulefile-check
   ```

2. Enable it in your profile (defaults to the bundled ruleset):

   ```yaml
   - insert:
       - id: dsh-rulefile-check
         name: dsh-rulefile-check
   ```

3. Verify installation and run the bundled sample:

   ```sh
   # macOS / Linux
   dsh --profile <name> --dump-config | grep 'dsh-rulefile-check'
   # Windows PowerShell
   dsh --profile <name> --dump-config | Select-String 'dsh-rulefile-check'
   pnpm install && pnpm run build
   node samples/quickstart/run.mjs --check
   ```

   Running the sample (`samples/quickstart/input/RF-001-unsafe.json`) outputs `rulefile_check: 1 issue(s) — error 0, warn 1, info 0` and `skipped: 4`.

   **First-run chat prompt:** *"Run `rulefile_check` on `samples/quickstart/input/RF-001-unsafe.json` to audit rule citation fields and severity-ceiling declarations."*

![dsh-rulefile-check quickstart output](docs/assets/quickstart.png)

To uninstall: `dsh plugin --profile <name> remove dsh-rulefile-check`.

## Core Capabilities

- **Citation discipline checks**: Verifies unique `ruleId` values within a ruleset (`RF-001`), presence of at least one basis field (`RF-002`), minimum `excerpt` length of 8 characters (`RF-003`), and `^https?://[^\s]+$` URL format for `source` (`RF-004`).
- **Contract & header checks**: Verifies classification fields on `derived-from-principle` / `institutional-configuration` rules (`RF-005`), checks `check.kind` against configured engine kinds (`RF-006`, empty by default and reported in `skipped`), and requires `plugin` and `version` in the ruleset header (`RF-007`).
- **Explicit skip reporting**: Unconfigured engine allowlists or disabled rules are listed in `skipped` with explicit reasons instead of passing silently.
- **Data-driven ruleset**: All 10 rules live in `rules/rulefile-check.yaml` and can evolve independently of TypeScript code.

## How It Works

![dsh-rulefile-check flow diagram](docs/assets/dsh-rulefile-check-flow-v5-light.svg)

`rulefile_check` parses the target JSON or YAML ruleset in memory, evaluates `RF-001` through `RF-010` from `rules/rulefile-check.yaml`, and returns a Markdown report plus structured `reportJson` without modifying the inspected ruleset file.

## Commands, Tools & UI

This plugin registers 1 read-only tool and adds no slash commands, CLI subcommands, or web routes:

| Tool | Parameters | Description |
|---|---|---|
| `rulefile_check` | `file` / `material` (one required), `rulesFile` (optional), `only` (optional) | Audits a ruleset file for citation discipline and contract conformance |

## Configuration

Works out of the box with 5 optional keys in `cordis.yml` (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`):

```yaml
- insert:
    - id: dsh-rulefile-check
      name: dsh-rulefile-check
      config:
        disabledRules: [RF-006]
        skipNotes: Checking citation discipline and header metadata only
```

See [docs/configuration.md](docs/configuration.md) for full configuration keys, input fields, and all 10 rules.

## Security Boundaries, Permissions & Known Limitations

- **Offline & read-only**: Declares `network: false`, `writes: []`, `external: []`; never fetches `source` URLs over the network or modifies inspected rulesets.
- **Form checks only**: Cannot determine whether an `excerpt` matches authoritative source text verbatim; pair with each repository's `check:citations` gate for verbatim verification.
- **Advisory severity**: All 10 rules cap at `warn`; load-time severity ceiling enforcement is handled by `shared/ruleset.ts`.

## Compatibility

| Item | Requirement |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode) |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Package manager | `pnpm@11.28.5` |
| Runtime | Cross-platform pure ESM, zero native bindings |

## Extensions & Advanced Usage

- **Enable engine `check.kind` allowlist**: Copy `rules/rulefile-check.yaml`, populate `RF-006` `values` with your engine's supported check kinds, and pass the path via `rulesFile`.
- **Pre-commit citation lint**: Run with `only: ["RF-001", "RF-002", "RF-003", "RF-004"]` to quickly catch missing citation metadata.

## FAQ

**Does `RF-004` make HTTP requests to verify `source` links?**
No. `RF-004` runs an offline regex check (`^https?://[^\s]+$`) to verify URL syntax without network access.

**Why doesn't `RF-005` emit an `error` when a rule exceeds its severity ceiling?**
`RF-005` only verifies that the classification field is present. Load-time enforcement (`strongest permitted severity`) is executed by `shared/ruleset.ts`.

**Why does the quickstart sample show `skipped: 4`?**
`RF-006` ships with an empty engine `check.kind` allowlist by default and explicitly reports itself in `skipped` until configured; the sample material carries no `copyrightTier` / `exceptionLogicType` / `lastVerifiedAt` or `reviewCycleDays` column, so `RF-008` through `RF-010` also report themselves as not applicable in `skipped`.

## Ecosystem & Interoperability

`dsh-rulefile-check` injects only `tools`, registers a single tool (`rulefile_check`), and adds no service keys, UI slots, or event listeners. See [docs/family.md](docs/family.md) for the full PerryLink plugin family catalog.

## Development & License

```sh
pnpm install
pnpm run check   # typecheck + test + check:citations + check:readmes + verify:self-contained + check:lockfile
pnpm run build
```

### Try this first after install

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Bundled sample: `samples/quickstart/input/RF-001-unsafe.json`)*


Licensed under [Apache License 2.0](LICENSE).

<!-- automd:footer -->
