export const TEMPLATE_CATEGORIES = [
  { id: 'pnl', label: 'P&L', description: 'Profitability, margin and cost-driver analysis.' },
  { id: 'trial-balance', label: 'Proposed Trial Balance', description: 'Validated debit, credit and account-balance preparation.' },
  { id: 'cash-flow', label: 'Cash Flow', description: 'Bank movement, operating cash and liquidity review.' },
  { id: 'financial-review', label: 'Financial Review', description: 'Complete period-close review with governed outputs.' },
  { id: 'store-comparison', label: 'Store Comparison', description: 'Comparable store ranking and driver analysis.' },
  { id: 'exception-review', label: 'Exception Review', description: 'Evidence-led mapping and reconciliation investigation.' },
  { id: 'forecast-risk', label: 'Forecast and Risk', description: 'Forward-looking cash, threshold and anomaly review.' },
  { id: 'audit-evidence', label: 'Audit and Evidence', description: 'Traceability, approvals and supporting evidence packages.' },
];

function workflow({ id, category, name, question, sources, outputs, estimate, availability = 'Available', steps, requestText }) {
  return {
    id,
    category,
    name,
    goal: question,
    question,
    requiredSources: sources,
    outputs,
    estimatedWorkflow: estimate,
    availability,
    steps,
    requestText,
    approvalRequired: true,
    human: ['Confirm the requested scope and reporting period.', 'Review material exceptions and evidence.', 'Approve material outputs before publishing.'],
    agent: ['Resolve available sources from the request.', 'Apply approved rules and calculations.', 'Explain material findings and recommended follow-up.'],
  };
}

export const ALL_FINANCE_TEMPLATES = [
  workflow({ id: 'profitability-margin-review', category: 'pnl', name: 'Profitability & Margin Review', question: 'Why did profit or margin change, and which drivers matter most?', sources: ['Current and prior P&L', 'Transaction detail', 'Store master'], outputs: ['P&L', 'Margin Driver Analysis', 'Financial Explanation'], estimate: '8 steps · Finance review', steps: ['Validate comparable periods', 'Calculate margin movement', 'Rank revenue and cost drivers', 'Trace supporting transactions', 'Prepare explanation'], requestText: 'Explain the largest profitability and margin changes for this period.' }),
  workflow({ id: 'proposed-trial-balance', category: 'trial-balance', name: 'Proposed Trial Balance Preparation', question: 'Do validated debit and credit balances reconcile, and what remains provisional?', sources: ['Validated ledger', 'Chart of Accounts', 'Opening balances'], outputs: ['Proposed Trial Balance', 'Balance Check', 'Unresolved Accounts'], estimate: '7 deterministic steps · Finance approval', steps: ['Load validated ledger', 'Resolve active accounts', 'Calculate debit and credit balances', 'Check balance', 'Route unresolved accounts for approval'], requestText: 'Prepare a proposed Trial Balance and flag unresolved or imbalanced accounts.' }),
  workflow({ id: 'cash-liquidity-review', category: 'cash-flow', name: 'Cash & Liquidity Review', question: 'Where did cash move, and is near-term liquidity under pressure?', sources: ['Bank data', 'Open liabilities', 'Settlement timing'], outputs: ['Cash Flow', 'Liquidity Summary', 'Cash Movement Evidence'], estimate: '9 steps · Finance review', steps: ['Resolve bank sources', 'Calculate inflows and outflows', 'Separate bank movement from profit', 'Assess liquidity', 'Prepare evidence-backed summary'], requestText: 'Review cash movement and highlight near-term liquidity pressure.' }),
  workflow({ id: 'monthly-financial-review', category: 'financial-review', name: 'Monthly Financial Review', question: 'What changed this month, what needs review, and which outputs are ready?', sources: ['Bank data', 'Accounting setup / COA', 'Mapping rules', 'Reconciliation output'], outputs: ['Cash Flow', 'P&L', 'Proposed Trial Balance', 'Analytics', 'Exceptions'], estimate: '13 steps · Finance review if exceptions exist', steps: ['Resolve period and sources', 'Apply rules and validate COA', 'Generate financial statements', 'Analyze movements', 'Review exceptions and approve'], requestText: 'Analyze this month, prepare the core financial outputs, and explain the material changes.' }),
  workflow({ id: 'store-performance-review', category: 'store-comparison', name: 'Store Performance Review', question: 'Which stores are strengthening or weakening performance, and why?', sources: ['Store-level financials', 'Store master', 'Prior period'], outputs: ['Store Comparison', 'Performance Ranking', 'Driver Analysis'], estimate: '8 steps · Finance review', steps: ['Build comparable store view', 'Calculate KPIs', 'Rank stores', 'Trace outlier drivers', 'Prepare actions'], requestText: 'Compare Store 14 with the prior month and explain the main changes.' }),
  workflow({ id: 'reconciliation-leakage-review', category: 'exception-review', name: 'Reconciliation Leakage Review', question: 'Are missing settlements, fees or variances reducing recognized cash or revenue?', sources: ['Approved reconciliation results', 'Bank settlements', 'POS records'], outputs: ['Leakage Analysis', 'Missing Settlements', 'Exception Review'], estimate: '10 steps · Finance approval', steps: ['Load reconciliation output', 'Validate settlement links', 'Identify leakage', 'Measure financial impact', 'Route exceptions for review'], requestText: 'Review reconciliation leakage, missing settlements and unusual fees.' }),
  workflow({ id: 'forecast-risk-review', category: 'forecast-risk', name: 'Forecast & Risk Review', question: 'What is likely to happen next, and where should Finance investigate?', sources: ['Cash history', 'Open liabilities', 'Settlement timing', 'Operating thresholds'], outputs: ['Cash Forecast', 'Risk Warnings', 'Anomaly Review'], estimate: '10 steps · Preview model · Finance review', availability: 'Preview', steps: ['Resolve forecast horizon', 'Build cash baseline', 'Calculate forecast range', 'Detect anomalies and threshold risk', 'Prepare recommended investigation'], requestText: 'Forecast Store 14 cash for the next 30 days and identify liquidity risk.' }),
  workflow({ id: 'audit-evidence-package', category: 'audit-evidence', name: 'Audit & Evidence Package', question: 'Can Finance trace every material output to its sources, rules and approvals?', sources: ['Run outputs', 'Evidence links', 'Audit events', 'Approval records'], outputs: ['Audit Trail', 'Evidence Index', 'Approval Summary'], estimate: '6 steps · No calculation changes', steps: ['Collect run outputs', 'Link sources and rules', 'Compile approval events', 'Identify traceability gaps', 'Prepare evidence package'], requestText: 'Prepare an audit and evidence package for the current financial review.' }),
];

export function templatesForCategory(categoryId) {
  return ALL_FINANCE_TEMPLATES.filter((template) => template.category === categoryId);
}

export function buildTemplateRoadmap(template) {
  const steps = template?.steps || [];
  const groupCount = Math.min(4, Math.max(3, Math.ceil(steps.length / 2)));
  const titles = ['Understand & Resolve', 'Prepare & Validate', 'Analyze & Explain', 'Review & Output'];
  const descriptions = ['Interpret the business question and resolve trusted sources.', 'Prepare data, apply approved rules and validate configuration.', 'Generate outputs and investigate material movement.', 'Complete Finance review and prepare governed artifacts.'];
  const groups = Array.from({ length: groupCount }, (_, index) => ({ id: `main-${String.fromCharCode(65 + index)}`, code: `Main ${String.fromCharCode(65 + index)}`, title: titles[index], description: descriptions[index], steps: [] }));

  steps.forEach((step, index) => {
    const groupIndex = Math.min(groups.length - 1, Math.floor((index * groups.length) / Math.max(1, steps.length)));
    const group = groups[groupIndex];
    group.steps.push({ id: `${group.id}-${group.steps.length + 1}`, code: `${String.fromCharCode(65 + groupIndex)}${group.steps.length + 1}`, label: step, type: /review|approve/i.test(step) ? 'Human Review' : /detect|investigate|explain|rank|forecast/i.test(step) ? 'AI Assisted' : /map|rule|classif/i.test(step) ? 'Rules Engine' : 'Deterministic', optional: /compare|investigate|explain|summary|actions/i.test(step) });
  });

  if (!groups.at(-1).steps.some((step) => /review|approve/i.test(step.label))) {
    groups.at(-1).steps.push({ id: `${groups.at(-1).id}-review`, code: `${String.fromCharCode(65 + groups.length - 1)}${groups.at(-1).steps.length + 1}`, label: 'Finance review and approve material outputs', type: 'Human Review', optional: false });
  }
  return groups;
}
