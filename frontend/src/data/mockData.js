// CloFast Financial Intelligence — Phase 2 prototype mock data.
// Everything here is representative sample data for demo purposes only.
// No real bank, POS, accounting, or LLM data is involved.

export const DEMO_REQUEST = 'Generate the August P&L and investigate why margin declined.';

export const SUGGESTED_PROMPTS = [
  'Generate August P&L and tell me what needs attention.',
  'Why did gross margin fall?',
  'Compare DD13 and DD14.',
  'Explain the largest expense changes.',
  'Investigate transactions requiring review.',
  'Create the August management summary.',
];

// ---------------------------------------------------------------------------
// Runs
// ---------------------------------------------------------------------------
export const RUNS = [
  {
    id: 'aug-2026',
    name: 'August Monthly Financial Review',
    period: 'Aug 1–31, 2026',
    status: 'Needs Review',
    owner: 'Finance',
    updated: '10:12 AM',
    primary: true,
  },
  {
    id: 'jul-2026',
    name: 'July Financial Review',
    period: 'Jul 1–31, 2026',
    status: 'Completed',
    owner: 'Finance',
    updated: 'Aug 2, 2026',
  },
  {
    id: 'multi-store',
    name: 'Multi-Store P&L Analysis',
    period: 'Jun 1 – Aug 12, 2026',
    status: 'Completed',
    owner: 'Finance',
    updated: 'Aug 12, 2026',
  },
  {
    id: 'bank-mapping',
    name: 'Bank Statement Mapping',
    period: 'Aug 1–31, 2026',
    status: 'Draft',
    owner: 'Finance',
    updated: 'Aug 5, 2026',
  },
  {
    id: 'q2-perf',
    name: 'Q2 Performance Review',
    period: 'Apr 1 – Jun 30, 2026',
    status: 'Completed',
    owner: 'Owner',
    updated: 'Jul 10, 2026',
  },
];

// ---------------------------------------------------------------------------
// Sources
// ---------------------------------------------------------------------------
export const SOURCES = {
  uploaded: [
    {
      id: 'src-bank-aug',
      kind: 'Uploaded',
      title: 'Bank Statement — August',
      meta: 'xlsx · 1,842 rows',
      detail: {
        owner: 'Finance',
        updated: 'Aug 12, 2026 · 9:02 AM',
        description: 'Business checking account statement for August 1–31, 2026, exported from online banking.',
        rows: [
          ['Date', 'Description', 'Amount'],
          ['08/03/2026', 'SQUARE INC DEPOSIT', '+$14,208.44'],
          ['08/03/2026', 'COOLAIR SYSTEMS HVAC SVC', '-$2,400.00'],
          ['08/05/2026', 'METRO ELECTRIC & GAS', '-$4,180.12'],
        ],
      },
    },
    {
      id: 'src-coa',
      kind: 'Uploaded',
      title: 'Approved Chart of Accounts',
      meta: 'csv · 96 accounts',
      detail: {
        owner: 'Finance',
        updated: 'Jul 28, 2026 · 4:40 PM',
        description: 'The current approved GL account list used for classification and validation.',
        rows: [
          ['Code', 'Account', 'Type'],
          ['6100', 'Utilities', 'Operating Expense'],
          ['6200', 'Repairs & Maintenance', 'Operating Expense'],
          ['6300', 'Marketing', 'Operating Expense'],
        ],
      },
    },
    {
      id: 'src-rules',
      kind: 'Uploaded',
      title: 'Mapping Rules',
      meta: 'xlsx · 58 rules',
      detail: {
        owner: 'Finance',
        updated: 'Aug 1, 2026 · 8:15 AM',
        description: 'Vendor and memo-pattern rules used to auto-classify transactions to GL accounts.',
        rows: [
          ['Rule', 'Condition', 'Output GL'],
          ['R-042', "Vendor contains 'CoolAir'", '6200 — Repairs & Maintenance'],
          ['R-018', "Memo contains 'electric'", '6100 — Utilities'],
        ],
      },
    },
  ],
  connected: [
    {
      id: 'src-pos',
      kind: 'Connected',
      title: 'Square POS',
      meta: 'Live · synced 9:40 AM',
      detail: {
        owner: 'System connection',
        updated: 'Synced today at 9:40 AM',
        description: 'Point-of-sale system connection (mocked). Provides daily sales and settlement records.',
        rows: [
          ['Date', 'Location', 'Net Sales'],
          ['08/12/2026', 'DD13', '$11,204.30'],
          ['08/12/2026', 'DD14', '$9,840.12'],
        ],
      },
    },
    {
      id: 'src-bankfeed',
      kind: 'Connected',
      title: 'Business Bank Feed',
      meta: 'Live · synced 9:40 AM',
      detail: {
        owner: 'System connection',
        updated: 'Synced today at 9:40 AM',
        description: 'Direct bank feed connection (mocked), used to cross-check the uploaded statement.',
        rows: [
          ['Date', 'Description', 'Amount'],
          ['08/12/2026', 'DAILY SETTLEMENT', '+$21,044.42'],
        ],
      },
    },
  ],
  previous: [
    {
      id: 'src-prev-rules',
      kind: 'Reused',
      title: 'July Mapping Rules Set',
      meta: 'Reused · trusted source',
      detail: {
        owner: 'Finance',
        updated: 'Used in July Financial Review',
        description: 'The mapping rule set approved and applied in the prior run, reused as a trusted starting point.',
        rows: [
          ['Rule', 'Condition', 'Output GL'],
          ['R-042', "Vendor contains 'CoolAir'", '6200 — Repairs & Maintenance'],
        ],
      },
    },
    {
      id: 'src-prev-stores',
      kind: 'Reused',
      title: 'Q2 Store Master List',
      meta: 'Reused · trusted source',
      detail: {
        owner: 'Finance',
        updated: 'Used in Q2 Performance Review',
        description: 'Store/entity reference list reused for multi-store grouping and comparisons.',
        rows: [
          ['Store', 'Entity', 'Brand'],
          ['DD13', 'CloFast Demo Co.', 'CloFast Eats'],
          ['DD14', 'CloFast Demo Co.', 'CloFast Eats'],
        ],
      },
    },
  ],
  agentOutputs: [
    {
      id: 'src-recon-pos-3p',
      kind: 'AgentOutput',
      title: 'POS ↔ Third Party Reconciliation',
      meta: 'Reconciliation Agent',
      detail: {
        owner: 'Reconciliation Agent',
        updated: 'Aug 11, 2026 · 6:00 AM',
        description: 'Output from the Reconciliation Agent matching POS records against third-party delivery platforms.',
        rows: [
          ['Date', 'Platform', 'Match Status'],
          ['08/10/2026', 'DoorDash', 'Matched'],
          ['08/10/2026', 'UberEats', '2 unmatched'],
        ],
      },
    },
    {
      id: 'src-recon-3p-bank',
      kind: 'AgentOutput',
      title: 'Third Party ↔ Bank Reconciliation',
      meta: 'Reconciliation Agent',
      detail: {
        owner: 'Reconciliation Agent',
        updated: 'Aug 11, 2026 · 6:05 AM',
        description: 'Output matching third-party settlement deposits against bank statement entries.',
        rows: [
          ['Date', 'Platform', 'Match Status'],
          ['08/11/2026', 'DoorDash', 'Matched'],
        ],
      },
    },
    {
      id: 'src-recon-settlement',
      kind: 'AgentOutput',
      title: 'Settlement Reconciliation',
      meta: 'Reconciliation Agent',
      detail: {
        owner: 'Reconciliation Agent',
        updated: 'Aug 11, 2026 · 6:10 AM',
        description: 'Settlement-level reconciliation summary across all connected payment sources.',
        rows: [
          ['Source', 'Expected', 'Received'],
          ['Square POS', '$214,082.10', '$214,082.10'],
        ],
      },
    },
    {
      id: 'src-recon-exceptions',
      kind: 'AgentOutput',
      title: 'Reconciliation Exception Output',
      meta: 'Reconciliation Agent',
      detail: {
        owner: 'Reconciliation Agent',
        updated: 'Aug 11, 2026 · 6:12 AM',
        description: 'Items the Reconciliation Agent could not automatically match, carried forward for review.',
        rows: [
          ['Date', 'Issue', 'Amount'],
          ['08/09/2026', 'Unmatched deposit', '$340.00'],
        ],
      },
    },
  ],
};

export const DEFAULT_SELECTED_SOURCE_IDS = [
  'src-bank-aug',
  'src-coa',
  'src-rules',
  'src-recon-pos-3p',
  'src-recon-3p-bank',
];

export function flattenSources() {
  return [
    ...SOURCES.uploaded,
    ...SOURCES.connected,
    ...SOURCES.previous,
    ...SOURCES.agentOutputs,
  ];
}

// ---------------------------------------------------------------------------
// GL accounts available for remap / rule creation
// ---------------------------------------------------------------------------
export const GL_ACCOUNTS = [
  { code: '6100', name: 'Utilities' },
  { code: '6200', name: 'Repairs & Maintenance' },
  { code: '6300', name: 'Marketing' },
  { code: '6400', name: 'Royalties & Fees' },
];

// ---------------------------------------------------------------------------
// Filters
// ---------------------------------------------------------------------------
export const FILTER_FIELDS = [
  { id: 'period', label: 'Date / Reporting Period', options: ['August 2026', 'July 2026', 'Q2 2026', 'Custom Range'] },
  { id: 'roleView', label: 'Role View', options: ['Finance', 'Owner', 'Admin'] },
  { id: 'store', label: 'Store', options: ['DD13', 'DD14', 'DD15'] },
  { id: 'entity', label: 'Entity', options: ['CloFast Demo Co.'] },
  { id: 'brand', label: 'Brand', options: ['CloFast Eats'] },
  { id: 'status', label: 'Status', options: ['Draft', 'Running', 'Needs Review', 'Completed', 'Failed'] },
  { id: 'exceptionStatus', label: 'Exception Status', options: ['Needs Review', 'Approved', 'Rejected', 'Unmapped'] },
  { id: 'sourceType', label: 'Source Type', options: ['Uploaded', 'Connected', 'Reused', 'Agent Output'] },
];

// ---------------------------------------------------------------------------
// Workflow generation (deterministic keyword logic — no LLM)
// ---------------------------------------------------------------------------
const BASE_WORKFLOW = {
  goal: 'Generate the August financial report and investigate margin decline.',
  human: [
    'Confirms the analysis objective and selected sources.',
    'Reviews exceptions flagged for manual attention.',
    'Approves, edits or rejects AI mapping suggestions.',
    'Approves the final P&L for distribution.',
  ],
  agent: [
    'Read and validate the selected sources.',
    'Normalize transactions and identify entity/store.',
    'Apply approved mapping rules and validate against the Chart of Accounts.',
    'Detect and investigate exceptions.',
    'Generate the P&L and proposed Trial Balance.',
    'Analyze material changes versus the prior period and explain key drivers.',
  ],
  steps: [
    'Validate selected sources',
    'Normalize financial transactions',
    'Identify entity / store',
    'Apply approved mapping rules',
    'Validate GL mappings against COA',
    'Detect exceptions',
    'Generate P&L',
    'Compare against prior period',
    'Identify key financial drivers',
  ],
  outputs: ['P&L', 'Margin Analysis', 'Exception Review', 'Management Summary'],
};

export function buildWorkflow(requestText) {
  const text = (requestText || '').toLowerCase();
  const workflow = {
    goal: BASE_WORKFLOW.goal,
    human: [...BASE_WORKFLOW.human],
    agent: [...BASE_WORKFLOW.agent],
    steps: [...BASE_WORKFLOW.steps],
    outputs: [...BASE_WORKFLOW.outputs],
  };

  const mentionsCompare = text.includes('compare');
  const mentionsStores = text.includes('dd13') || text.includes('dd14') || text.includes('store');
  const mentionsExpenses = text.includes('expense');
  const mentionsExceptions = text.includes('review') || text.includes('exception') || text.includes('transactions');
  const mentionsSummary = text.includes('summary');

  if (mentionsCompare && mentionsStores) {
    workflow.goal = 'Generate the August financial report, investigate margin decline, and compare store performance.';
    workflow.steps.push('Group data by store', 'Calculate comparable KPIs', 'Compare margins');
    workflow.outputs.push('Store Comparison');
    workflow.agent.push('Group transactions by store and compare revenue, expense and margin.');
  }

  if (mentionsExpenses && !mentionsCompare) {
    workflow.steps.push('Rank expense categories by movement');
    workflow.agent.push('Identify and rank the largest expense movements versus the prior period.');
  }

  if (mentionsExceptions && !text.includes('generate august')) {
    workflow.steps.push('Prioritize items requiring manual review');
    workflow.agent.push('Surface transactions and exceptions that require manual review.');
  }

  if (mentionsSummary) {
    workflow.outputs.push('Management Summary (Executive)');
  }

  return workflow;
}

export function amendWorkflow(workflow, amendmentText) {
  const text = (amendmentText || '').toLowerCase();
  const next = {
    goal: workflow.goal,
    human: [...workflow.human],
    agent: [...workflow.agent],
    steps: [...workflow.steps],
    outputs: [...workflow.outputs],
  };

  if (text.includes('compare') && (text.includes('dd13') || text.includes('dd14') || text.includes('store'))) {
    if (!next.steps.includes('Group data by store')) {
      next.steps.push('Group data by store', 'Calculate comparable KPIs', 'Compare margins');
    }
    if (!next.outputs.includes('Store Comparison')) {
      next.outputs.push('Store Comparison');
    }
    if (!next.goal.includes('compare')) {
      next.goal = `${next.goal} Also compare DD13 and DD14.`;
    }
    next.agent.push('Group transactions by store and compare revenue, expense and margin for DD13 vs DD14.');
  } else {
    // Generic amendment acknowledgement — still deterministic, no LLM.
    next.steps.push('Incorporate additional analyst instruction');
    next.agent.push(`Incorporate the additional instruction: "${amendmentText}"`);
  }

  return next;
}

// ---------------------------------------------------------------------------
// Execution simulation steps
// ---------------------------------------------------------------------------
export const EXECUTION_STEPS = [
  { id: 'exec-1', label: 'Read selected sources', type: 'Deterministic' },
  { id: 'exec-2', label: 'Validate required fields', type: 'Deterministic' },
  { id: 'exec-3', label: 'Normalize transactions', type: 'Deterministic' },
  { id: 'exec-4', label: 'Identify entity / store', type: 'Rules Engine' },
  { id: 'exec-5', label: 'Apply approved mapping rules', type: 'Rules Engine' },
  { id: 'exec-6', label: 'Validate Chart of Accounts', type: 'Deterministic' },
  { id: 'exec-7', label: 'Detect exceptions', type: 'AI Assisted' },
  { id: 'exec-8', label: 'Generate P&L', type: 'Deterministic' },
  { id: 'exec-9', label: 'Generate proposed Trial Balance', type: 'Deterministic' },
  { id: 'exec-10', label: 'Analyze material changes', type: 'AI Assisted' },
  { id: 'exec-11', label: 'Validate outputs', type: 'Deterministic' },
];

// ---------------------------------------------------------------------------
// P&L — one internally-consistent set of numbers, reused everywhere.
// ---------------------------------------------------------------------------
const AUG = {
  label: 'August 2026',
  revenue: 3455909,
  revenueBreakdown: [
    ['Sales', 3398120],
    ['Other Income', 57789],
  ],
  cogs: 753340,
  cogsBreakdown: [
    ['Food', 612050],
    ['Packaging', 98210],
    ['Other COGS', 43080],
  ],
  opex: [
    ['Payroll', 1240500],
    ['Rent', 312000],
    ['Utilities', 96450],
    ['Royalties & Fees', 172795],
    ['Marketing', 108300],
    ['Repairs & Maintenance', 18420],
    ['Other Operating Expense', 196835],
  ],
  otherItems: -12400,
  priorGrossMarginPct: 81.4,
};

const JUL = {
  label: 'July 2026',
  revenue: 3212440,
  revenueBreakdown: [
    ['Sales', 3168990],
    ['Other Income', 43450],
  ],
  cogs: 597100,
  cogsBreakdown: [
    ['Food', 486200],
    ['Packaging', 78400],
    ['Other COGS', 32500],
  ],
  opex: [
    ['Payroll', 1198200],
    ['Rent', 312000],
    ['Utilities', 91200],
    ['Royalties & Fees', 160620],
    ['Marketing', 96400],
    ['Repairs & Maintenance', 15610],
    ['Other Operating Expense', 178900],
  ],
  otherItems: -9800,
  priorGrossMarginPct: null,
};

const Q2 = {
  label: 'Q2 2026',
  revenue: 9541200,
  revenueBreakdown: [
    ['Sales', 9382100],
    ['Other Income', 159100],
  ],
  cogs: 2115400,
  cogsBreakdown: [
    ['Food', 1720900],
    ['Packaging', 271300],
    ['Other COGS', 123200],
  ],
  opex: [
    ['Payroll', 3612900],
    ['Rent', 936000],
    ['Utilities', 279300],
    ['Royalties & Fees', 481200],
    ['Marketing', 302100],
    ['Repairs & Maintenance', 52640],
    ['Other Operating Expense', 541200],
  ],
  otherItems: -34200,
  priorGrossMarginPct: null,
};

const CUSTOM = {
  label: 'Custom Range',
  revenue: 1189450,
  revenueBreakdown: [
    ['Sales', 1162200],
    ['Other Income', 27250],
  ],
  cogs: 261980,
  cogsBreakdown: [
    ['Food', 213400],
    ['Packaging', 34100],
    ['Other COGS', 14480],
  ],
  opex: [
    ['Payroll', 421300],
    ['Rent', 104000],
    ['Utilities', 32200],
    ['Royalties & Fees', 59460],
    ['Marketing', 36900],
    ['Repairs & Maintenance', 6120],
    ['Other Operating Expense', 68450],
  ],
  otherItems: -4100,
  priorGrossMarginPct: null,
};

export const PERIOD_DATA = {
  'August 2026': AUG,
  'July 2026': JUL,
  'Q2 2026': Q2,
  'Custom Range': CUSTOM,
};

function sum(pairs) {
  return pairs.reduce((total, [, amount]) => total + amount, 0);
}

export function computePnl(periodLabel) {
  const period = PERIOD_DATA[periodLabel] || AUG;
  const revenue = period.revenue;
  const cogs = period.cogs;
  const grossProfit = revenue - cogs;
  const grossMarginPct = (grossProfit / revenue) * 100;
  const opexTotal = sum(period.opex);
  const operatingProfit = grossProfit - opexTotal;
  const netProfit = operatingProfit + period.otherItems;
  const netMarginPct = (netProfit / revenue) * 100;

  return {
    period: period.label,
    revenue,
    revenueBreakdown: period.revenueBreakdown,
    cogs,
    cogsBreakdown: period.cogsBreakdown,
    grossProfit,
    grossMarginPct,
    opex: period.opex,
    opexTotal,
    operatingProfit,
    otherItems: period.otherItems,
    netProfit,
    netMarginPct,
    priorGrossMarginPct: period.priorGrossMarginPct,
    marginDeltaPct:
      period.priorGrossMarginPct != null ? grossMarginPct - period.priorGrossMarginPct : null,
  };
}

export const formatCurrency = (value) => {
  const sign = value < 0 ? '-' : '';
  const abs = Math.abs(Math.round(value));
  return `${sign}$${abs.toLocaleString('en-US')}`;
};

export const formatPct = (value, digits = 1) => `${value.toFixed(digits)}%`;

// ---------------------------------------------------------------------------
// Evidence data (used by Result/P&L insight, Exceptions, Analytics drill-downs)
// ---------------------------------------------------------------------------
export const EVIDENCE_LIBRARY = {
  'repairs-maintenance': {
    title: 'Repairs & Maintenance',
    current: 18420,
    previous: 15610,
    change: 2810,
    changePct: 18.0,
    contributingTransactions: [
      { date: '08/03/2026', vendor: 'CoolAir Systems', memo: 'HVAC service call', amount: 2400, source: 'Bank Statement — August', gl: '6200 — Repairs & Maintenance' },
      { date: '08/09/2026', vendor: 'Ridgeline Pest Control', memo: 'Monthly service', amount: 340, source: 'Bank Statement — August', gl: '6200 — Repairs & Maintenance' },
      { date: '08/17/2026', vendor: 'CoolAir Systems', memo: 'Compressor repair', amount: 4180, source: 'Bank Statement — August', gl: '6200 — Repairs & Maintenance' },
      { date: '08/22/2026', vendor: 'Statewide Facilities Co.', memo: 'Plumbing repair', amount: 1260, source: 'Bank Statement — August', gl: '6200 — Repairs & Maintenance' },
    ],
  },
  'gross-margin': {
    title: 'Gross Margin Decline — Contributing Movements',
    current: null,
    previous: null,
    change: null,
    changePct: null,
    driverSummary: [
      { category: 'Food Cost', currentPct: 17.7, previousPct: 15.4, deltaPct: 2.3 },
      { category: 'Delivery Commissions', currentPct: 6.1, previousPct: 5.2, deltaPct: 0.9 },
      { category: 'Repairs & Maintenance', currentPct: 0.53, previousPct: 0.49, deltaPct: 0.04 },
    ],
    contributingTransactions: [
      { date: '08/03/2026', vendor: 'CoolAir Systems', memo: 'HVAC service call', amount: 2400, source: 'Bank Statement — August', gl: '6200 — Repairs & Maintenance' },
      { date: '08/06/2026', vendor: 'DoorDash', memo: 'Delivery commission — Aug wk1', amount: 8420, source: 'POS ↔ Third Party Reconciliation', gl: '5100 — Delivery Commissions' },
      { date: '08/14/2026', vendor: 'Metro Foods Supply', memo: 'Weekly food order', amount: 21400, source: 'Bank Statement — August', gl: '5000 — Food Cost' },
    ],
  },
};

// ---------------------------------------------------------------------------
// Exceptions
// ---------------------------------------------------------------------------
export const INITIAL_EXCEPTIONS = [
  {
    id: 'exc-1',
    date: '08/03/2026',
    vendor: 'CoolAir Systems',
    memo: 'HVAC service call',
    amount: 2400,
    store: 'DD13',
    currentMapping: 'Unmapped',
    issueType: 'Unmatched',
    aiSuggestionCode: '6200',
    confidence: 87,
    status: 'Needs Review',
    finalMapping: null,
    modifiedBy: null,
    reviewer: null,
    reviewedAt: null,
    rejectReason: null,
    evidence: [
      'Vendor mapped to Repairs & Maintenance in 12 previously approved transactions.',
      "Memo contains 'HVAC service call'.",
      '6200 — Repairs & Maintenance exists in the active Chart of Accounts.',
      'Rule R-042 is the highest-priority applicable rule.',
    ],
  },
  {
    id: 'exc-2',
    date: '08/05/2026',
    vendor: 'Metro Electric & Gas',
    memo: 'Monthly utility billing',
    amount: 4180,
    store: 'DD13',
    currentMapping: 'Unmapped',
    issueType: 'Low confidence',
    aiSuggestionCode: '6100',
    confidence: 93,
    status: 'Needs Review',
    finalMapping: null,
    modifiedBy: null,
    reviewer: null,
    reviewedAt: null,
    rejectReason: null,
    evidence: [
      'Vendor mapped to Utilities in 21 previously approved transactions.',
      "Memo contains 'utility billing'.",
      '6100 — Utilities exists in the active Chart of Accounts.',
    ],
  },
  {
    id: 'exc-3',
    date: '08/08/2026',
    vendor: 'Bright Social Media Co.',
    memo: 'Aug ad spend — social',
    amount: 860,
    store: 'DD14',
    currentMapping: 'Unmapped',
    issueType: 'Multiple matching rules',
    aiSuggestionCode: '6300',
    confidence: 76,
    status: 'Needs Review',
    finalMapping: null,
    modifiedBy: null,
    reviewer: null,
    reviewedAt: null,
    rejectReason: null,
    evidence: [
      'Vendor mapped to Marketing in 6 previously approved transactions.',
      "Memo contains 'ad spend'.",
      'Two rules matched (R-011, R-027) — highest priority selected.',
    ],
  },
  {
    id: 'exc-4',
    date: '08/10/2026',
    vendor: 'Franchise Brand Fees Q3',
    memo: 'Quarterly royalty & brand fee',
    amount: 9240,
    store: 'DD13',
    currentMapping: 'Unmapped',
    issueType: 'Unmatched',
    aiSuggestionCode: '6400',
    confidence: 91,
    status: 'Needs Review',
    finalMapping: null,
    modifiedBy: null,
    reviewer: null,
    reviewedAt: null,
    rejectReason: null,
    evidence: [
      'Vendor mapped to Royalties & Fees in 4 previously approved transactions.',
      "Memo contains 'royalty'.",
      '6400 — Royalties & Fees exists in the active Chart of Accounts.',
    ],
  },
  {
    id: 'exc-5',
    date: '08/09/2026',
    vendor: 'Ridgeline Pest Control',
    memo: 'Monthly service',
    amount: 340,
    store: 'DD14',
    currentMapping: 'Unmapped',
    issueType: 'Low confidence',
    aiSuggestionCode: '6200',
    confidence: 68,
    status: 'Needs Review',
    finalMapping: null,
    modifiedBy: null,
    reviewer: null,
    reviewedAt: null,
    rejectReason: null,
    evidence: [
      'Vendor seen once before, mapped to Repairs & Maintenance.',
      "Memo contains 'service'.",
      'Low transaction history reduces confidence.',
    ],
  },
  {
    id: 'exc-6',
    date: '08/15/2026',
    vendor: 'Unknown Vendor — Ref 88213',
    memo: 'POS terminal fee',
    amount: 1120,
    store: 'DD15',
    currentMapping: 'Unmapped',
    issueType: 'Unmatched',
    aiSuggestionCode: null,
    confidence: 42,
    status: 'Needs Review',
    finalMapping: null,
    modifiedBy: null,
    reviewer: null,
    reviewedAt: null,
    rejectReason: null,
    evidence: [
      'No prior transactions found for this vendor.',
      'No mapping rule matched with sufficient confidence.',
      'Recommend manual classification or vendor lookup.',
    ],
  },
];

// ---------------------------------------------------------------------------
// Agent Flow
// ---------------------------------------------------------------------------
export const AGENT_FLOW_STEPS = [
  {
    id: 'flow-1',
    label: 'Read source data',
    type: 'Deterministic',
    status: 'Complete',
    input: 'Bank Statement — August, Approved COA, Mapping Rules, Reconciliation Agent outputs',
    output: 'Normalized raw transaction feed',
    records: '1,842 transactions',
    rule: '—',
    aiInvolvement: 'None',
    exceptions: 0,
    approvalRequired: false,
  },
  {
    id: 'flow-2',
    label: 'Validate fields',
    type: 'Deterministic',
    status: 'Complete',
    input: 'Normalized raw transaction feed',
    output: 'Field-validated transactions',
    records: '1,842 transactions',
    rule: 'Required-field schema check',
    aiInvolvement: 'None',
    exceptions: 0,
    approvalRequired: false,
  },
  {
    id: 'flow-3',
    label: 'Normalize transactions',
    type: 'Deterministic',
    status: 'Complete',
    input: 'Field-validated transactions',
    output: 'Normalized transaction ledger',
    records: '1,842 transactions',
    rule: 'Sign & currency normalization',
    aiInvolvement: 'None',
    exceptions: 0,
    approvalRequired: false,
  },
  {
    id: 'flow-4',
    label: 'Apply approved mappings',
    type: 'Rules Engine',
    status: 'Complete',
    input: 'Normalized transaction ledger, Mapping Rules (58 rules)',
    output: 'GL-mapped transactions',
    records: '1,836 of 1,842 matched automatically',
    rule: '58 approved mapping rules',
    aiInvolvement: 'None',
    exceptions: 6,
    approvalRequired: false,
  },
  {
    id: 'flow-5',
    label: 'Validate COA',
    type: 'Deterministic',
    status: 'Complete',
    input: 'GL-mapped transactions',
    output: 'COA-validated transactions',
    records: '1,842 transactions',
    rule: 'Approved Chart of Accounts (96 accounts)',
    aiInvolvement: 'None',
    exceptions: 0,
    approvalRequired: false,
  },
  {
    id: 'flow-6',
    label: 'Detect exceptions',
    type: 'Rules + AI',
    status: 'Complete',
    input: 'COA-validated transactions',
    output: 'Exception queue',
    records: '6 exceptions detected',
    rule: 'Confidence threshold + rule coverage check',
    aiInvolvement: 'Confidence scoring on unmatched items',
    exceptions: 6,
    approvalRequired: false,
  },
  {
    id: 'flow-7',
    label: 'Investigate exceptions',
    type: 'AI Assisted',
    status: 'Complete',
    input: 'Exception queue',
    output: 'Suggested GL mappings with evidence',
    records: '6 exceptions investigated',
    rule: 'Vendor history + memo pattern match',
    aiInvolvement: 'Suggested mapping, confidence score, and supporting evidence for each exception',
    exceptions: 6,
    approvalRequired: false,
  },
  {
    id: 'flow-8',
    label: 'Finance review',
    type: 'Human',
    status: 'dynamic-review',
    input: 'AI-suggested mappings and evidence',
    output: 'Approved / edited / rejected mappings',
    records: '6 items routed to Finance',
    rule: '—',
    aiInvolvement: 'None — human decision required',
    exceptions: 6,
    approvalRequired: true,
  },
  {
    id: 'flow-9',
    label: 'Generate final outputs',
    type: 'Deterministic',
    status: 'dynamic-outputs',
    input: 'Approved mappings, validated transactions',
    output: 'P&L, Proposed Trial Balance, Exception Review, Management Summary',
    records: '1,842 transactions',
    rule: 'Financial statement generation',
    aiInvolvement: 'None',
    exceptions: 0,
    approvalRequired: false,
  },
];

// ---------------------------------------------------------------------------
// Audit trail (seed events — more are appended by user actions)
// ---------------------------------------------------------------------------
export const INITIAL_AUDIT_EVENTS = [
  {
    id: 'audit-seed-1',
    time: '09:15 AM',
    actor: 'Finance Reviewer',
    actorType: 'Human',
    action: 'Uploaded source — Bank Statement — August',
    record: 'src-bank-aug',
    before: null,
    after: 'Uploaded',
    reason: null,
    outcome: 'Success',
  },
  {
    id: 'audit-seed-2',
    time: '09:16 AM',
    actor: 'CloFast System',
    actorType: 'System',
    action: 'Applied Mapping Rules v3',
    record: 'Mapping Rules',
    before: null,
    after: '58 rules active',
    reason: null,
    outcome: 'Success',
  },
  {
    id: 'audit-seed-3',
    time: '09:40 AM',
    actor: 'Square POS',
    actorType: 'System',
    action: 'Synced 214 transactions',
    record: 'Square POS connection',
    before: null,
    after: 'Synced',
    reason: null,
    outcome: 'Success',
  },
  {
    id: 'audit-seed-4',
    time: '10:05 AM',
    actor: 'CloFast AI',
    actorType: 'AI',
    action: 'Suggested GL 6200 for CoolAir Systems ($2,400)',
    record: 'exc-1',
    before: 'Unmapped',
    after: '6200 — Repairs & Maintenance (suggested)',
    reason: 'Vendor history + memo pattern',
    outcome: 'Suggestion pending review',
  },
  {
    id: 'audit-seed-5',
    time: '10:06 AM',
    actor: 'CloFast AI',
    actorType: 'AI',
    action: 'Suggested GL 6100 for Metro Electric & Gas ($4,180)',
    record: 'exc-2',
    before: 'Unmapped',
    after: '6100 — Utilities (suggested)',
    reason: 'Vendor history + memo pattern',
    outcome: 'Suggestion pending review',
  },
  {
    id: 'audit-seed-6',
    time: '10:07 AM',
    actor: 'CloFast AI',
    actorType: 'AI',
    action: 'Suggested GL 6300 for Bright Social Media Co. ($860)',
    record: 'exc-3',
    before: 'Unmapped',
    after: '6300 — Marketing (suggested)',
    reason: 'Vendor history + memo pattern',
    outcome: 'Suggestion pending review',
  },
  {
    id: 'audit-seed-7',
    time: '10:08 AM',
    actor: 'CloFast AI',
    actorType: 'AI',
    action: 'Suggested GL 6400 for Franchise Brand Fees Q3 ($9,240)',
    record: 'exc-4',
    before: 'Unmapped',
    after: '6400 — Royalties & Fees (suggested)',
    reason: 'Vendor history + memo pattern',
    outcome: 'Suggestion pending review',
  },
  {
    id: 'audit-seed-8',
    time: '10:09 AM',
    actor: 'CloFast AI',
    actorType: 'AI',
    action: 'Suggested GL 6200 for Ridgeline Pest Control ($340)',
    record: 'exc-5',
    before: 'Unmapped',
    after: '6200 — Repairs & Maintenance (suggested)',
    reason: 'Low-confidence vendor match',
    outcome: 'Suggestion pending review',
  },
  {
    id: 'audit-seed-9',
    time: '10:10 AM',
    actor: 'CloFast AI',
    actorType: 'AI',
    action: 'Flagged Unknown Vendor — Ref 88213 ($1,120) as unmatched',
    record: 'exc-6',
    before: 'Unmapped',
    after: 'Unmatched — no rule applied',
    reason: 'No prior vendor history',
    outcome: 'Needs manual classification',
  },
  {
    id: 'audit-seed-10',
    time: '10:12 AM',
    actor: 'CloFast System',
    actorType: 'System',
    action: 'Generated draft P&L for August',
    record: 'August Monthly Financial Review',
    before: null,
    after: 'Draft P&L generated',
    reason: null,
    outcome: 'Needs Review',
  },
];

// ---------------------------------------------------------------------------
// Outputs
// ---------------------------------------------------------------------------
export const OUTPUTS = [
  {
    id: 'out-pnl',
    name: 'Report_P&L.xlsx',
    type: 'spreadsheet',
    version: 'Version 1 · Run output',
    columns: ['Line', 'Amount'],
    rowsFrom: 'pnl',
  },
  {
    id: 'out-tb',
    name: 'Proposed_Trial_Balance.xlsx',
    type: 'spreadsheet',
    version: 'Version 1 · Run output',
    columns: ['Account', 'Debit', 'Credit'],
    rowsFrom: 'tb',
  },
  {
    id: 'out-exceptions',
    name: 'Exception_Review.xlsx',
    type: 'spreadsheet',
    version: 'Version 1 · Run output',
    columns: ['Vendor', 'Amount', 'Suggested GL', 'Status'],
    rowsFrom: 'exceptions',
  },
  {
    id: 'out-analysis',
    name: 'Analysis_Pack.xlsx',
    type: 'spreadsheet',
    version: 'Version 1 · Run output',
    columns: ['Metric', 'August', 'July', 'Change'],
    rowsFrom: 'analysis',
  },
  {
    id: 'out-summary',
    name: 'Management_Summary.pdf',
    type: 'document',
    version: 'Version 1 · Run output',
    columns: ['Summary'],
    rowsFrom: 'summary',
  },
];

// ---------------------------------------------------------------------------
// Studio modules
// ---------------------------------------------------------------------------
export const STUDIO_MODULES = [
  { id: 'overview', title: 'Overview', subtitle: 'Run summary', tone: 'purple' },
  { id: 'workbook', title: 'Workbook', subtitle: 'Working transactions', tone: 'blue' },
  { id: 'pnl', title: 'P&L', subtitle: 'Profit & loss', tone: 'green' },
  { id: 'trialBalance', title: 'Proposed Trial Balance', subtitle: 'GL balances', tone: 'amber' },
  { id: 'analytics', title: 'Analytics & Charts', subtitle: 'Trends & drivers', tone: 'blue' },
  { id: 'exceptions', title: 'Exceptions & Approvals', subtitle: 'Needs review', tone: 'amber' },
  { id: 'auditTrail', title: 'Audit Trail', subtitle: 'Full activity log', tone: 'green' },
];

export const GL_CODE_TO_NAME = Object.fromEntries(GL_ACCOUNTS.map((a) => [a.code, a.name]));

// ---------------------------------------------------------------------------
// Financial state semantics helper — used by Workbook + Exceptions so both
// surfaces describe the same underlying state the same way (System Generated /
// AI Suggested / User Modified / Approved / Rejected / Needs Review).
// ---------------------------------------------------------------------------
export function describeMappingState(exception) {
  if (!exception) return { label: null, status: 'System Generated' };
  if (exception.status === 'Approved') {
    return {
      label: exception.finalMapping,
      status: exception.modifiedBy ? 'User Modified' : 'Approved',
    };
  }
  if (exception.status === 'Rejected') {
    return { label: 'Rejected', status: 'Rejected' };
  }
  if (exception.aiSuggestionCode) {
    return {
      label: `${exception.aiSuggestionCode} — ${GL_CODE_TO_NAME[exception.aiSuggestionCode]}`,
      status: 'AI Suggested',
    };
  }
  return { label: 'Unmatched', status: 'Needs Review' };
}

// ---------------------------------------------------------------------------
// Agent Platform — represented agents in the Agent Hub / Agent Rail
// ---------------------------------------------------------------------------
export const AGENTS = [
  {
    id: 'financial-intelligence',
    name: 'Financial Intelligence',
    tagline: 'Transforms sources into financial analysis, reports, evidence and exceptions.',
    description:
      'Reads bank, POS and accounting sources plus approved upstream outputs, applies mapping rules, detects exceptions, and produces P&L, Trial Balance, evidence and management intelligence.',
    status: 'Active',
    available: true,
  },
  {
    id: 'reconciliation',
    name: 'Reconciliation',
    tagline: 'Matches POS, third-party and bank records and produces reconciliation outputs.',
    description:
      'Handles POS ↔ third-party ↔ bank reconciliation workflows. Approved reconciliation outputs become available to Financial Intelligence as Agent Outputs.',
    status: 'Available',
    available: true,
  },
  {
    id: 'insurance',
    name: 'Insurance',
    tagline: 'Coming soon.',
    description: 'Insurance claim and policy intelligence. Not yet available in this prototype.',
    status: 'Coming Soon',
    available: false,
  },
];

// ---------------------------------------------------------------------------
// Sources → Templates — structured, reusable starting workflows. Selecting one
// prepares (does not run) the Ask composer via the existing SUBMIT_REQUEST /
// buildWorkflow deterministic logic.
// ---------------------------------------------------------------------------
export const TEMPLATES = [
  {
    id: 'tpl-bank-pnl',
    name: 'Bank to P&L',
    goal: 'Turn a raw bank statement into a validated, GL-mapped P&L.',
    requiredSources: ['Bank Statement', 'Approved Chart of Accounts', 'Mapping Rules'],
    human: ['Confirms source selection.', 'Reviews low-confidence mappings.', 'Approves the final P&L.'],
    agent: [
      'Validate and normalize the bank statement.',
      'Apply approved mapping rules.',
      'Validate against the Chart of Accounts.',
      'Generate the P&L.',
    ],
    steps: ['Validate sources', 'Normalize transactions', 'Apply mapping rules', 'Validate GL mappings', 'Generate P&L'],
    outputs: ['P&L', 'Exception Review', 'Audit Record'],
    requestText: 'Generate the P&L from the bank statement and validate all mappings.',
  },
  {
    id: 'tpl-monthly-review',
    name: 'Monthly Financial Review',
    goal: 'Generate the full monthly financial report and investigate margin movement.',
    requiredSources: ['Bank Statement', 'Approved Chart of Accounts', 'Mapping Rules', 'Reconciliation outputs'],
    human: ['Confirms the reporting period.', 'Reviews flagged exceptions.', 'Approves the P&L for distribution.'],
    agent: [
      'Validate sources.',
      'Apply mappings and detect exceptions.',
      'Generate P&L and Trial Balance.',
      'Explain material changes versus the prior period.',
    ],
    steps: ['Validate sources', 'Apply mapping rules', 'Detect exceptions', 'Generate P&L', 'Compare against prior period'],
    outputs: ['P&L', 'Proposed Trial Balance', 'Exception Review', 'Management Summary'],
    requestText: DEMO_REQUEST,
  },
  {
    id: 'tpl-expense-intel',
    name: 'Expense Intelligence',
    goal: 'Identify and rank the largest expense movements this period.',
    requiredSources: ['Bank Statement', 'Approved Chart of Accounts'],
    human: ['Confirms the comparison period.', 'Reviews the ranked drivers.'],
    agent: ['Normalize transactions.', 'Group by expense category.', 'Rank categories by period-over-period movement.'],
    steps: ['Validate sources', 'Normalize transactions', 'Rank expense categories by movement'],
    outputs: ['Analysis Pack', 'Management Summary'],
    requestText: 'Rank the largest expense changes this month and explain what is driving them.',
  },
  {
    id: 'tpl-multi-store',
    name: 'Multi-Store Performance',
    goal: 'Compare revenue, expense and margin performance across stores.',
    requiredSources: ['Bank Statement', 'Q2 Store Master List', 'Approved Chart of Accounts'],
    human: ['Selects the stores to compare.', 'Reviews the comparison output.'],
    agent: ['Group transactions by store.', 'Calculate comparable KPIs.', 'Compare margins across stores.'],
    steps: ['Validate sources', 'Group data by store', 'Calculate comparable KPIs', 'Compare margins'],
    outputs: ['Store Comparison', 'Management Summary'],
    requestText: 'Compare DD13 and DD14 performance this month.',
  },
  {
    id: 'tpl-coa-review',
    name: 'COA Mapping Review',
    goal: 'Review exception mappings against the approved Chart of Accounts.',
    requiredSources: ['Approved Chart of Accounts', 'Mapping Rules'],
    human: ['Reviews each flagged mapping.', 'Approves, remaps or rejects suggestions.', 'Creates new rules where appropriate.'],
    agent: [
      'Validate mappings against the COA.',
      'Surface low-confidence or unmatched items.',
      'Suggest mappings with supporting evidence.',
    ],
    steps: ['Validate GL mappings against COA', 'Detect exceptions', 'Prioritize items requiring manual review'],
    outputs: ['Exception Review', 'Audit Record'],
    requestText: 'Review exceptions and validate mappings against the Chart of Accounts.',
  },
  {
    id: 'tpl-settlement-margin',
    name: 'Settlement & Margin Review',
    goal: 'Build financial outputs and investigate material margin movement.',
    requiredSources: ['Bank Statement', 'Approved Chart of Accounts', 'Mapping Rules', 'relevant Reconciliation outputs'],
    human: ['Controls source selection and objective.', 'Reviews material exceptions.', 'Edits mappings where needed.', 'Approves important changes.'],
    agent: [
      'Validate sources.',
      'Normalize transactions.',
      'Apply approved rules.',
      'Validate COA.',
      'Detect exceptions.',
      'Generate financial outputs.',
      'Investigate margin movement with evidence.',
    ],
    steps: [
      'Validate sources',
      'Normalize transactions',
      'Apply mapping rules',
      'Validate COA',
      'Detect exceptions',
      'Generate P&L',
      'Investigate margin drivers',
    ],
    outputs: ['P&L', 'Proposed Trial Balance', 'Exceptions', 'Management Summary', 'Audit Record'],
    requestText: 'Generate financial outputs and investigate why margin moved, using the settlement reconciliation output.',
  },
  {
    id: 'tpl-exception-investigation',
    name: 'Exception Investigation',
    goal: 'Prioritize and investigate transactions requiring manual review.',
    requiredSources: ['Bank Statement', 'Mapping Rules', 'Reconciliation Exception Output'],
    human: ['Reviews prioritized exceptions.', 'Approves, remaps or rejects each item.'],
    agent: ['Detect exceptions.', 'Score confidence.', 'Prioritize items requiring manual review with supporting evidence.'],
    steps: ['Detect exceptions', 'Prioritize items requiring manual review'],
    outputs: ['Exception Review', 'Audit Record'],
    requestText: 'Investigate transactions requiring manual review and explain why each was flagged.',
  },
  {
    id: 'tpl-tb-exploration',
    name: 'Trial Balance Exploration',
    goal: 'Generate and explore the proposed Trial Balance.',
    requiredSources: ['Approved Chart of Accounts', 'Bank Statement', 'Mapping Rules'],
    human: ['Reviews proposed balances.', 'Approves for distribution.'],
    agent: ['Apply mappings.', 'Validate COA.', 'Generate the proposed Trial Balance.'],
    steps: ['Apply mapping rules', 'Validate GL mappings against COA', 'Generate proposed Trial Balance'],
    outputs: ['Proposed Trial Balance', 'Audit Record'],
    requestText: 'Generate the proposed Trial Balance and validate GL balances.',
  },
  {
    id: 'tpl-mgmt-report',
    name: 'Management Report Builder',
    goal: 'Build an executive-ready management summary.',
    requiredSources: ['Bank Statement', 'Approved Chart of Accounts', 'Mapping Rules'],
    human: ['Confirms the reporting period and audience.', 'Approves the summary for distribution.'],
    agent: ['Generate the P&L.', 'Identify key financial drivers.', 'Draft an executive management summary.'],
    steps: ['Generate P&L', 'Identify key financial drivers', 'Draft management summary'],
    outputs: ['Management Summary (Executive)', 'P&L'],
    requestText: 'Create the August management summary for the executive team.',
  },
];

// ---------------------------------------------------------------------------
// Workbook — General Ledger sheet. Rows with an exceptionId derive their GL
// mapping live from the matching entry in `exceptions` state (see
// describeMappingState) so Exceptions and Workbook stay connected views of the
// same underlying financial state, per the correction-paths requirement.
// ---------------------------------------------------------------------------
export const WORKBOOK_LEDGER_ROWS = [
  { id: 'ledger-1', date: '08/03/2026', vendor: 'CoolAir Systems', memo: 'HVAC service call', amount: -2400, exceptionId: 'exc-1', gl: null },
  { id: 'ledger-2', date: '08/03/2026', vendor: 'Square Inc', memo: 'Daily deposit', amount: 14208.44, exceptionId: null, gl: '4000' },
  { id: 'ledger-3', date: '08/05/2026', vendor: 'Metro Electric & Gas', memo: 'Monthly utility billing', amount: -4180, exceptionId: 'exc-2', gl: null },
  { id: 'ledger-4', date: '08/06/2026', vendor: 'DoorDash', memo: 'Delivery commission — Aug wk1', amount: -8420, exceptionId: null, gl: null },
  { id: 'ledger-5', date: '08/08/2026', vendor: 'Bright Social Media Co.', memo: 'Aug ad spend — social', amount: -860, exceptionId: 'exc-3', gl: null },
  { id: 'ledger-6', date: '08/09/2026', vendor: 'Ridgeline Pest Control', memo: 'Monthly service', amount: -340, exceptionId: 'exc-5', gl: null },
  { id: 'ledger-7', date: '08/10/2026', vendor: 'Franchise Brand Fees Q3', memo: 'Quarterly royalty & brand fee', amount: -9240, exceptionId: 'exc-4', gl: null },
  { id: 'ledger-8', date: '08/14/2026', vendor: 'Metro Foods Supply', memo: 'Weekly food order', amount: -21400, exceptionId: null, gl: null },
];

// Supporting schedule for the Workbook "Supporting Schedules" tab — reuses the
// same Repairs & Maintenance evidence data shown in the Evidence drawer.
export const SUPPORTING_SCHEDULE = EVIDENCE_LIBRARY['repairs-maintenance'].contributingTransactions;
