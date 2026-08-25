const API_PREFIX = '/api/v1';

async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_PREFIX}${path}`, options);
  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const payload = await response.json();
      message = payload?.detail || payload?.message || message;
    } catch {
      // Keep fallback.
    }
    throw new Error(message);
  }
  return response.json();
}

export async function processFinanceSources({ bankStatementId, chartOfAccountsId, mappingRulesId }) {
  return apiRequest('/finance/process', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      bank_statement_id: bankStatementId,
      chart_of_accounts_id: chartOfAccountsId,
      mapping_rules_id: mappingRulesId,
    }),
  });
}

export function financeExceptionToUi(exception) {
  return {
    id: exception.id,
    date: exception.date || '—',
    vendor: exception.payee || 'Unidentified transaction',
    amount: Number(exception.amount || 0),
    currentMapping: 'Unmapped',
    aiSuggestionCode: null,
    confidence: 0,
    status: 'Needs Review',
    memo: exception.memo || '—',
    store: exception.store || '—',
    evidence: [
      exception.detail,
      ...(exception.candidate_rules?.length
        ? [`Candidate rules: ${exception.candidate_rules.join(', ')}`]
        : []),
      `Deterministic reason: ${exception.reason}`,
    ],
    source: 'real-v5b',
    deterministicReason: exception.reason,
    rowNumber: exception.row_number,
  };
}
