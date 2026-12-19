import { describe, it, expect } from 'vitest';
import {
  evaluateRulefile,
  checkRuleFreshness,
  RULEFILE_CHECK_RULES,
} from '../src/v2-compliance-v2.js';

describe('dsh-rulefile-check v2 compliance module', () => {
  it('passes valid unique rule entries with ISO dates', () => {
    const res = evaluateRulefile(
      {
        schemaVersion: '2.0',
        rules: [
          { id: 'R-001', severity: 'error', expression: 'amount > 0', reviewedAt: '2026-11-01' },
          { id: 'R-002', severity: 'warning', expression: 'note.length > 0', reviewedAt: '2026-11-01' },
        ],
      },
      { now: new Date('2026-12-19T00:00:00Z') }
    );
    expect(res.passed).toBe(true);
    expect(res.findings).toHaveLength(0);
  });

  it('flags duplicate IDs, invalid severity, empty expression, and bad date', () => {
    const res = evaluateRulefile(
      {
        rules: [
          { id: 'R-001', severity: 'critical', expression: '', reviewedAt: 'not-a-date' },
          { id: 'R-001', severity: 'error', expression: 'ok == true' },
        ],
      },
      { now: new Date('2026-12-19T00:00:00Z') }
    );
    expect(res.passed).toBe(false);
    expect(res.findings.filter((f) => f.severity === 'error').length).toBeGreaterThanOrEqual(4);
  });

  it('flags stale low-volatility rules beyond 365 days', () => {
    const warnings = checkRuleFreshness(RULEFILE_CHECK_RULES, new Date('2028-01-10T00:00:00Z'));
    expect(warnings.length).toBeGreaterThan(0);
    expect(warnings[0]).toContain('365');
  });
});
