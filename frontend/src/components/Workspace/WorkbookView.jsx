import { useState } from 'react';
import { useWorkspace } from '../../state/WorkspaceContext.jsx';
import {
  computePnl,
  formatCurrency,
  formatPct,
  GL_CODE_TO_NAME,
  WORKBOOK_LEDGER_ROWS,
  SUPPORTING_SCHEDULE,
  describeMappingState,
} from '../../data/mockData.js';
import StatusChip from '../shared/StatusChip.jsx';
import Button from '../shared/Button.jsx';
import WorkbookEditModal from './WorkbookEditModal.jsx';
import WorkbookChangesModal from './WorkbookChangesModal.jsx';
import { JUNE_PNL } from '../../data/v23DemoData.js';

function scopedPnl(state) {
  return state.runScope?.runId?.startsWith('JUNE-STORE14') ? JUNE_PNL : computePnl(state.reportingPeriod);
}

function scopedLedger(state) {
  if (!state.runScope?.runId?.startsWith('JUNE-STORE14')) return WORKBOOK_LEDGER_ROWS;
  return WORKBOOK_LEDGER_ROWS.map((row, index) => ({ ...row, date: `06/${String(3 + index * 3).padStart(2, '0')}/2026`, memo: row.memo.replace(/Aug/gi, 'Jun'), exceptionId: state.exceptions[index]?.id || null }));
}

const SHEETS = [
  { id: 'ledger', label: 'General Ledger' },
  { id: 'pnl', label: 'P&L' },
  { id: 'trialBalance', label: 'Proposed Trial Balance' },
  { id: 'exceptions', label: 'Exceptions' },
  { id: 'schedules', label: 'Supporting Schedules' },
  { id: 'notes', label: 'Notes / Summary' },
];

function getEdit(state, sheet, rowId, field) {
  return state.workbookEdits[`${sheet}:${rowId}:${field}`] || null;
}

function EditableCell({ canEdit, displayValue, status, onEdit }) {
  return (
    <div className="fi-editable-cell">
      {canEdit ? (
        <button type="button" className="fi-editable-cell__value" onClick={onEdit}>
          {displayValue}
        </button>
      ) : (
        <span className="fi-editable-cell__value fi-editable-cell__value--static">{displayValue}</span>
      )}
      {status ? <StatusChip status={status} /> : null}
    </div>
  );
}

function LedgerSheet({ state, dispatch, canAct, openEdit }) {
  const rows = scopedLedger(state);
  return (
    <div className="fi-table-scroll">
      <table className="fi-table fi-table--compact fi-table--selectable">
        <thead>
          <tr>
            <th>Date</th>
            <th>Vendor</th>
            <th>Memo</th>
            <th>Amount</th>
            <th>GL Mapping</th>
            <th>Notes</th>
            <th>Links</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const exception = row.exceptionId ? state.exceptions.find((e) => e.id === row.exceptionId) : null;
            const mappingState = describeMappingState(exception);
            const glEdit = getEdit(state, 'ledger', row.id, 'gl');
            const fallbackLabel = row.gl ? `${row.gl}${GL_CODE_TO_NAME[row.gl] ? ` — ${GL_CODE_TO_NAME[row.gl]}` : ''}` : null;
            const displayLabel = glEdit ? glEdit.newValue : row.exceptionId ? mappingState.label : fallbackLabel || 'Needs review';
            const displayStatus = glEdit
              ? 'User Modified'
              : row.exceptionId
              ? mappingState.status
              : row.gl
              ? 'System Generated'
              : 'Needs Review';
            const noteEdit = getEdit(state, 'ledger', row.id, 'notes');
            const isSelected = state.selectedWorkbookRow?.sheet === 'ledger' && state.selectedWorkbookRow?.rowId === row.id;

            return (
              <tr
                key={row.id}
                className={isSelected ? 'is-selected' : ''}
                onClick={() => dispatch({ type: 'SELECT_WORKBOOK_ROW', sheet: 'ledger', rowId: row.id, label: row.vendor })}
              >
                <td>{row.date}</td>
                <td>{row.vendor}</td>
                <td>{row.memo}</td>
                <td className={row.amount < 0 ? '' : 'fi-text-green'}>{formatCurrency(row.amount)}</td>
                <td>
                  <EditableCell
                    canEdit={canAct}
                    displayValue={displayLabel}
                    status={displayStatus}
                    onEdit={() =>
                      openEdit({
                        sheet: 'ledger',
                        rowId: row.id,
                        field: 'gl',
                        type: 'gl',
                        label: `GL Mapping — ${row.vendor}`,
                        subtitle: 'Direct workbook edit',
                        previousValueDisplay: displayLabel,
                        linkedExceptionId: row.exceptionId,
                      })
                    }
                  />
                </td>
                <td>
                  <EditableCell
                    canEdit={canAct}
                    displayValue={noteEdit ? noteEdit.newValue : '— add note'}
                    status={noteEdit ? 'User Modified' : null}
                    onEdit={() =>
                      openEdit({
                        sheet: 'ledger',
                        rowId: row.id,
                        field: 'notes',
                        type: 'text',
                        label: `Note — ${row.vendor}`,
                        previousValueDisplay: noteEdit ? noteEdit.newValue : '—',
                        rawValue: noteEdit ? noteEdit.newValue : '',
                      })
                    }
                  />
                </td>
                <td className="fi-workbook-links">
                  {row.exceptionId ? (
                    <>
                      <button
                        type="button"
                        className="fi-link-btn"
                        onClick={(event) => {
                          event.stopPropagation();
                          dispatch({ type: 'SELECT_EXCEPTION', exceptionId: row.exceptionId });
                          dispatch({ type: 'SET_MODE', mode: 'exceptions' });
                        }}
                      >
                        View exception
                      </button>
                      <button
                        type="button"
                        className="fi-link-btn"
                        onClick={(event) => {
                          event.stopPropagation();
                          dispatch({ type: 'OPEN_EVIDENCE', kind: 'exception', key: row.exceptionId });
                        }}
                      >
                        View evidence
                      </button>
                    </>
                  ) : (
                    <span className="fi-muted">—</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function PnlSheet({ state, canAct, openEdit }) {
  const pnl = scopedPnl(state);
  const lines = [
    ['revenue', 'Revenue', formatCurrency(pnl.revenue)],
    ['cogs', 'COGS', formatCurrency(pnl.cogs)],
    ['grossProfit', 'Gross Profit', formatCurrency(pnl.grossProfit)],
    ['grossMargin', 'Gross Margin', formatPct(pnl.grossMarginPct)],
    ['opex', 'Operating Expenses', formatCurrency(pnl.opexTotal)],
    ['netProfit', 'Net Profit', formatCurrency(pnl.netProfit)],
    ['netMargin', 'Net Margin', formatPct(pnl.netMarginPct)],
  ];

  return (
    <div>
      <table className="fi-table fi-table--finance">
        <tbody>
          {lines.map(([key, label, value]) => (
            <tr key={key} className={key === 'grossProfit' || key === 'netProfit' ? 'fi-table__subtotal' : ''}>
              <th>{label}</th>
              <td>{value}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="fi-source-note">System generated from approved calculations. Figures are not directly editable here.</p>

      <h4 className="fi-evidence-subhead">Line notes</h4>
      <table className="fi-table fi-table--compact">
        <tbody>
          {lines.map(([key, label]) => {
            const edit = getEdit(state, 'pnl', key, 'note');
            return (
              <tr key={key}>
                <td>{label}</td>
                <td>
                  <EditableCell
                    canEdit={canAct}
                    displayValue={edit ? edit.newValue : '— add note'}
                    status={edit ? 'User Modified' : null}
                    onEdit={() =>
                      openEdit({
                        sheet: 'pnl',
                        rowId: key,
                        field: 'note',
                        type: 'text',
                        label: `Note — ${label}`,
                        previousValueDisplay: edit ? edit.newValue : '—',
                        rawValue: edit ? edit.newValue : '',
                      })
                    }
                  />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function TrialBalanceSheet({ state, canAct, openEdit }) {
  const pnl = scopedPnl(state);
  const rows = [
    ['1000-cash', '1000 — Cash', pnl.revenue * 0.42, null],
    ['4000-sales', '4000 — Sales', null, pnl.revenue],
    ['5000-food', '5000 — Food Cost', pnl.cogs, null],
    ['6100-util', '6100 — Utilities', 96450, null],
    ['6200-repairs', '6200 — Repairs & Maintenance', 18420, null],
    ['6300-mktg', '6300 — Marketing', 108300, null],
    ['6400-royalty', '6400 — Royalties & Fees', 172795, null],
    ['6900-payroll', '6900 — Payroll', 1240500, null],
  ];

  return (
    <div>
      <table className="fi-table fi-table--finance">
        <thead>
          <tr>
            <th>Account</th>
            <th>Debit</th>
            <th>Credit</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([id, name, debit, credit]) => (
            <tr key={id}>
              <td>{name}</td>
              <td>{debit != null ? formatCurrency(debit) : '—'}</td>
              <td>{credit != null ? formatCurrency(credit) : '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="fi-source-note">Proposed — pending Finance approval of open exceptions. Balances are system-generated.</p>

      <h4 className="fi-evidence-subhead">Account notes</h4>
      <table className="fi-table fi-table--compact">
        <tbody>
          {rows.map(([id, name]) => {
            const edit = getEdit(state, 'trialBalance', id, 'note');
            return (
              <tr key={id}>
                <td>{name}</td>
                <td>
                  <EditableCell
                    canEdit={canAct}
                    displayValue={edit ? edit.newValue : '— add note'}
                    status={edit ? 'User Modified' : null}
                    onEdit={() =>
                      openEdit({
                        sheet: 'trialBalance',
                        rowId: id,
                        field: 'note',
                        type: 'text',
                        label: `Note — ${name}`,
                        previousValueDisplay: edit ? edit.newValue : '—',
                        rawValue: edit ? edit.newValue : '',
                      })
                    }
                  />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function ExceptionsSheet({ state, dispatch }) {
  return (
    <div className="fi-table-scroll">
      <table className="fi-table fi-table--compact fi-table--selectable">
        <thead>
          <tr>
            <th>Vendor</th>
            <th>Amount</th>
            <th>Mapping</th>
            <th>Status</th>
            <th>Links</th>
          </tr>
        </thead>
        <tbody>
          {state.exceptions.map((exception) => {
            const mapping = describeMappingState(exception);
            return (
              <tr key={exception.id}>
                <td>{exception.vendor}</td>
                <td>{formatCurrency(exception.amount)}</td>
                <td>{mapping.label || 'Unmatched'}</td>
                <td>
                  <StatusChip status={exception.status} />
                </td>
                <td className="fi-workbook-links">
                  <button
                    type="button"
                    className="fi-link-btn"
                    onClick={() => {
                      dispatch({ type: 'SELECT_EXCEPTION', exceptionId: exception.id });
                      dispatch({ type: 'SET_MODE', mode: 'exceptions' });
                    }}
                  >
                    View in Exceptions
                  </button>
                  <button type="button" className="fi-link-btn" onClick={() => dispatch({ type: 'OPEN_EVIDENCE', kind: 'exception', key: exception.id })}>
                    View evidence
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="fi-source-note">Connected view — approving or remapping here happens in Exceptions &amp; Approvals; this sheet reflects that state live.</p>
    </div>
  );
}

function SchedulesSheet({ state, dispatch, canAct, openEdit }) {
  return (
    <div className="fi-table-scroll">
      <table className="fi-table fi-table--compact">
        <thead>
          <tr>
            <th>Date</th>
            <th>Vendor</th>
            <th>Memo</th>
            <th>Amount</th>
            <th>GL</th>
            <th>Notes</th>
          </tr>
        </thead>
        <tbody>
          {SUPPORTING_SCHEDULE.map((row, index) => {
            const edit = getEdit(state, 'schedules', `row-${index}`, 'note');
            return (
              <tr key={index}>
                <td>{row.date}</td>
                <td>{row.vendor}</td>
                <td>{row.memo}</td>
                <td>{formatCurrency(row.amount)}</td>
                <td>{row.gl}</td>
                <td>
                  <EditableCell
                    canEdit={canAct}
                    displayValue={edit ? edit.newValue : '— add note'}
                    status={edit ? 'User Modified' : null}
                    onEdit={() =>
                      openEdit({
                        sheet: 'schedules',
                        rowId: `row-${index}`,
                        field: 'note',
                        type: 'text',
                        label: `Note — ${row.vendor}`,
                        previousValueDisplay: edit ? edit.newValue : '—',
                        rawValue: edit ? edit.newValue : '',
                      })
                    }
                  />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <button type="button" className="fi-link-btn" onClick={() => dispatch({ type: 'OPEN_EVIDENCE', kind: 'insight', key: 'repairs-maintenance' })}>
        View full evidence →
      </button>
    </div>
  );
}

function NotesSheet({ state, canAct, openEdit }) {
  const pnl = scopedPnl(state);
  const starter =
    `${pnl.period} revenue reached ${formatCurrency(pnl.revenue)}. ` +
    `Gross margin was ${formatPct(pnl.grossMarginPct)}${pnl.marginDeltaPct != null ? `, down ${Math.abs(pnl.marginDeltaPct).toFixed(1)} points versus the prior period` : ''}. ` +
    `${state.exceptions.filter((e) => e.status === 'Needs Review').length} exceptions still require Finance review.`;
  const edit = getEdit(state, 'notes', 'summary', 'body');

  return (
    <div className="fi-workbook-notes">
      <div>
        <span className="fi-eyebrow">{edit ? 'User Modified' : 'System Generated'}</span>
        <p>{edit ? edit.newValue : starter}</p>
      </div>
      {canAct ? (
        <Button
          variant="secondary"
          size="sm"
          onClick={() =>
            openEdit({
              sheet: 'notes',
              rowId: 'summary',
              field: 'body',
              type: 'text',
              label: 'Management summary note',
              previousValueDisplay: edit ? edit.newValue : starter,
              rawValue: edit ? edit.newValue : starter,
            })
          }
        >
          Edit summary
        </Button>
      ) : null}
    </div>
  );
}

const SHEET_COMPONENTS = {
  ledger: LedgerSheet,
  pnl: PnlSheet,
  trialBalance: TrialBalanceSheet,
  exceptions: ExceptionsSheet,
  schedules: SchedulesSheet,
  notes: NotesSheet,
};

export default function WorkbookView() {
  const { state, dispatch } = useWorkspace();
  const [editTarget, setEditTarget] = useState(null);
  const canFinance = state.roleView === 'Finance';
  const canEdit = canFinance && state.workbookEditMode;
  const changeCount = Object.keys(state.workbookEdits).length;
  const Sheet = SHEET_COMPONENTS[state.workbookSheet] || LedgerSheet;

  function exportSheet(format) {
    if (format === 'Excel') {
      const rows = scopedLedger(state).map((row) => [row.date, row.vendor, row.memo, row.amount]);
      const csv = ['Date,Vendor,Memo,Amount', ...rows.map((r) => r.map((c) => `"${c}"`).join(','))].join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Workbook_${state.workbookSheet}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
    dispatch({ type: 'EXPORT_WORKBOOK', format });
  }

  function prototype(label) {
    dispatch({ type: 'PROTOTYPE_ACTION', label });
  }

  return (
    <div className="fi-center-view fi-workbook-view">
      <div className="fi-overview-view__head fi-workbook-title-row">
        <div>
          <span className="fi-eyebrow">Workbook · {state.activeRun.name} · {state.runScope.entity} · {state.runScope.reportingPeriod}</span>
          <h1>Workbook</h1>
          <p className="fi-muted">A controlled spreadsheet workspace inside CloFast — review, edit permitted fields, track changes and publish outputs.</p>
        </div>
        <div className="fi-workbook-mode">
          <StatusChip status={state.workbookPublishState} />
          {canFinance ? (
            <Button variant={state.workbookEditMode ? 'primary' : 'secondary'} size="sm" onClick={() => dispatch({ type: 'TOGGLE_WORKBOOK_EDIT_MODE' })}>
              {state.workbookEditMode ? 'Editing' : 'Edit workbook'}
            </Button>
          ) : null}
        </div>
      </div>

      <div className="fi-workbook-sheetbar" role="tablist" aria-label="Workbook sheets">
        {SHEETS.map((sheet) => (
          <button
            key={sheet.id}
            type="button"
            role="tab"
            aria-selected={state.workbookSheet === sheet.id}
            className={`fi-workbook-tabs__tab ${state.workbookSheet === sheet.id ? 'is-active' : ''}`}
            onClick={() => dispatch({ type: 'SET_WORKBOOK_SHEET', sheet: sheet.id })}
          >
            {sheet.label}
          </button>
        ))}
      </div>

      <div className="fi-workbook-ribbon" aria-label="Workbook tools">
        <div className="fi-workbook-ribbon__group">
          <span>Edit</span>
          <div><button type="button" onClick={() => canFinance ? dispatch({ type: 'TOGGLE_WORKBOOK_EDIT_MODE' }) : prototype('Edit Mode')}>Edit Mode</button><button type="button" onClick={() => prototype('Undo')}>Undo</button><button type="button" onClick={() => prototype('Redo')}>Redo</button></div>
        </div>
        <div className="fi-workbook-ribbon__group">
          <span>Insert</span>
          <div><button type="button" onClick={() => prototype('Insert row')}>Row</button><button type="button" onClick={() => prototype('Add note')}>Note</button></div>
        </div>
        <div className="fi-workbook-ribbon__group">
          <span>Data</span>
          <div><button type="button" onClick={() => prototype('Filter workbook')}>Filter</button><button type="button" onClick={() => prototype('Sort workbook')}>Sort</button><button type="button" onClick={() => prototype('Search workbook')}>Search</button></div>
        </div>
        <div className="fi-workbook-ribbon__group">
          <span>Table</span>
          <div><button type="button" onClick={() => prototype('Table options')}>Options</button></div>
        </div>
        <div className="fi-workbook-ribbon__group">
          <span>Formula</span>
          <div><button type="button" onClick={() => prototype('Formula tools')}>fx</button></div>
        </div>
        <div className="fi-workbook-ribbon__group">
          <span>Review</span>
          <div><button type="button" onClick={() => dispatch({ type: 'TOGGLE_WORKBOOK_CHANGES' })}>Changes {changeCount ? `(${changeCount})` : ''}</button><button type="button" onClick={() => dispatch({ type: 'OPEN_EVIDENCE', kind: 'insight', key: 'gross-margin' })}>Evidence</button></div>
        </div>
        <div className="fi-workbook-ribbon__group">
          <span>Workflow</span>
          <div><button type="button" onClick={() => dispatch({ type: 'SAVE_WORKBOOK_DRAFT' })}>Save Draft</button><button type="button" onClick={() => dispatch({ type: 'PUBLISH_WORKBOOK' })}>Publish</button></div>
        </div>
        <div className="fi-workbook-ribbon__group">
          <span>Export</span>
          <div><button type="button" onClick={() => exportSheet('Excel')}>Excel</button><button type="button" onClick={() => exportSheet('PDF')}>PDF</button></div>
        </div>
      </div>

      {!canFinance ? (
        <p className="fi-role-note">Viewing as {state.roleView}. Switch to Finance view to edit, save, or publish this workbook.</p>
      ) : !state.workbookEditMode ? (
        <p className="fi-role-note fi-role-note--soft">Review mode. Click <strong>Edit workbook</strong> to modify permitted fields. System-calculated totals remain protected.</p>
      ) : (
        <p className="fi-role-note fi-role-note--editing">Edit Mode is on. Direct edits are marked <strong>User Modified</strong> and recorded in Track Changes / Audit Trail.</p>
      )}

      <Sheet state={state} dispatch={dispatch} canAct={canEdit} openEdit={setEditTarget} />

      {editTarget ? (
        <WorkbookEditModal
          target={editTarget}
          onClose={() => setEditTarget(null)}
          onSave={({ newValue, reason }) => {
            dispatch({
              type: 'EDIT_WORKBOOK_CELL',
              sheet: editTarget.sheet,
              rowId: editTarget.rowId,
              field: editTarget.field,
              label: editTarget.label,
              previousValue: editTarget.previousValueDisplay,
              newValue,
              reason,
              linkedExceptionId: editTarget.linkedExceptionId || null,
            });
            setEditTarget(null);
          }}
        />
      ) : null}

      <WorkbookChangesModal />
    </div>
  );
}
