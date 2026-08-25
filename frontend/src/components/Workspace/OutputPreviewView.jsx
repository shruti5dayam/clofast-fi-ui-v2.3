import { DownloadSimple, FilePdf, FileXls, Notebook } from '@phosphor-icons/react';
import { useWorkspace } from '../../state/WorkspaceContext.jsx';
import { buildOutputTable, toCsv } from '../Studio/OutputPreviewModal.jsx';
import Button from '../shared/Button.jsx';
import { scopeLineage } from '../../data/v23DemoData.js';

const OUTPUT_TO_WORKBOOK_SHEET = {
  pnl: 'pnl',
  tb: 'trialBalance',
  exceptions: 'exceptions',
  analysis: 'ledger',
};

export default function OutputPreviewView() {
  const { state, dispatch } = useWorkspace();
  const output = state.selectedOutput;

  if (!output) {
    return (
      <div className="fi-center-view cf-output-preview cf-output-preview--empty">
        <h1>No output selected</h1>
        <p>Open Outputs from the workspace toolbar and choose an artifact to preview.</p>
        <Button variant="secondary" onClick={() => dispatch({ type: 'TOGGLE_OUTPUTS_DRAWER' })}>Open Outputs</Button>
      </div>
    );
  }

  const table = buildOutputTable(output, state);
  const workbookSheet = OUTPUT_TO_WORKBOOK_SHEET[output.rowsFrom];
  const Icon = output.type === 'document' ? FilePdf : FileXls;

  function downloadSample() {
    const csv = toCsv(table.headers, table.rows);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${output.name.replace(/\.(xlsx|pdf)$/i, '')}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  function openWorkbook() {
    dispatch({ type: 'SET_WORKBOOK_SHEET', sheet: workbookSheet });
    dispatch({ type: 'SET_MODE', mode: 'workbook' });
  }

  return (
    <div className="fi-center-view cf-output-preview">
      <header className="cf-output-preview__header">
        <span className="cf-output-preview__icon"><Icon size={25} weight="duotone" /></span>
        <div><span className="fi-eyebrow">GENERATED OUTPUT</span><h1>{output.name}</h1><p>{output.version} · {state.activeRun.name}</p></div>
        <div className="cf-output-preview__actions">
          {workbookSheet ? <Button variant="secondary" icon={<Notebook size={16} />} onClick={openWorkbook}>Open in Workbook</Button> : null}
          <Button variant="primary" icon={<DownloadSimple size={16} />} onClick={downloadSample}>Download sample</Button>
        </div>
      </header>

      <section className="cf-output-preview__surface">
        <div className="cf-v23-output-scope"><strong>{state.runScope.entity} · {state.runScope.reportingPeriod}</strong><span>Run {state.runScope.runId} · Output v{state.runScope.outputVersion} · {state.runScope.approvalStatus}</span><small>{scopeLineage(state.runScope)}</small></div>
        <div className="cf-output-preview__surface-head"><strong>Preview</strong><span>Representative frontend data</span></div>
        <div className="cf-output-preview__table-wrap">
          <table className="fi-table fi-table--compact">
            <thead><tr>{table.headers.map((header) => <th key={header}>{header}</th>)}</tr></thead>
            <tbody>{table.rows.map((row, rowIndex) => <tr key={rowIndex}>{row.map((cell, cellIndex) => <td key={cellIndex}>{cell}</td>)}</tr>)}</tbody>
          </table>
        </div>
      </section>

      <p className="cf-prototype-note">Preview and sample CSV are available for this demo. Production generation, approvals and version metadata are represented as frontend states.</p>
    </div>
  );
}
