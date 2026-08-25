import { useState, useMemo } from 'react';
import { useWorkspace } from '../../state/WorkspaceContext.jsx';
import { GL_ACCOUNTS, GL_CODE_TO_NAME, formatCurrency } from '../../data/mockData.js';
import StatusChip from '../shared/StatusChip.jsx';
import Button from '../shared/Button.jsx';
import EmptyState from '../shared/EmptyState.jsx';
import CreateRuleModal from './CreateRuleModal.jsx';
import RejectReasonModal from './RejectReasonModal.jsx';
import { SparkleIcon } from '../shared/icons.jsx';
import Modal from '../shared/Modal.jsx';

function applyFilters(exceptions, activeFilters) {
  const storeFilter = activeFilters.find((f) => f.fieldId === 'store');
  const statusFilter = activeFilters.find((f) => f.fieldId === 'exceptionStatus');
  return exceptions.filter((exception) => {
    if (storeFilter && exception.store !== storeFilter.value) return false;
    if (statusFilter && exception.status !== statusFilter.value) return false;
    return true;
  });
}

const PRIORITY_WEIGHT = { Critical: 4, High: 3, Medium: 2, Low: 1 };

function prioritize(exceptions, sort) {
  return [...exceptions].sort((a, b) => {
    if (sort === 'amount') return Math.abs(b.amount) - Math.abs(a.amount);
    if (sort === 'confidence') return a.confidence - b.confidence;
    if (sort === 'age') return (b.ageDays || 0) - (a.ageDays || 0);
    return (PRIORITY_WEIGHT[b.priority] || 0) - (PRIORITY_WEIGHT[a.priority] || 0) || Math.abs(b.amount) - Math.abs(a.amount) || a.confidence - b.confidence;
  });
}

export default function ExceptionsView() {
  const { state, dispatch } = useWorkspace();
  const [remapCode, setRemapCode] = useState(GL_ACCOUNTS[0].code);
  const [rejectTarget, setRejectTarget] = useState(null);
  const canAct = state.roleView === 'Finance';

  const filtered = useMemo(() => {
    const searched = applyFilters(state.exceptions, state.activeFilters).filter((item) => `${item.vendor} ${item.memo} ${item.store} ${item.issueType}`.toLowerCase().includes(state.exceptionSearch.toLowerCase()));
    return prioritize(searched, state.exceptionSort);
  }, [state.exceptions, state.activeFilters, state.exceptionSearch, state.exceptionSort]);
  const selected = state.exceptions.find((e) => e.id === state.selectedExceptionId) || filtered[0] || null;

  function selectException(id) {
    dispatch({ type: 'SELECT_EXCEPTION', exceptionId: id });
  }

  const needsReview = state.exceptions.filter((e) => e.status === 'Needs Review').length;
  const aiSuggested = state.exceptions.filter((e) => e.aiSuggestionCode).length;
  const reviewed = state.exceptions.filter((e) => e.status !== 'Needs Review').length;
  const selectedBatch = state.exceptions.filter((item) => state.selectedExceptionIds.includes(item.id));
  const selectedIndex = selected ? filtered.findIndex((item) => item.id === selected.id) : -1;

  function moveSelection(direction) {
    if (!filtered.length) return;
    const next = Math.min(filtered.length - 1, Math.max(0, selectedIndex + direction));
    selectException(filtered[next].id);
  }

  return (
    <div className="fi-center-view fi-exceptions-view">
      <div className="fi-overview-view__head">
        <span className="fi-eyebrow">Exceptions &amp; Approvals</span>
        <h1>Exception review</h1>
      </div>

      <div className="fi-summary-chips">
        <span className="fi-summary-chip">{state.exceptions.length} Total</span>
        <span className="fi-summary-chip">{aiSuggested} AI Suggested</span>
        <span className="fi-summary-chip fi-summary-chip--amber">{needsReview} Needs Review</span>
        <span className="fi-summary-chip">{reviewed} of {state.exceptions.length} reviewed</span>
      </div>

      <div className="cf-v23-exception-toolbar">
        <label><span className="fi-visually-hidden">Search exceptions</span><input type="search" placeholder="Search vendor, memo or issue" value={state.exceptionSearch} onChange={(event) => dispatch({ type: 'SET_EXCEPTION_SEARCH', value: event.target.value })} /></label>
        <label><span>Sort</span><select value={state.exceptionSort} onChange={(event) => dispatch({ type: 'SET_EXCEPTION_SORT', value: event.target.value })}><option value="priority">Priority</option><option value="amount">Financial impact</option><option value="confidence">Lowest confidence</option><option value="age">Oldest unresolved</option></select></label>
        <div><Button size="sm" variant="secondary" disabled={!selectedBatch.length} onClick={() => dispatch({ type: 'OPEN_EXCEPTION_BATCH', action: 'assign' })}>Assign for review</Button><Button size="sm" variant="secondary" disabled={!selectedBatch.length || selectedBatch.some((item) => item.confidence < 85)} onClick={() => dispatch({ type: 'OPEN_EXCEPTION_BATCH', action: 'approve' })}>Approve matches</Button><Button size="sm" variant="ghost" disabled={!selectedBatch.length} onClick={() => dispatch({ type: 'CLEAR_EXCEPTION_SELECTION' })}>Clear</Button></div>
      </div>
      <p className="cf-v23-exception-help">Batch selection is limited to unresolved items with the same proposed mapping. Approvals are never automatic.</p>
      {state.lastBatchUndo ? <div className="cf-v23-undo" role="status"><span>Batch decision applied in this frontend session.</span><Button size="sm" variant="secondary" onClick={() => dispatch({ type: 'UNDO_EXCEPTION_BATCH' })}>Undo</Button></div> : null}

      {!canAct ? (
        <p className="fi-role-note">
          Viewing as {state.roleView}. Switch to Finance view to approve, remap, reject or create rules.
        </p>
      ) : null}

      <div className="fi-exceptions-layout">
        <div className="fi-table-scroll">
          <table className="fi-table fi-table--compact fi-table--selectable">
            <thead>
              <tr>
                <th><span className="fi-visually-hidden">Select</span></th>
                <th>Priority</th>
                <th>Date</th>
                <th>Vendor</th>
                <th>Amount</th>
                <th>Current GL</th>
                <th>AI Suggestion</th>
                <th>Confidence</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((exception) => (
                <tr
                  key={exception.id}
                  className={selected?.id === exception.id ? 'is-selected' : ''}
                  onClick={() => selectException(exception.id)}
                >
                  <td onClick={(event) => event.stopPropagation()}><input type="checkbox" aria-label={`Select ${exception.vendor} for compatible batch review`} disabled={exception.status !== 'Needs Review'} checked={state.selectedExceptionIds.includes(exception.id)} onChange={() => dispatch({ type: 'TOGGLE_EXCEPTION_SELECTION', exceptionId: exception.id })} /></td>
                  <td><span className={`cf-v23-priority is-${(exception.priority || 'medium').toLowerCase()}`}>{exception.priority || 'Medium'}</span><small>{exception.financialImpact || 'Medium'} impact</small></td>
                  <td>{exception.date}</td>
                  <td>{exception.vendor}</td>
                  <td>{formatCurrency(exception.amount)}</td>
                  <td>{exception.currentMapping}</td>
                  <td>
                    {exception.aiSuggestionCode
                      ? `${exception.aiSuggestionCode} — ${GL_CODE_TO_NAME[exception.aiSuggestionCode]}`
                      : 'Unmatched'}
                  </td>
                  <td>{exception.confidence}%</td>
                  <td>
                    <StatusChip status={exception.status} />
                  </td>
                </tr>
              ))}
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9}>
                    <EmptyState title="No exceptions match the active filters." />
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>

        {selected ? (
          <aside className="fi-exception-detail">
            <header>
              <h3>{selected.vendor}</h3>
              <StatusChip status={selected.status} />
            </header>
            <div className="cf-v23-exception-nav"><Button size="sm" variant="ghost" disabled={selectedIndex <= 0} onClick={() => moveSelection(-1)}>Previous</Button><span>{selectedIndex + 1} of {filtered.length}</span><Button size="sm" variant="ghost" disabled={selectedIndex < 0 || selectedIndex >= filtered.length - 1} onClick={() => moveSelection(1)}>Next</Button></div>
            <dl className="fi-detail-list">
              <div>
                <dt>Amount</dt>
                <dd>{formatCurrency(selected.amount)}</dd>
              </div>
              <div>
                <dt>Memo</dt>
                <dd>{selected.memo}</dd>
              </div>
              <div>
                <dt>Store</dt>
                <dd>{selected.store}</dd>
              </div>
              <div><dt>Review priority</dt><dd>{selected.priority} · {selected.financialImpact} financial impact</dd></div>
              <div><dt>Age</dt><dd>{selected.ageDays} days</dd></div>
              <div>
                <dt>Current mapping</dt>
                <dd>{selected.currentMapping}</dd>
              </div>
            </dl>

            <div className="fi-suggested-mapping">
              <span className="fi-eyebrow">Suggested Mapping</span>
              <strong>
                {selected.aiSuggestionCode
                  ? `${selected.aiSuggestionCode} — ${GL_CODE_TO_NAME[selected.aiSuggestionCode]}`
                  : 'No confident match'}
              </strong>
              <span className="fi-eyebrow">AI confidence</span>
              <strong>{selected.confidence}%</strong>
            </div>

            <h4 className="fi-evidence-subhead">Evidence</h4>
            <ul className="fi-evidence-list">
              {selected.evidence.map((line, index) => (
                <li key={index}>{line}</li>
              ))}
            </ul>
            <div className="fi-workbook-links">
              <button
                type="button"
                className="fi-link-btn"
                onClick={() => dispatch({ type: 'OPEN_EVIDENCE', kind: 'exception', key: selected.id })}
              >
                View full evidence →
              </button>
              <button
                type="button"
                className="fi-link-btn"
                onClick={() => {
                  dispatch({ type: 'SET_WORKBOOK_SHEET', sheet: 'ledger' });
                  dispatch({ type: 'SET_MODE', mode: 'workbook' });
                }}
              >
                View in Workbook →
              </button>
            </div>

            {selected.source === 'real-v5b' ? (
              <div className="fi-v5b-real-exception-note">
                <strong>Exception from uploaded source data</strong>
                <span>This item came from the Bank → Rules → COA workflow. Review details are available here; connected approval actions are not enabled for this item.</span>
              </div>
            ) : null}

            {selected.status !== 'Needs Review' ? (
              <div className="fi-resolution-note">
                <strong>
                  {selected.status === 'Approved'
                    ? `${selected.modifiedBy ? 'User Modified' : 'Approved by Finance Reviewer'}`
                    : 'Rejected'}
                </strong>
                <span>{selected.reviewedAt}</span>
                {selected.rejectReason ? <p>Reason: {selected.rejectReason}</p> : null}
                {selected.finalMapping ? <p>Final mapping: {selected.finalMapping}</p> : null}
              </div>
            ) : null}

            {canAct && selected.status === 'Needs Review' && selected.source !== 'real-v5b' ? (
              <div className="fi-exception-actions">
                <Button variant="primary" onClick={() => dispatch({ type: 'APPROVE_EXCEPTION', exceptionId: selected.id })}>
                  Approve
                </Button>
                <div className="fi-remap-row">
                  <select value={remapCode} onChange={(event) => setRemapCode(event.target.value)} aria-label="Remap to GL account">
                    {GL_ACCOUNTS.map((account) => (
                      <option key={account.code} value={account.code}>
                        {account.code} — {account.name}
                      </option>
                    ))}
                  </select>
                  <Button
                    variant="secondary"
                    onClick={() => dispatch({ type: 'REMAP_EXCEPTION', exceptionId: selected.id, code: remapCode })}
                  >
                    Edit / Remap
                  </Button>
                </div>
                <Button variant="ghost" onClick={() => setRejectTarget(selected)}>
                  Reject
                </Button>
                <Button variant="ghost" onClick={() => dispatch({ type: 'OPEN_CREATE_RULE', exceptionId: selected.id })}>
                  Create Rule
                </Button>
                <Button
                  variant="ghost"
                  icon={<SparkleIcon width={14} height={14} />}
                  onClick={() =>
                    dispatch({
                      type: 'ASK_AI',
                      question: `Ask AI about ${selected.vendor}`,
                      answer: `This was flagged because ${selected.evidence[0].toLowerCase()} Confidence is ${selected.confidence}% based on vendor history and memo pattern matching.`,
                    })
                  }
                >
                  Ask AI
                </Button>
              </div>
            ) : null}
          </aside>
        ) : null}
      </div>

      <CreateRuleModal />
      {state.exceptionBatchModal ? (
        <Modal title="Confirm compatible batch decision" subtitle="Frontend review simulation" onClose={() => dispatch({ type: 'CLOSE_EXCEPTION_BATCH' })} footer={<><Button variant="ghost" onClick={() => dispatch({ type: 'CLOSE_EXCEPTION_BATCH' })}>Cancel</Button><Button variant="primary" onClick={() => dispatch({ type: 'CONFIRM_EXCEPTION_BATCH' })}>Confirm {state.exceptionBatchModal.action}</Button></>}>
          <dl className="cf-v23-batch-summary"><div><dt>Selected count</dt><dd>{selectedBatch.length}</dd></div><div><dt>Common proposed action</dt><dd>{state.exceptionBatchModal.action}</dd></div><div><dt>Financial total</dt><dd>{formatCurrency(selectedBatch.reduce((sum, item) => sum + item.amount, 0))}</dd></div><div><dt>Evidence</dt><dd>{selectedBatch.length ? `Shared mapping ${selectedBatch[0].aiSuggestionCode}; each item retains its evidence.` : '—'}</dd></div><div><dt>Excluded</dt><dd>Items with a different mapping, resolved status or insufficient evidence are excluded.</dd></div></dl>
        </Modal>
      ) : null}
      {rejectTarget ? (
        <RejectReasonModal
          exception={rejectTarget}
          onClose={() => setRejectTarget(null)}
          onConfirm={(reason) => {
            dispatch({ type: 'REJECT_EXCEPTION', exceptionId: rejectTarget.id, reason });
            setRejectTarget(null);
          }}
        />
      ) : null}
    </div>
  );
}
