# dsh-rulefile-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · 纯离线本地只读插件
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**4,879**（2026-10-07 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-rulefile-check)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->


### 装完后第一句试试

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

## 简介

`dsh-rulefile-check` 是面向 PerryLink 核对类插件作者与规则维护者的 DeepSeek Harness 规则库自检插件。它读取一份 JSON 或 YAML 格式的规则库文件，套用随包的 10 条自检规则（`RF-001` 至 `RF-010`），核对规则编号唯一性、依据字段完整性、条款摘录最小长度、来源链接格式、定级声明、引擎支持清单与库头元数据，输出 Markdown 差异清单与结构化结果，便于在提交前发现规则库格式与引用纪律疏漏。

![dsh-rulefile-check 工具结果卡片](docs/assets/dsh-rulefile-check-tool-card-2026-12-13.png)

> **核对边界声明**：本插件核对的是 PerryLink 插件家族自定的条款引用纪律、引擎契约与规则库契约，而非国家标准或法律法规。所有 10 条规则仅做形式检查且严重级封顶 `warn`（无 `error`）：无法判断 `excerpt` 是否为真实逐字引文或是否与规则逻辑贴切，也不联网验证 `source` 链接可达性。`RF-005` 仅核对 `derived-from-principle` / `institutional-configuration` 规则是否填写定级字段，真正的严重级上限拦截由加载器 `shared/ruleset.ts` 在加载期抛出 `strongest permitted severity` 执行。

## 快速上手

1. 安装插件：

   ```sh
   dsh plugin --profile <name> add dsh-rulefile-check
   ```

2. 在 profile 中启用（使用默认随包规则库）：

   ```yaml
   - insert:
       - id: dsh-rulefile-check
         name: dsh-rulefile-check
   ```

3. 验证安装并运行自带样例：

   ```sh
   # macOS / Linux
   dsh --profile <name> --dump-config | grep 'dsh-rulefile-check'
   # Windows PowerShell
   dsh --profile <name> --dump-config | Select-String 'dsh-rulefile-check'
   pnpm install && pnpm run build
   node samples/quickstart/run.mjs --check
   ```

   自带样例（`samples/quickstart/input/RF-001-unsafe.json`）会返回 `rulefile_check: 1 issue(s) — error 0, warn 1, info 0` 与 `skipped: 4`。

   **首跑对话示例**：*「用 `rulefile_check` 核验 `samples/quickstart/input/RF-001-unsafe.json`，检查规则库的引文规范与严重级上限声明。」*

![dsh-rulefile-check 快速样例运行结果](docs/assets/quickstart.png)

卸载命令：`dsh plugin --profile <name> remove dsh-rulefile-check`。


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **引用纪律形式核对**：检查规则编号 `ruleId` 在单份库内唯一（`RF-001`）、两个依据字段至少填写一项（`RF-002`）、条款摘录 `excerpt` 长度不少于 8 个字符（`RF-003`），以及 `source` 符合 `^https?://[^\s]+$` 格式（`RF-004`）。
- **定级与契约核对**：核对 `derived-from-principle` / `institutional-configuration` 规则是否显式填写定级字段（`RF-005`）、`check.kind` 是否落在引擎支持清单 `values` 内（`RF-006`，出厂留空默认记入 `skipped`），以及库头是否声明 `plugin` 与 `version`（`RF-007`）。
- **显式未执行报告**：未配置引擎支持清单或规则被停用时，明确列于 `skipped` 并说明原因，不静默通过。
- **规则与代码分离**：全部 10 条规则位于 `rules/rulefile-check.yaml`，可随插件家族规范演进独立维护。

## 工作原理

![dsh-rulefile-check 核对流程图](docs/assets/dsh-rulefile-check-flow-v5-light.svg)

`rulefile_check` 在本地内存中读取待检规则库（JSON 或 YAML），加载 `rules/rulefile-check.yaml` 并逐条执行 7 项形式核对，输出带规则号、行号与修复建议的 Markdown 报告及结构化 `reportJson`，全程只读不改写原规则文件。

## 命令、工具与界面

本插件仅向 DeepSeek Harness 注册 1 个只读工具，不新增斜杠命令、CLI 子命令或 Web 路由：

| 工具名 | 参数 | 说明 |
|---|---|---|
| `rulefile_check` | `file` / `material`（二选一）、`rulesFile`（可选）、`only`（可选） | 对规则库文件执行引用纪律与契约形式核对 |

## 配置

默认即可使用，可在 `cordis.yml` 中按需覆盖 5 个配置键（`rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`）：

```yaml
- insert:
    - id: dsh-rulefile-check
      name: dsh-rulefile-check
      config:
        disabledRules: [RF-006]
        skipNotes: 当前仅核对引用纪律与库头元数据
```

完整的配置参数、输入字段说明与 10 条规则明细见 [docs/configuration.md](docs/configuration.md)。

## 安全边界、权限与已知限制

- **纯离线只读**：`network: false`、`writes: []`、`external: []`，不联网探测 `source` URL，不修改被检规则文件。
- **仅做形式检查**：无法判定 `excerpt` 是否与官方原文逐字一致，也不能判断规则逻辑是否合理；逐字引文校验需配合各仓库的 `check:citations` 门禁。
- **非强制拦截器**：全部 10 条规则封顶 `warn`；严重级超限的硬拦截由共享加载器 `shared/ruleset.ts` 在加载期完成。

## 兼容性

| 项目 | 要求 |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| 包管理器 | `pnpm@11.7.0` |
| 运行环境 | 全平台纯 ESM，无原生依赖 |

## 扩展与进阶

- **启用引擎类型白名单检查**：复制 `rules/rulefile-check.yaml`，在 `RF-006` 的 `values` 中填入当前目标引擎支持的 `check.kind` 列表，再通过 `rulesFile` 指定该规则文件。
- **CI 前本地快速自检**：在调用工具时传入 `only: ["RF-001", "RF-002", "RF-003", "RF-004"]` 专注排查引用字段缺漏。

## FAQ

**`RF-004` 会联网检查 `source` 链接是否能打开吗？**
不会。`RF-004` 仅做离线正则匹配（`^https?://[^\s]+$`），确保链接格式有效且不含空白字符。

**为什么 `RF-005` 不会直接报 `error` 拦截严重级超限？**
`RF-005` 只核对规则中是否填写了定级字段；真正的严重级上限强制拦截由共享加载器 `shared/ruleset.ts` 在加载期抛出 `strongest permitted severity` 执行。

**为什么自带样例会显示 `skipped: 4`？**
因为 `RF-006` 的引擎 `check.kind` 清单出厂默认留空，未配置时该条规则会自动记入 `skipped`；样例材料没有 `copyrightTier` / `exceptionLogicType` / `lastVerifiedAt` 或 `reviewCycleDays` 列，因此 `RF-008` 至 `RF-010` 也按「不适用」记入 `skipped`。

## 生态与互操作

`dsh-rulefile-check` 仅注入 `tools` 服务并注册单一工具 `rulefile_check`，不占用服务键、客户端 slot 或事件监听，可与任意核对类插件共存。完整的 PerryLink 插件家族清单见 [docs/family.md](docs/family.md)。

## 开发与许可证

```sh
pnpm install
pnpm run check   # typecheck + test + check:citations + check:readmes + verify:self-contained + check:lockfile
pnpm run build
```

本项目基于 [Apache License 2.0](LICENSE) 开源。

<!-- automd:footer -->
<!-- /automd:footer -->
