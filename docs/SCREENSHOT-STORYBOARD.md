# Screenshot Storyboard — dsh-rulefile-check

## Shot 1: Tool Result Card (`docs/assets/dsh-rulefile-check-tool-card-2026-12-13.png`)
- **Goal**: Show `rulefile_check` inspecting `samples/quickstart/input/RF-001-unsafe.json` inside DeepSeek Harness.
- **Key elements visible**: `1 issue(s) — error 0, warn 1, info 0`, `skipped: 4` (`RF-006`, `RF-008`–`RF-010`), and rule citation summary.

## Shot 2: Quickstart CLI Verification (`docs/assets/quickstart.png`)
- **Goal**: Show local verification via `node samples/quickstart/run.mjs --check`.
- **Key elements visible**: Golden fixture match against `samples/quickstart/expected/result.json`.

## Shot 3: Offline Workflow Diagram (`docs/assets/dsh-rulefile-check-flow-v5-light.svg`)
- **Goal**: Illustrate local JSON/YAML ruleset input -> 10-rule self-check engine -> Markdown + structured `reportJson` output.
