# dsh-rulefile-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式） · Node `^24.22.3 || >=26.13.1` · 純離線本地唯讀外掛

## 簡介

`dsh-rulefile-check` 是面向 PerryLink 核對類外掛作者與規則維護者的 DeepSeek Harness 規則庫自檢外掛。它讀取一份 JSON 或 YAML 規則庫檔案，套用 10 條內建自檢規則（`RF-001` 至 `RF-010`），核對規則編號唯一性、依據欄位完整性、條款摘錄長度、來源連結格式、定級聲明、引擎支援清單與庫頭中繼資料。

![dsh-rulefile-check 工具結果卡片](docs/assets/dsh-rulefile-check-tool-card-2026-12-13.png)

> **核對邊界聲明**：本外掛核對的是 PerryLink 外掛家族內部的引用紀律與規則庫契約，而非法律法規。全部 10 條規則僅做形式檢查且嚴重級封頂 `warn`；真正的嚴重級上限硬攔截由共用載入器 `shared/ruleset.ts` 在載入期執行。

## 快速上手

1. 安裝外掛：

```sh
dsh plugin --profile <name> add dsh-rulefile-check
```

2. 驗證安裝並執行內建範例：

```sh
pnpm install && pnpm run build
node samples/quickstart/run.mjs --check
```

內建範例（`samples/quickstart/input/RF-001-unsafe.json`）預期輸出 `1 issue(s) — error 0, warn 1, info 0` 與 `skipped: 4`。

![dsh-rulefile-check 快速範例執行結果](docs/assets/quickstart.png)

## 核心能力

- **引用紀律形式核對**：檢查 `ruleId` 唯一性（`RF-001`）、依據欄位至少填寫一項（`RF-002`）、`excerpt` 至少 8 個字元（`RF-003`）以及 `source` 符合無空白 HTTP/HTTPS URL 語法（`RF-004`）。
- **定級與契約核對**：檢查 `derived-from-principle` / `institutional-configuration` 規則的定級欄位（`RF-005`）、`check.kind` 白名單（`RF-006`，預設留空記為 `skipped`）以及庫頭 `plugin` 與 `version`（`RF-007`）。
- **顯式未執行報告**：未配置清單或停用規則會明確列於 `skipped`，不靜默通過。
- **規則與程式碼分離**：10 條規則全部位於 `rules/rulefile-check.yaml`。

## 工作原理

![dsh-rulefile-check 核對流程圖](docs/assets/dsh-rulefile-check-flow-v5-light.svg)

`rulefile_check` 在本地記憶體讀取 JSON 或 YAML 規則庫，載入 `rules/rulefile-check.yaml` 執行形式核對，輸出 Markdown 報告與結構化 `reportJson`，全程唯讀不改寫原檔案。

## 命令、工具與介面

僅向 DeepSeek Harness 註冊 1 個唯讀工具：

| 工具名 | 參數 | 說明 |
|---|---|---|
| `rulefile_check` | `file` / `material`（二選一）、`rulesFile`（可選）、`only`（可選） | 對規則庫檔案執行引用紀律與契約形式核對 |

## 配置

開箱即用，亦可在 `cordis.yml` 覆寫 5 個配置鍵（`rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`）：

```yaml
- insert:
    - id: dsh-rulefile-check
      name: dsh-rulefile-check
      config:
        disabledRules: [RF-006]
        skipNotes: 僅核對引用紀律與庫頭中繼資料
```

完整參數與 10 條規則明細見 [docs/configuration.md](docs/configuration.md)。

## 安全邊界、權限與已知限制

- **純離線唯讀**：`network: false`、`writes: []`、`external: []`，不聯網探測 `source` 連結，不修改被檢檔案。
- **僅做形式檢查**：無法判斷 `excerpt` 是否與官方原文逐字一致；逐字核驗請搭配 `check:citations`。
- **非強制攔截器**：全部規則封頂 `warn`，硬攔截由 `shared/ruleset.ts` 在載入期執行。

## 相容性

| 項目 | 要求 |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式） |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| 套件管理器 | `pnpm@11.28.5` |
| 執行環境 | 全平台純 ESM，無原生依賴 |

## 擴充與進階

- **啟用引擎白名單**：複製 `rules/rulefile-check.yaml`，填入 `RF-006` 的 `values` 並以 `rulesFile` 指定。
- **提交前快速自檢**：傳入 `only: ["RF-001", "RF-002", "RF-003", "RF-004"]` 專注檢查引用欄位。

## FAQ

**`RF-004` 會聯網檢查 `source` 連結是否可開啟嗎？**
不會。`RF-004` 僅離線檢查 HTTP/HTTPS URL 語法與無空白字元。

**為什麼內建範例顯示 `skipped: 4`？**
`RF-006` 出廠留空預設記為 `skipped`，範例不含 `RF-008` 至 `RF-010` 對應欄位亦記為 `skipped`。

## 生態與互操作

僅注入 `tools` 服務並註冊 `rulefile_check`，可與任意核對類外掛共存。完整清單見 [docs/family.md](docs/family.md)。

## 開發與授權

```sh
pnpm install
pnpm run check
pnpm run build
```

本專案以 [Apache License 2.0](LICENSE) 授權開源。
