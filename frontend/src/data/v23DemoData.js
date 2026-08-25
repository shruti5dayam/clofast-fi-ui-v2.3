export const INITIAL_RUN_SCOPE = {
  runId: 'AUGUST-REVIEW-001',
  selectedAgent: 'financial-intelligence',
  selectedTemplate: null,
  entity: 'Store 14',
  store: 'Store 14',
  reportingPeriod: 'August 1–31, 2026',
  reportingPeriodLabel: 'August 2026',
  comparisonPeriod: 'Previous month',
  comparisonPeriodLabel: 'July 2026',
  sourceVersions: [
    { id: 'bank', label: 'Chase Operating Account', version: 'Data through Aug 31' },
    { id: 'quickbooks', label: 'QuickBooks Synthetic Connector', version: 'Synthetic Aug 2026' },
    { id: 'reconciliation', label: 'August Reconciliation', version: 'Approved v3' },
    { id: 'mapping', label: 'CloFast Mapping Rules', version: 'v6 · Approved' },
  ],
  workflowStatus: 'Draft',
  outputVersion: 1,
  approvalStatus: 'Draft',
};

export const JUNE_STORE14_RUN_SCOPE = {
  ...INITIAL_RUN_SCOPE,
  runId: 'JUNE-STORE14-001',
  entity: 'Store 14',
  store: 'Store 14',
  reportingPeriod: 'June 1–30, 2026',
  reportingPeriodLabel: 'June 2026',
  comparisonPeriodLabel: 'May 2026',
  sourceVersions: [
    { id: 'bank', label: 'Chase Operating Account', version: 'Data through Jun 30 · Updated 10:08 AM' },
    { id: 'quickbooks', label: 'QuickBooks Synthetic Connector', version: 'Synthetic data · Data through Jun 30' },
    { id: 'reconciliation', label: 'June Approved Run', version: 'Approved v3 · Jun 30' },
    { id: 'mapping', label: 'CloFast Mapping Rules', version: 'v6 · Approved' },
  ],
  workflowStatus: 'Ready',
};

export const V23_CONNECTED_DATA = [
  { id: 'bank', label: 'Bank', detail: 'Chase Operating Account', status: 'Connected', tone: 'connected', classification: 'Live', dataThrough: 'Jun 30', lastRefresh: '10:08 AM', version: 'Bank feed snapshot 18', approval: 'Available' },
  { id: 'quickbooks', label: 'QuickBooks', detail: 'Synthetic Connector', status: 'Mock Connected', tone: 'mocked', classification: 'Mock', dataThrough: 'Jun 30', lastRefresh: 'Synthetic data', version: 'Demo dataset 4', approval: 'Not production evidence' },
  { id: 'reconciliation', label: 'Reconciliation', detail: 'June Approved Run', status: 'Connected', tone: 'connected', classification: 'Live CloFast output', dataThrough: 'Jun 30', lastRefresh: '10:02 AM', version: 'Approved v3', approval: 'Approved' },
  { id: 'mapping', label: 'Mapping Rules', detail: 'CloFast Mapping Rules v6', status: 'Available', tone: 'available', classification: 'Available', dataThrough: 'Current configuration', lastRefresh: 'Jun 28', version: 'Version 6', approval: 'Approved' },
];

export const JUNE_STORE14_EXCEPTIONS = [
  { id: 'june-exc-1', date: '06/03/2026', vendor: 'CoolAir Systems', memo: 'HVAC service call · Store 14', amount: 2400, store: 'Store 14', currentMapping: 'Unmapped', issueType: 'Material unmatched transaction', aiSuggestionCode: '6200', confidence: 87, priority: 'High', financialImpact: 'High', ageDays: 27, status: 'Needs Review', finalMapping: null, modifiedBy: null, reviewer: null, reviewedAt: null, rejectReason: null, evidence: ['Source transaction BANK-JUN-0142 matches Store 14 and June 3.', 'Vendor mapped to Repairs & Maintenance in 12 previously approved transactions.', "Memo contains 'HVAC service call'.", '6200 — Repairs & Maintenance exists in Chart of Accounts v6.', 'Rule R-042 is the highest-priority applicable rule.'] },
  { id: 'june-exc-2', date: '06/05/2026', vendor: 'Metro Electric & Gas', memo: 'June utility billing · Store 14', amount: 4180, store: 'Store 14', currentMapping: 'Unmapped', issueType: 'Low confidence', aiSuggestionCode: '6100', confidence: 72, priority: 'High', financialImpact: 'High', ageDays: 25, status: 'Needs Review', finalMapping: null, modifiedBy: null, reviewer: null, reviewedAt: null, rejectReason: null, evidence: ['Source transaction BANK-JUN-0181 matches Store 14 and June 5.', 'Vendor mapped to Utilities in 21 previously approved transactions.', '6100 — Utilities exists in Chart of Accounts v6.'] },
  { id: 'june-exc-3', date: '06/08/2026', vendor: 'Bright Social Media Co.', memo: 'June ad spend · Store 14', amount: 860, store: 'Store 14', currentMapping: 'Unmapped', issueType: 'Multiple matching rules', aiSuggestionCode: '6300', confidence: 76, priority: 'Medium', financialImpact: 'Medium', ageDays: 22, status: 'Needs Review', finalMapping: null, modifiedBy: null, reviewer: null, reviewedAt: null, rejectReason: null, evidence: ['Source transaction BANK-JUN-0220 matches Store 14 and June 8.', 'Vendor mapped to Marketing in 6 previously approved transactions.', 'Two rules matched (R-011, R-027); highest priority selected.'] },
  { id: 'june-exc-4', date: '06/10/2026', vendor: 'Franchise Brand Fees', memo: 'Quarterly royalty and brand fee · Store 14', amount: 9240, store: 'Store 14', currentMapping: 'Unmapped', issueType: 'Material unmatched transaction', aiSuggestionCode: '6400', confidence: 91, priority: 'Critical', financialImpact: 'Critical', ageDays: 20, status: 'Needs Review', finalMapping: null, modifiedBy: null, reviewer: null, reviewedAt: null, rejectReason: null, evidence: ['Source transaction BANK-JUN-0258 matches Store 14 and June 10.', 'Vendor mapped to Royalties & Fees in 4 previously approved transactions.', '6400 — Royalties & Fees exists in Chart of Accounts v6.'] },
  { id: 'june-exc-5', date: '06/18/2026', vendor: 'Statewide Facilities Co.', memo: 'Plumbing repair · Store 14', amount: 1260, store: 'Store 14', currentMapping: 'Unmapped', issueType: 'Low confidence', aiSuggestionCode: '6200', confidence: 89, priority: 'Medium', financialImpact: 'Medium', ageDays: 12, status: 'Needs Review', finalMapping: null, modifiedBy: null, reviewer: null, reviewedAt: null, rejectReason: null, evidence: ['Source transaction BANK-JUN-0342 matches Store 14 and June 18.', 'Vendor mapped to Repairs & Maintenance in 8 previously approved transactions.', '6200 — Repairs & Maintenance exists in Chart of Accounts v6.', 'Evidence is compatible with June exception 1 for optional batch review.'] },
];

const CURRENT = { revenue: 1184200, cogs: 337500, grossProfit: 846700, grossMarginPct: 71.5, opexTotal: 718300, netProfit: 124300, netMarginPct: 10.5 };
const COMPARISONS = {
  'Previous month': { label: 'May 2026', revenue: 1121000, cogs: 305800, grossProfit: 815200, grossMarginPct: 72.7, opexTotal: 696400, netProfit: 115900, netMarginPct: 10.3 },
  'Same month last year': { label: 'June 2025', revenue: 1089000, cogs: 309100, grossProfit: 779900, grossMarginPct: 71.6, opexTotal: 678200, netProfit: 98200, netMarginPct: 9.0 },
  Budget: { label: 'June 2026 budget', revenue: 1200000, cogs: 324000, grossProfit: 876000, grossMarginPct: 73.0, opexTotal: 702000, netProfit: 156000, netMarginPct: 13.0 },
  'Custom comparison': { label: 'Custom: April 2026', revenue: 1108000, cogs: 310200, grossProfit: 797800, grossMarginPct: 72.0, opexTotal: 687500, netProfit: 106100, netMarginPct: 9.6 },
};

export const JUNE_PNL = {
  period: 'June 2026',
  ...CURRENT,
  opex: [['Payroll', 408600], ['Rent', 104000], ['Utilities', 34200], ['Royalties & Fees', 64200], ['Marketing', 38200], ['Repairs & Maintenance', 18420], ['Other Operating Expense', 50680]],
};

const METRICS = [
  { key: 'revenue', label: 'Revenue', kind: 'income', format: 'currency' },
  { key: 'cogs', label: 'COGS', kind: 'expense', format: 'currency' },
  { key: 'grossProfit', label: 'Gross Profit', kind: 'income', format: 'currency' },
  { key: 'grossMarginPct', label: 'Gross Margin', kind: 'income', format: 'percent' },
  { key: 'opexTotal', label: 'Operating Expenses', kind: 'expense', format: 'currency' },
  { key: 'netProfit', label: 'Net Profit', kind: 'income', format: 'currency' },
  { key: 'netMarginPct', label: 'Net Margin', kind: 'income', format: 'percent' },
];

export function buildPnlComparison(comparison = 'Previous month', currentPeriod = JUNE_PNL) {
  const prior = COMPARISONS[comparison] || COMPARISONS['Previous month'];
  return {
    label: prior.label,
    synthetic: true,
    rows: METRICS.map((metric) => {
      const current = currentPeriod?.[metric.key] ?? JUNE_PNL[metric.key];
      const comparisonValue = prior[metric.key];
      const variance = current - comparisonValue;
      const variancePct = comparisonValue === 0 ? null : (variance / Math.abs(comparisonValue)) * 100;
      const directionIsGood = metric.kind === 'expense' ? variance < 0 : variance > 0;
      const status = Math.abs(variancePct || 0) < 0.5 ? 'Neutral' : directionIsGood ? 'Favorable' : 'Unfavorable';
      return { ...metric, current, comparison: comparisonValue, variance, variancePct, status };
    }),
  };
}

export function createScopedRunScope(plan, currentScope = INITIAL_RUN_SCOPE) {
  const isJune = /June/i.test(plan?.period || '') && /Store 14/i.test(plan?.entity || '');
  const base = isJune ? JUNE_STORE14_RUN_SCOPE : currentScope;
  return {
    ...base,
    selectedTemplate: plan?.templateName || currentScope.selectedTemplate,
    workflowStatus: 'Ready',
    approvalStatus: 'Draft',
  };
}

export function scopeLineage(scope) {
  const versions = scope.sourceVersions.map((source) => source.version.split(' · ')[0]).join(' · ');
  return `Generated from Run ${scope.runId} · ${versions}`;
}
