# dsh-rulefile-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応） · Node `^24.22.3 || >=26.13.1` · オフライン読み取り専用プラグイン

## 概要

`dsh-rulefile-check` は PerryLink 検証プラグイン作者およびルール保守担当者向けの DeepSeek Harness ルールファイル自己点検プラグインです。JSON / YAML 形式のルールファイルを読み込み、10 個の内蔵ルール（`RF-001`–`RF-010`）で `ruleId` 一意性、根拠フィールド、引用抜粋長、出典 URL 構文、重要度宣言、エンジン種別許可リスト、ヘッダーメタデータを検証します。

![dsh-rulefile-check ツール結果カード](docs/assets/dsh-rulefile-check-tool-card-2026-12-13.png)

> **範囲の注意**：全 10 ルールは形式チェックのみを行い重要度は `warn` 上限です。厳密な逐語引用チェックは `check:citations`、重要度上限の強制拒否は `shared/ruleset.ts` がロード時に実行します。

## クイックスタート

1. プラグインをインストールします：

```sh
dsh plugin --profile <name> add dsh-rulefile-check
```

2. 同梱サンプルを実行して検証します：

```sh
pnpm install && pnpm run build
node samples/quickstart/run.mjs --check
```

サンプル（`samples/quickstart/input/RF-001-unsafe.json`）の出力は `1 issue(s) — error 0, warn 1, info 0` および `skipped: 4` です。

![dsh-rulefile-check クイックスタート出力](docs/assets/quickstart.png)

## 主な機能

- **引用規律チェック**：`ruleId` の一意性（`RF-001`）、根拠フィールドの存在（`RF-002`）、`excerpt` 最小 8 文字（`RF-003`）、`source` の空白なし HTTP/HTTPS URL 構文（`RF-004`）を検査します。
- **契約・ヘッダーチェック**：`derived-from-principle` / `institutional-configuration` の分類フィールド（`RF-005`）、`check.kind` 許可リスト（`RF-006`、既定で `skipped`）、ヘッダー `plugin`・`version`（`RF-007`）を確認します。
- **明示的なスキップ報告**：未設定ルールや非適用ルールを `skipped` に明記します。
- **データ駆動ルール**：全 10 ルールは `rules/rulefile-check.yaml` に分離されています。

## 仕組み

![dsh-rulefile-check フロー図](docs/assets/dsh-rulefile-check-flow-v5-light.svg)

`rulefile_check` は対象の JSON / YAML ルールをメモリ上で解析し、`rules/rulefile-check.yaml` を評価して Markdown レポートと構造化 `reportJson` を読み取り専用で返します。

## コマンド・ツール・UI

読み取り専用ツール 1 つを登録します：

| ツール名 | パラメータ | 説明 |
|---|---|---|
| `rulefile_check` | `file` / `material`（いずれか必須）、`rulesFile`（任意）、`only`（任意） | ルールファイルの引用規律と契約準拠を監査 |

## 設定

そのまま利用でき、`cordis.yml` で 5 つの設定キー（`rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`）を上書き可能です：

```yaml
- insert:
    - id: dsh-rulefile-check
      name: dsh-rulefile-check
      config:
        disabledRules: [RF-006]
        skipNotes: 引用規律とヘッダーのみ点検
```

詳細は [docs/configuration.md](docs/configuration.md) を参照してください。

## セキュリティ境界・権限・既知の制限

- **完全オフライン・読み取り専用**：`network: false`、`writes: []`、`external: []`。URL への通信やファイル変更は行いません。
- **形式検査のみ**：逐語一致の検証は各リポジトリの `check:citations` を併用してください。
- **警告上限**：全ルール `warn` 上限で、強制ブロックは `shared/ruleset.ts` が担当します。

## 互換性

| 項目 | 要件 |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応） |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| パッケージマネージャ | `pnpm@11.28.5` |
| ランタイム | クロスプラットフォーム純粋 ESM |

## 拡張と応用

- **エンジン許可リストの有効化**：`rules/rulefile-check.yaml` を複製し、`RF-006` の `values` を設定して `rulesFile` に渡します。
- **コミット前の引用検査**：`only: ["RF-001", "RF-002", "RF-003", "RF-004"]` で素早く確認できます。

## FAQ

**`RF-004` はネットワーク経由でリンクの疎通確認を行いますか？**
いいえ。オフラインで HTTP/HTTPS URL の構文のみを検証します。

**サンプルで `skipped: 4` と表示される理由は？**
`RF-006` は既定で空リストのため `skipped` になり、`RF-008`–`RF-010` もサンプルに該当列がないため `skipped` となります。

## エコシステムと相互運用

`tools` のみを注入して `rulefile_check` を登録し、他の検証プラグインと安全に共存します。一覧は [docs/family.md](docs/family.md) を参照してください。

## 開発とライセンス

```sh
pnpm install
pnpm run check
pnpm run build
```

ライセンスは [Apache License 2.0](LICENSE) です。
