# dsh-rulefile-check 配置与规则参考

本文档汇总 `dsh-rulefile-check` 的插件配置项、工具输入参数与完整规则清单（默认规则文件：`rules/rulefile-check.yaml`）。

## 插件配置项

在 DeepSeek Harness 配置文件的 `dsh-rulefile-check` 插件节点下支持以下选项：

| 配置项 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `rulesFile` | `string` | `rules/rulefile-check.yaml` | 规则库文件路径（相对插件包根目录或绝对路径） |
| `disabledRules` | `string[]` | `[]` | 停用的规则编号列表；被停用规则将记录于 `skipped` |
| `onlyRules` | `string[]` | `[]` | 仅运行指定规则编号；留空时运行全部规则 |
| `skipNotes` | `string` | `""` | 附加到每条 `skipped` 说明后的机构内部备注 |
| `timeoutMs` | `number` | `120000` | 单次核对协作式超时预算（毫秒） |

## 工具输入参数（`rulefile_check`）

| 参数 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `file` | `string` | 与 `material` 二选一 | 本地规则库文件绝对路径（JSON / YAML） |
| `material` | `string` | 与 `file` 二选一 | 内联规则库文本（JSON / YAML） |
| `rulesFile` | `string` | 否 | 单次调用覆盖自检规则库路径 |
| `only` | `string[]` | 否 | 单次调用仅执行指定规则编号 |

## 内置规则清单

> 本插件核对的是 PerryLink DSH 插件家族自定的条款引用纪律、引擎契约与规则库契约，而非国家标准或法律法规；全部 10 条规则均属形式核查，默认级别封顶为 `warn`。`RF-005` 仅核查定级字段是否存在，定级是否超过效力上限由加载器（`shared/ruleset.ts`）强制拦截。

| 规则编号 | 默认级别 | 依据类型 | 检查内容 | 关键参数与默认行为 |
|---|---|---|---|---|
| `RF-001` | `warn` | 家族引用纪律 | 规则编号（`ruleId`）在单份规则库内唯一（比较时忽略空白） | 仅校验单份库内唯一性 |
| `RF-002` | `warn` | 家族引用纪律 | 依据文件与条款号两个依据字段至少填写一项 | 仅检查字段非空 |
| `RF-003` | `warn` | 家族引用纪律 | 条款摘录（`excerpt`）具备实质长度 | `minLength: 8`（字符下限，与加载器一致） |
| `RF-004` | `warn` | 家族引用纪律 | 来源字段（`source`）符合 `http(s)://` 链接格式 | `pattern: "^https?://[^\\s]+$"`（不发起网络校验） |
| `RF-005` | `warn` | 家族引用纪律 | 依据类型为 `derived-from-principle` 或 `institutional-configuration` 的规则须填写定级 | 效力上限拦截由加载器执行 |
| `RF-006` | `warn` | 引擎契约 | 检查类型（`check.kind`）落在引擎支持的类型清单内 | `values: []`（出厂留空，默认 `skipped`） |
| `RF-007` | `warn` | 规则库契约 | 库头声明适用插件（`plugin`）与版本号（`version`） | 仅核对字段存在 |
| `RF-008` | `warn` | 规则库契约 | 版权分层（`copyrightTier`）限于 `public_domain` / `metadata_only` | `enum`；缺列时记入 `skipped` |
| `RF-009` | `warn` | 引擎契约 | 例外条件类型（`exceptionLogicType`）为结构化对象（`object` / `null` / `none`） | `enum`；缺列时记入 `skipped` |
| `RF-010` | `warn` | 诚实降级 | 每条规则的 `lastVerifiedAt` 与 `reviewCycleDays` 至少填写一项 | `presenceAny`；缺列时记入 `skipped` |

## 自定义规则示例

```yaml
# custom-rulefile-rules.yaml
rules:
  - id: RF-006
    severity: warn
    params:
      values:
        - presence
        - unique
        - date-order
        - enum
```
