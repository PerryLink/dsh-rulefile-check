import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { loadRuleset } from '../src/shared/ruleset.ts'
import { parseYaml } from '../src/shared/yaml.ts'
import { parseMaterial, runCheck } from '../src/model.ts'

const root = new URL('../', import.meta.url)
const packText = readFileSync(new URL('rules/rulefile-check.yaml', root), 'utf8')
const ruleset = loadRuleset(packText)

describe('self-check of the shipped rule pack', () => {
  it('passes RF-004 and RF-007 when flattened with the pack metadata', () => {
    const parsed = parseYaml(packText) as { plugin: string; version: string; rules: Record<string, unknown>[] }
    const rows = parsed.rules.map((rule) => {
      const basis = (rule.basis ?? {}) as Record<string, unknown>
      const params = (rule.params ?? {}) as Record<string, unknown>
      const check = (params.check ?? {}) as Record<string, unknown>
      return {
        规则编号: rule.id,
        规则标题: rule.title,
        定级: rule.severity,
        依据类型: basis.kind,
        依据文件: basis.document,
        条款号: basis.clause,
        摘录: basis.excerpt,
        来源: basis.source,
        检查类型: check.kind,
      }
    })
    const material = { plugin: parsed.plugin, version: parsed.version, rows }
    const report = runCheck(parseMaterial(JSON.stringify(material), 'inline'), ruleset, {
      plugin: 'dsh-rulefile-check',
      checkedAt: '2026-12-14T00:00:00.000Z',
      disabledRules: [],
      onlyRules: [],
    })
    expect(report.issues.filter((issue) => issue.ruleId === 'RF-004')).toHaveLength(0)
    expect(report.issues.filter((issue) => issue.ruleId === 'RF-007')).toHaveLength(0)
  })

  it('accepts the native rule pack YAML directly', () => {
    const report = runCheck(parseMaterial(packText, 'rulefile-check.yaml'), ruleset, {
      plugin: 'dsh-rulefile-check',
      checkedAt: '2026-12-14T00:00:00.000Z',
      disabledRules: [],
      onlyRules: [],
    })
    expect(report.issues.filter((issue) => issue.ruleId === 'RF-004')).toHaveLength(0)
    expect(report.issues.filter((issue) => issue.ruleId === 'RF-007')).toHaveLength(0)
    expect(report.issues.filter((issue) => issue.ruleId === 'RF-002')).toHaveLength(0)
    expect(report.issues.filter((issue) => issue.ruleId === 'RF-003')).toHaveLength(0)
  })
})
