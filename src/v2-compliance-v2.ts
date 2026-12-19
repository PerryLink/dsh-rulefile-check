export type FindingSource = 'deterministic_rule' | 'semantic_llm';
export type RuleSeverity = 'error' | 'warning' | 'info';
export type VolatilityLevel = 'high' | 'medium' | 'low';

export interface ComplianceRuleMeta {
  ruleId: string;
  title: string;
  severity: RuleSeverity;
  volatility: VolatilityLevel;
  effectiveDate: string;
  reviewedAt: string;
}

export interface ComplianceFinding {
  ruleId: string;
  title: string;
  severity: RuleSeverity;
  source: FindingSource;
  message: string;
  field?: string;
}

export interface RuleEntryInput {
  id: string;
  severity: string;
  expression: string;
  reviewedAt?: string;
}

export interface RulefileCheckPayload {
  schemaVersion?: string;
  rules?: readonly RuleEntryInput[];
}

export interface ComplianceEvaluationResult {
  plugin: 'dsh-rulefile-check';
  schemaVersion: 'compliance-result/v2';
  evaluatedAt: string;
  offlineOnly: boolean;
  passed: boolean;
  freshnessWarnings: string[];
  findings: ComplianceFinding[];
  disclaimer: string;
}

const VOLATILITY_DAYS: Record<VolatilityLevel, number> = {
  high: 90,
  medium: 180,
  low: 365,
};

export const RULEFILE_CHECK_RULES: readonly ComplianceRuleMeta[] = [
  {
    ruleId: 'RFC-001',
    title: '规则文件 ID 唯一性与严重级别枚举校验',
    severity: 'error',
    volatility: 'low',
    effectiveDate: '2026-01-01',
    reviewedAt: '2026-11-01',
  },
  {
    ruleId: 'RFC-002',
    title: '规则条件表达式非空与复核日期合法性校验',
    severity: 'error',
    volatility: 'low',
    effectiveDate: '2026-01-01',
    reviewedAt: '2026-11-01',
  },
] as const;

export function checkRuleFreshness(
  rules: readonly ComplianceRuleMeta[],
  referenceDate: Date = new Date()
): string[] {
  const warnings: string[] = [];
  const refMs = referenceDate.getTime();
  for (const rule of rules) {
    const reviewedMs = Date.parse(rule.reviewedAt);
    if (Number.isNaN(reviewedMs)) {
      warnings.push(`${rule.ruleId}: 无法解析复核日期 ${rule.reviewedAt}`);
      continue;
    }
    const ageDays = Math.floor((refMs - reviewedMs) / 86_400_000);
    const maxDays = VOLATILITY_DAYS[rule.volatility];
    if (ageDays > maxDays) {
      warnings.push(`${rule.ruleId}: 规则已超过 ${maxDays} 天复核周期（已过 ${ageDays} 天）`);
    }
  }
  return warnings;
}

export function evaluateRulefile(
  payload: RulefileCheckPayload,
  options?: { now?: Date; semanticFindings?: readonly Omit<ComplianceFinding, 'source'>[] }
): ComplianceEvaluationResult {
  const now = options?.now ?? new Date();
  const findings: ComplianceFinding[] = [];
  const validSeverities = new Set(['error', 'warning', 'info']);
  const seenIds = new Set<string>();
  const entries = payload.rules ?? [];

  if (entries.length === 0) {
    findings.push({
      ruleId: 'RFC-001',
      title: '规则文件 ID 唯一性与严重级别枚举校验',
      severity: 'error',
      source: 'deterministic_rule',
      field: 'rules',
      message: '规则文件不包含任何有效规则条目。',
    });
  }

  for (const entry of entries) {
    if (seenIds.has(entry.id)) {
      findings.push({
        ruleId: 'RFC-001',
        title: '规则文件 ID 唯一性与严重级别枚举校验',
        severity: 'error',
        source: 'deterministic_rule',
        field: `rules.${entry.id}`,
        message: `检测到重复规则 ID: ${entry.id}。`,
      });
    }
    seenIds.add(entry.id);

    if (!validSeverities.has(entry.severity)) {
      findings.push({
        ruleId: 'RFC-001',
        title: '规则文件 ID 唯一性与严重级别枚举校验',
        severity: 'error',
        source: 'deterministic_rule',
        field: `rules.${entry.id}.severity`,
        message: `规则 ${entry.id} 的严重级别 "${entry.severity}" 非法，须为 error/warning/info。`,
      });
    }

    if (!entry.expression || entry.expression.trim().length === 0) {
      findings.push({
        ruleId: 'RFC-002',
        title: '规则条件表达式非空与复核日期合法性校验',
        severity: 'error',
        source: 'deterministic_rule',
        field: `rules.${entry.id}.expression`,
        message: `规则 ${entry.id} 缺少判定表达式。`,
      });
    }

    if (entry.reviewedAt && Number.isNaN(Date.parse(entry.reviewedAt))) {
      findings.push({
        ruleId: 'RFC-002',
        title: '规则条件表达式非空与复核日期合法性校验',
        severity: 'error',
        source: 'deterministic_rule',
        field: `rules.${entry.id}.reviewedAt`,
        message: `规则 ${entry.id} 的复核日期 "${entry.reviewedAt}" 不是合法日期格式。`,
      });
    }
  }

  if (options?.semanticFindings) {
    for (const sf of options.semanticFindings) {
      findings.push({
        ruleId: sf.ruleId,
        title: sf.title,
        severity: sf.severity,
        source: 'semantic_llm',
        message: sf.message,
        ...(sf.field !== undefined ? { field: sf.field } : {}),
      });
    }
  }

  return {
    plugin: 'dsh-rulefile-check',
    schemaVersion: 'compliance-result/v2',
    evaluatedAt: now.toISOString(),
    offlineOnly: false,
    passed: !findings.some((f) => f.severity === 'error'),
    freshnessWarnings: checkRuleFreshness(RULEFILE_CHECK_RULES, now),
    findings,
    disclaimer: '本结果仅为规则配置文件语法与结构预检参考，业务语义正确性需结合回归测试验证。',
  };
}
