# 规则库自检（dsh-rulefile-check）

面向 PerryLink 核对类插件作者与规则维护者的 DeepSeek Harness 离线规则库自检插件，使用 10 条内置规则（`RF-001`–`RF-010`）核查 JSON / YAML 规则文件的引用纪律与契约字段。

## 适用场景

- 提交规则库 PR 或发布新版本前的本地形式自查
- 核对规则编号唯一性、依据字段完整性、条款摘录长度、来源链接格式与库头元数据
- 排查 `derived-from-principle` / `institutional-configuration` 规则是否显式声明定级字段

## 核心能力

- **引用纪律检查（`RF-001`–`RF-004`）**：核查 `ruleId` 唯一性、依据字段齐备、`excerpt` 最少 8 字符及 `source` 的 HTTP/HTTPS URL 格式。
- **契约与库头检查（`RF-005`–`RF-010`）**：核对定级字段、引擎 `check.kind` 白名单（`RF-006`，出厂留空记入 `skipped`）及库头 `plugin` / `version` 声明。
- **纯离线只读**：`network: false`、`writes: []`、`external: []`，不联网验证链接，不改写被检规则文件。

## 装完后第一句试试

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

自带样例位于 `samples/quickstart/input/RF-001-unsafe.json`，预期返回 `1 issue(s) — error 0, warn 1, info 0` 与 `skipped: 4`。

## 边界说明

全部 10 条规则仅作形式检查且严重级封顶 `warn`；逐字引文核验请配合 `check:citations`，严重级上限硬拦截由共享加载器 `shared/ruleset.ts` 在加载期执行。
