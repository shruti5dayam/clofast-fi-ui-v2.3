import { ALL_FINANCE_TEMPLATES } from './templateCatalog.js';

const financeTemplateById = Object.fromEntries(ALL_FINANCE_TEMPLATES.map((template) => [template.id, template]));

function fromFinanceTemplate(id, name) {
  return { ...financeTemplateById[id], name, availability: financeTemplateById[id]?.availability || 'Available' };
}

function workflowTemplate({ id, name, purpose, sources, outputs, steps, duration, availability = 'Available', requestText }) {
  return {
    id,
    name,
    goal: purpose,
    question: purpose,
    requiredSources: sources,
    outputs,
    steps,
    estimatedWorkflow: duration,
    availability,
    requestText,
    human: ['Confirm scope and reporting period.', 'Review material exceptions before approval.'],
    agent: ['Resolve available evidence.', 'Apply the configured deterministic and review workflow.', 'Prepare traceable outputs.'],
    approvalRequired: true,
  };
}

export const AGENT_WORKFLOW_CATALOG = [
  {
    id: 'financial-intelligence',
    name: 'Financial Intelligence Agent',
    shortName: 'Financial Intelligence',
    status: 'Active',
    available: true,
    icon: 'chart',
    description: 'Transforms trusted financial sources into governed analysis, reports, evidence and exceptions.',
    purpose: 'Prepare evidence-linked financial statements, cash insight, comparisons and risk review without replacing deterministic finance calculations.',
    sources: ['Bank / POS data', 'Chart of Accounts', 'Mapping rules', 'Approved reconciliation outputs'],
    outputs: ['P&L', 'Proposed Trial Balance', 'Cash Flow', 'Analytics', 'Exceptions', 'Evidence'],
    connectors: [
      { name: 'File Upload', status: 'Connected' },
      { name: 'Bank Feed', status: 'Mocked' },
      { name: 'POS', status: 'Mocked' },
      { name: 'Accounting / ERP', status: 'Future' },
      { name: 'Reconciliation Agent', status: 'Connected' },
    ],
    templates: [
      fromFinanceTemplate('monthly-financial-review', 'Financial Review'),
      workflowTemplate({ id: 'bank-to-pnl', name: 'Bank-to-P&L', purpose: 'Convert validated bank activity into governed GL classifications and a proposed P&L.', sources: ['Bank statement', 'Chart of Accounts', 'Mapping rules'], outputs: ['Mapped ledger', 'P&L', 'Mapping exceptions'], steps: ['Resolve bank source and period', 'Normalize transactions', 'Apply approved mapping rules', 'Validate accounts against COA', 'Generate proposed P&L', 'Review mapping exceptions'], duration: '9 steps · Finance review', requestText: 'Prepare a Bank-to-P&L analysis using the approved mapping rules and chart of accounts.' }),
      fromFinanceTemplate('cash-liquidity-review', 'Cash Flow Analysis'),
      workflowTemplate({ id: 'pnl-trial-balance', name: 'P&L and Trial Balance', purpose: 'Prepare linked profitability and debit-credit outputs from the same validated ledger.', sources: ['Validated ledger', 'Chart of Accounts', 'Opening balances'], outputs: ['P&L', 'Proposed Trial Balance', 'Balance Check'], steps: ['Load validated ledger', 'Resolve active accounts', 'Calculate P&L lines', 'Calculate debit and credit balances', 'Check trial balance', 'Route unresolved accounts'], duration: '10 deterministic steps · Finance approval', requestText: 'Prepare the P&L and Proposed Trial Balance from the validated ledger.' }),
      fromFinanceTemplate('store-performance-review', 'Store Comparison'),
      fromFinanceTemplate('forecast-risk-review', 'Forecast and Risk'),
    ],
  },
  {
    id: 'reconciliation',
    name: 'Reconciliation Agent',
    shortName: 'Reconciliation',
    status: 'Available',
    available: true,
    icon: 'reconciliation',
    description: 'Matches POS, third-party delivery and bank records and prepares traceable reconciliation outputs.',
    purpose: 'Identify matched settlements, variances and unresolved records before approved outputs are reused by Financial Intelligence.',
    sources: ['POS records', 'Delivery-platform statements', 'Bank settlements', 'Approved matching rules'],
    outputs: ['Matched records', 'Settlement variances', 'Unmatched exceptions', 'Approved reconciliation output'],
    connectors: [
      { name: 'File Upload', status: 'Connected' },
      { name: 'POS', status: 'Mocked' },
      { name: 'Delivery Platforms', status: 'Mocked' },
      { name: 'Bank Feed', status: 'Mocked' },
      { name: 'Financial Intelligence Agent', status: 'Connected' },
    ],
    templates: [
      workflowTemplate({ id: 'pos-bank-reconciliation', name: 'POS to Bank Reconciliation', purpose: 'Match POS activity with bank settlements and surface timing or amount variances.', sources: ['POS records', 'Bank settlements'], outputs: ['Matched settlements', 'Variance summary', 'Unmatched exceptions'], steps: ['Resolve POS and bank periods', 'Normalize records', 'Apply approved matching rules', 'Measure variances', 'Review unmatched items'], duration: '8 steps · Human review', requestText: 'Reconcile POS activity to bank settlements and explain unmatched items.' }),
      workflowTemplate({ id: 'delivery-platform-settlement', name: 'Delivery Platform Settlement', purpose: 'Reconcile delivery-platform orders, fees and payouts with bank deposits.', sources: ['Delivery-platform statement', 'POS orders', 'Bank deposits'], outputs: ['Settlement reconciliation', 'Fee analysis', 'Missing payout review'], steps: ['Load order and payout files', 'Normalize fees and taxes', 'Match settlements', 'Identify missing payouts', 'Review material variances'], duration: '9 steps · Human review', requestText: 'Review delivery platform settlements, fees and missing payouts.' }),
      workflowTemplate({ id: 'multi-source-reconciliation', name: 'Multi-Source Reconciliation', purpose: 'Compare POS, delivery platform and bank evidence in one governed reconciliation.', sources: ['POS records', 'Third-party records', 'Bank settlements'], outputs: ['Three-way reconciliation', 'Source coverage', 'Unmatched queue'], steps: ['Resolve source periods', 'Normalize all sources', 'Apply deterministic match priority', 'Measure coverage', 'Route unresolved records'], duration: '11 steps · Human review', requestText: 'Run a multi-source reconciliation across POS, delivery platform and bank records.' }),
      workflowTemplate({ id: 'unmatched-exception-review', name: 'Unmatched Exception Review', purpose: 'Prioritize unresolved reconciliation items by financial impact and supporting evidence.', sources: ['Unmatched records', 'Settlement evidence', 'Matching audit trail'], outputs: ['Prioritized exceptions', 'Evidence index', 'Review decisions'], steps: ['Load unresolved records', 'Link available evidence', 'Rank financial impact', 'Propose review reasons', 'Capture reviewer decisions'], duration: '7 steps · Human review', requestText: 'Review unmatched reconciliation exceptions and prioritize them by financial impact.' }),
    ],
  },
  {
    id: 'insurance',
    name: 'Insurance Agent',
    shortName: 'Insurance',
    status: 'Coming Soon',
    available: false,
    icon: 'shield',
    description: 'Planned claims and policy-document intelligence for evidence-led review.',
    purpose: 'Support future governed review of claims evidence and policy documents without presenting the capability as production-ready.',
    sources: ['Claims', 'Policy documents', 'Supporting evidence'],
    outputs: ['Claims review', 'Policy intelligence'],
    connectors: [
      { name: 'File Upload', status: 'Future' },
      { name: 'Policy Systems', status: 'Future' },
      { name: 'Claims Systems', status: 'Future' },
    ],
    templates: [
      workflowTemplate({ id: 'claims-review', name: 'Claims Review', purpose: 'Review claim evidence and route discrepancies for governed human assessment.', sources: ['Claim file', 'Supporting evidence'], outputs: ['Claims review summary', 'Evidence gaps'], steps: ['Resolve claim evidence', 'Validate required documents', 'Identify discrepancies', 'Prepare review summary'], duration: 'Future workflow', availability: 'Coming Soon', requestText: 'Review the selected claim and its supporting evidence.' }),
      workflowTemplate({ id: 'policy-document-intelligence', name: 'Policy Document Intelligence', purpose: 'Extract and compare relevant policy terms for future review workflows.', sources: ['Policy documents', 'Coverage configuration'], outputs: ['Policy term summary', 'Coverage comparison'], steps: ['Resolve policy documents', 'Extract governed terms', 'Compare coverage', 'Prepare review summary'], duration: 'Future workflow', availability: 'Coming Soon', requestText: 'Summarize the selected policy documents and coverage terms.' }),
    ],
  },
];

export function findWorkflowAgent(agentId) {
  return AGENT_WORKFLOW_CATALOG.find((agent) => agent.id === agentId) || null;
}

export function findWorkflowTemplate(templateId) {
  for (const agent of AGENT_WORKFLOW_CATALOG) {
    const template = agent.templates.find((item) => item.id === templateId);
    if (template) return { agent, template };
  }
  return null;
}
