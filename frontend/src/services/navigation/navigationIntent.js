// Deterministic natural-language navigation. Runs BEFORE any Ollama call so
// obvious "open X" / "show X" requests switch the workspace instantly with no
// network round-trip and no risk of an LLM mis-navigating the app.
const MODULE_KEYWORDS = [
  { mode: 'pnl', label: 'P&L', patterns: ['p&l', 'p & l', 'profit and loss', 'profit & loss'] },
  { mode: 'workbook', label: 'Workbook', patterns: ['workbook'] },
  { mode: 'exceptions', label: 'Exceptions & Approvals', patterns: ['exception', 'exceptions'] },
  { mode: 'trialBalance', label: 'Proposed Trial Balance', patterns: ['trial balance'] },
  { mode: 'analytics', label: 'Analytics', patterns: ['analytics', 'chart', 'charts'] },
  { mode: 'cashFlow', label: 'Cash Flow', patterns: ['cash flow', 'cash movement'] },
  { mode: 'forecastRisk', label: 'Forecast & Risk', patterns: ['forecast', 'liquidity risk', 'risk outlook'] },
  { mode: '__flow__', label: 'Agent Flow', patterns: ['agent flow', 'workflow steps'] },
  { mode: 'auditTrail', label: 'Audit Trail', patterns: ['audit', 'audit trail'] },
  { mode: 'overview', label: 'Overview', patterns: ['overview', 'summary view'] },
];

const NAV_VERBS = ['show', 'open', 'go to', 'take me to', 'navigate to', 'switch to', 'view'];

// Matches things like "show me the P&L", "open exceptions", "go to workbook".
// Deliberately conservative: requires a nav verb AND a module keyword, so a
// genuine financial question like "what's driving the P&L this month" isn't
// misclassified as navigation.
export function matchNavigationIntent(rawText) {
  const text = (rawText || '').toLowerCase().trim();
  if (!text) return null;

  const hasNavVerb = NAV_VERBS.some((verb) => text.includes(verb));
  if (!hasNavVerb) return null;

  for (const module of MODULE_KEYWORDS) {
    if (module.patterns.some((pattern) => text.includes(pattern))) {
      return { mode: module.mode, label: module.label };
    }
  }
  return null;
}
