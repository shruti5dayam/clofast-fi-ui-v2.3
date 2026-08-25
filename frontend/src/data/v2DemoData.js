import { OUTPUTS } from './mockData.js';

export const V2_PRIMARY_REQUEST =
  'Analyze June for Store 14. Use my bank data, accounting setup and latest reconciliation results. Show cash flow, P&L, major issues and explain what changed.';

export const V2_SUGGESTED_PROMPTS = [
  'Analyze June financial performance',
  'Why is cash lower this month?',
  'Compare Store 14 against last month',
  'Forecast cash for the next 30 days',
];

export function getContextualPrompts(state) {
  const reviewCount = state.exceptions?.filter((item) => item.status === 'Needs Review').length || 0;
  const period = state.analysisPlan?.period || state.reportingPeriod || 'the selected period';
  const entity = state.analysisPlan?.entity || 'Store 14';
  const prompts = [];

  if (state.activeAgent === 'reconciliation') {
    prompts.push(`Investigate unmatched settlements for ${entity}`, 'Explain the largest reconciliation variance');
  } else if (state.currentWorkspaceMode === 'pnl' || state.currentWorkspaceMode === 'result') {
    prompts.push(`Explain the margin change for ${entity} in ${period}`, 'Compare revenue and operating costs with the previous period');
  } else if (state.currentWorkspaceMode === 'exceptions') {
    prompts.push(reviewCount ? `Prioritize the ${reviewCount} remaining exceptions by financial impact` : 'Summarize the approved exception decisions', 'Explain the evidence behind the selected mapping');
  } else if (state.workflowStatus === 'needsReview') {
    prompts.push(`Summarize the ${reviewCount} items that still need Finance review`, 'Explain what changed and link each material finding to evidence');
  } else if (state.workflowStatus === 'running' || state.workflowStatus === 'paused') {
    prompts.push('Explain the current Agent Flow step', 'What will require human review before outputs are approved?');
  } else {
    prompts.push(`Analyze ${period} financial performance for ${entity}`, `Why is available cash lower for ${entity}?`);
  }

  if ((state.selectedSources?.length || 0) >= 3) prompts.push('Use the available bank, accounting and reconciliation evidence to explain what changed');
  else prompts.push('Which required sources are still missing for a reliable financial review?');

  if (state.selectedTemplate) prompts.push(`Adapt the ${state.selectedTemplate.name} for ${entity} and ${period}`);
  else prompts.push(`Forecast cash for ${entity} over the next 30 days`);

  return [...new Set(prompts)].slice(0, 4);
}

export const V2_CONNECTED_DATA = [
  { id: 'bank', label: 'Bank', detail: 'Chase Operating Account', status: 'Connected', tone: 'connected' },
  { id: 'quickbooks', label: 'QuickBooks', detail: 'Synthetic connector', status: 'Mock Connected', tone: 'mocked' },
  { id: 'reconciliation', label: 'Reconciliation', detail: 'June approved run', status: 'Connected', tone: 'connected' },
  { id: 'mapping', label: 'Mapping Rules', detail: 'CloFast Mapping Rules v6', status: 'Available', tone: 'available' },
];

export const V2_EXECUTION_STEPS = [
  { id: 'v2-flow-1', label: 'Connecting to sources', instructions: 'Resolve approved and simulated sources for this run.', type: 'Connector', agent: 'Financial Intelligence', source: 'Selected sources', required: true },
  { id: 'v2-flow-2', label: 'Retrieving requested financial period', instructions: 'Retrieve only transactions inside the confirmed entity and period.', type: 'Deterministic', agent: 'Finance Engine', source: 'Bank and accounting data', required: true },
  { id: 'v2-flow-3', label: 'Loading accounting configuration', instructions: 'Load the approved chart of accounts and reporting configuration.', type: 'Deterministic', agent: 'Finance Engine', source: 'Accounting setup', required: true },
  { id: 'v2-flow-4', label: 'Applying mapping rules', instructions: 'Apply approved mapping rules in deterministic precedence order.', type: 'Rules Engine', agent: 'Rules Engine', source: 'Mapping rules v6', required: true },
  { id: 'v2-flow-5', label: 'Validating against COA', instructions: 'Reject mappings that do not resolve to an active account.', type: 'Deterministic', agent: 'Finance Engine', source: 'Chart of accounts', required: true },
  { id: 'v2-flow-6', label: 'Checking reconciliation results', instructions: 'Use the latest approved reconciliation output as upstream evidence.', type: 'Connector', agent: 'Reconciliation Agent', source: 'June reconciliation run', required: true },
  { id: 'v2-flow-7', label: 'Detecting exceptions', instructions: 'Identify unmapped, low-confidence or inconsistent records for review.', type: 'AI Assisted', agent: 'Exception Investigation Agent', source: 'Normalized ledger', required: false },
  { id: 'v2-flow-8', label: 'Generating ledger', instructions: 'Generate the traceable classified transaction ledger.', type: 'Deterministic', agent: 'Finance Engine', source: 'Validated mappings', required: true },
  { id: 'v2-flow-9', label: 'Generating P&L', instructions: 'Calculate revenue, costs, profit and margins from the validated ledger.', type: 'Deterministic', agent: 'Finance Engine', source: 'Validated ledger', required: true },
  { id: 'v2-flow-10', label: 'Generating Proposed Trial Balance', instructions: 'Prepare debits and credits and flag any imbalance.', type: 'Deterministic', agent: 'Finance Engine', source: 'Validated ledger', required: true },
  { id: 'v2-flow-11', label: 'Generating Cash Flow', instructions: 'Separate operating cash movements from accounting profit.', type: 'Deterministic', agent: 'Finance Engine', source: 'Bank and ledger', required: true },
  { id: 'v2-flow-12', label: 'Running financial analytics', instructions: 'Compare material movements and rank likely business drivers.', type: 'AI Assisted', agent: 'Financial Intelligence', source: 'Generated outputs', required: false },
  { id: 'v2-flow-13', label: 'Preparing explanation', instructions: 'Prepare an evidence-linked explanation with limitations and recommended review.', type: 'AI Assisted', agent: 'Financial Intelligence', source: 'Outputs and evidence', required: false },
];

const REVIEW_SOURCES = [
  { name: 'Chase Operating Account', detail: 'Bank · Connected', tone: 'connected' },
  { name: 'QuickBooks Chart of Accounts', detail: 'Accounting setup · Simulated connector', tone: 'mocked' },
  { name: 'CloFast Mapping Rules v6', detail: 'Approved configuration', tone: 'available' },
  { name: 'June Reconciliation Run', detail: 'Approved CloFast output', tone: 'connected' },
];

const FORECAST_SOURCES = [
  { name: 'Chase Operating Account', detail: 'Bank history · Connected', tone: 'connected' },
  { name: 'QuickBooks open liabilities', detail: 'Accounting setup · Simulated connector', tone: 'mocked' },
  { name: 'June Reconciliation Run', detail: 'Settlement timing evidence', tone: 'connected' },
  { name: 'Store 14 operating threshold', detail: '$25,000 · Finance configuration', tone: 'available' },
];

export function buildAnalysisPlan(requestText) {
  const request = (requestText || V2_PRIMARY_REQUEST).trim();
  const isForecast = /forecast|liquidity|next\s+30|cash\s+(risk|forecast)|operating cash/i.test(request);

  if (isForecast) {
    return {
      id: 'forecast-risk-plan',
      kind: 'forecast',
      title: '30-Day Cash & Liquidity Forecast',
      request,
      intent: request,
      entity: 'Store 14',
      period: 'Next 30 days',
      scope: [
        ['Entity', 'Store 14'],
        ['Horizon', 'Next 30 days'],
      ],
      sources: FORECAST_SOURCES,
      missingSources: ['QuickBooks open liabilities — mocked connector'],
      workflow: ['Resolve sources', 'Validate history', 'Calculate forecast range', 'Detect liquidity risk', 'Prepare evidence-backed explanation'],
      outputs: [
        'Cash-flow forecast',
        'Liquidity threshold warning',
        'Anomaly review',
        'Working-capital warning',
        'Driver explanation',
      ],
      destination: 'forecastRisk',
      templateName: 'Forecast & Risk Review',
      estimate: 'About 2 minutes · Finance review may be required',
      assumptions: ['Synthetic forecast range; no production forecasting model is connected.', 'Open liabilities are represented by mocked data.'],
      reviewPoints: ['Confirm forecast horizon and minimum cash threshold.', 'Review any projected threshold breach before action.'],
    };
  }

  return {
    id: 'june-review-plan',
    kind: 'financial-review',
    title: 'June Financial Review',
    request,
    intent: request,
    entity: 'Store 14',
    period: 'June 1 – June 30',
    scope: [
      ['Entity', 'Store 14'],
      ['Period', 'June 1 – June 30'],
    ],
    sources: REVIEW_SOURCES,
    missingSources: ['QuickBooks transaction feed — mocked connector', 'POS connector — mocked for this frontend demonstration'],
    workflow: ['Resolve entity, period and sources', 'Apply mapping rules and validate COA', 'Generate ledger and financial statements', 'Detect material exceptions', 'Explain changes and route Finance review'],
    outputs: [
      'Cash Flow',
      'P&L',
      'Proposed Trial Balance',
      'Analytics',
      'Exceptions',
      'Financial explanation',
    ],
    destination: 'overview',
    templateName: 'Monthly Financial Review',
    estimate: 'About 2 minutes · Finance review may be required',
    assumptions: ['Amounts use synthetic demo records.', 'Profit, bank movement and available cash are calculated and presented separately.'],
    reviewPoints: ['Confirm Store 14 and June reporting scope.', 'Review unresolved mappings before approving financial outputs.'],
  };
}

export function buildPlanFromTemplate(template, existingPlan) {
  const base = buildAnalysisPlan(template.requestText);
  return {
    ...base,
    id: `template-${template.id}`,
    title: template.name,
    request: template.requestText,
    intent: template.goal,
    entity: existingPlan?.entity || base.entity,
    period: existingPlan?.period || base.period,
    scope: [
      ['Entity', existingPlan?.entity || base.entity],
      ['Period', existingPlan?.period || base.period],
    ],
    sources: template.requiredSources.map((name, index) => ({ name, detail: index === 0 ? 'Available for current run' : 'Required by selected template', tone: index === 0 ? 'connected' : 'available' })),
    missingSources: template.requiredSources.filter((_, index) => index > 2).map((name) => `${name} — confirm availability`),
    workflow: template.steps,
    outputs: template.outputs,
    templateName: template.name,
    estimate: template.estimatedWorkflow,
    assumptions: ['Template configuration is a frontend demonstration until confirmed by the production orchestration service.'],
    reviewPoints: template.human,
  };
}

export const V2_OUTPUTS = [
  ...OUTPUTS.slice(0, 4),
  {
    id: 'out-cash-flow',
    name: 'Cash_Flow.xlsx',
    type: 'spreadsheet',
    version: 'Version 1 · Synthetic run output',
    columns: ['Category', 'Amount'],
    rowsFrom: 'cashFlow',
  },
  {
    id: 'out-forecast-risk',
    name: 'Forecast_Risk_Preview.xlsx',
    type: 'spreadsheet',
    version: 'Preview · Synthetic forecast',
    columns: ['Day', 'Projected Cash', 'Range'],
    rowsFrom: 'forecastRisk',
  },
  {
    id: 'out-financial-review-doc',
    name: 'Financial_Review_Summary.docx',
    type: 'document',
    version: 'Version 1 · Run narrative',
    documentKind: 'financial-review',
    sections: ['Executive summary', 'Financial results', 'Items requiring review'],
  },
  {
    id: 'out-financial-explanation-doc',
    name: 'Financial_Explanation.docx',
    type: 'document',
    version: 'Version 1 · AI-assisted narrative',
    documentKind: 'financial-explanation',
    sections: ['What changed', 'Financial impact', 'Evidence and limitations'],
  },
  {
    id: 'out-audit-evidence-doc',
    name: 'Audit_Evidence_Report.pdf',
    type: 'document',
    version: 'Version 1 · Evidence report',
    documentKind: 'audit-evidence',
    sections: ['Evidence index', 'Rule traceability', 'Approval history'],
  },
  OUTPUTS[4],
];

export const CASH_FLOW_SERIES = [
  { period: 'Opening cash', amount: 68400, kind: 'opening' },
  { period: 'Customer receipts', amount: 183200, kind: 'inflow' },
  { period: 'Supplier payments', amount: -82700, kind: 'outflow' },
  { period: 'Payroll & operating', amount: -94100, kind: 'outflow' },
  { period: 'Financing & tax', amount: -12800, kind: 'outflow' },
  { period: 'Closing cash', amount: 62000, kind: 'closing' },
];

export const FORECAST_SERIES = [
  { day: 'Today', value: 62000, low: 62000, high: 62000 },
  { day: 'Day 5', value: 54400, low: 50800, high: 58100 },
  { day: 'Day 10', value: 42100, low: 36800, high: 47600 },
  { day: 'Day 15', value: 29400, low: 22600, high: 36100 },
  { day: 'Day 18', value: 24100, low: 16700, high: 31800 },
  { day: 'Day 25', value: 20400, low: 11600, high: 29600 },
  { day: 'Day 30', value: 27800, low: 17200, high: 38900 },
];
