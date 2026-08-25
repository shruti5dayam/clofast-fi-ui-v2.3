import { useWorkspace } from '../../state/WorkspaceContext.jsx';
import { computePnl, formatCurrency, GL_CODE_TO_NAME } from '../../data/mockData.js';
import { CASH_FLOW_SERIES, FORECAST_SERIES } from '../../data/v2DemoData.js';
import Modal from '../shared/Modal.jsx';
import Button from '../shared/Button.jsx';
import { DownloadIcon } from '../shared/icons.jsx';
import { JUNE_PNL } from '../../data/v23DemoData.js';

export function buildOutputTable(output, state) {
  const scopedJune = state.runScope?.runId?.startsWith('JUNE-STORE14');
  const pnl = scopedJune ? JUNE_PNL : computePnl(state.reportingPeriod);

  if (output.rowsFrom === 'pnl') {
    return {
      headers: ['Line', 'Amount'],
      rows: [
        ['Revenue', formatCurrency(pnl.revenue)],
        ['COGS', formatCurrency(pnl.cogs)],
        ['Gross Profit', formatCurrency(pnl.grossProfit)],
        ['Gross Margin', `${pnl.grossMarginPct.toFixed(1)}%`],
        ['Operating Expenses', formatCurrency(pnl.opexTotal)],
        ['Net Profit', formatCurrency(pnl.netProfit)],
        ['Net Margin', `${pnl.netMarginPct.toFixed(1)}%`],
      ],
    };
  }

  if (output.rowsFrom === 'tb') {
    return {
      headers: ['Account', 'Debit', 'Credit'],
      rows: [
        ['1000 — Cash', formatCurrency(pnl.revenue * 0.42), '—'],
        ['4000 — Sales', '—', formatCurrency(pnl.revenue)],
        ['5000 — Food Cost', formatCurrency(pnl.cogs), '—'],
        ['6200 — Repairs & Maintenance', formatCurrency(18420), '—'],
        ['6100 — Utilities', formatCurrency(96450), '—'],
      ],
    };
  }

  if (output.rowsFrom === 'exceptions') {
    return {
      headers: ['Vendor', 'Amount', 'Suggested GL', 'Status'],
      rows: state.exceptions.map((e) => [
        e.vendor,
        formatCurrency(e.amount),
        e.aiSuggestionCode ? `${e.aiSuggestionCode} — ${GL_CODE_TO_NAME[e.aiSuggestionCode]}` : 'Unmatched',
        e.status,
      ]),
    };
  }

  if (output.rowsFrom === 'analysis') {
    return {
      headers: ['Metric', state.runScope.reportingPeriodLabel, state.runScope.comparisonPeriodLabel, 'Change'],
      rows: [
        ['Revenue', formatCurrency(pnl.revenue), formatCurrency(3212440), '+7.6%'],
        ['Gross Margin', `${pnl.grossMarginPct.toFixed(1)}%`, '81.4%', `${pnl.marginDeltaPct?.toFixed(1) ?? '—'} pts`],
        ['Net Margin', `${pnl.netMarginPct.toFixed(1)}%`, '—', '—'],
      ],
    };
  }

  if (output.rowsFrom === 'cashFlow') {
    return {
      headers: ['Category', 'Amount', 'Classification'],
      rows: CASH_FLOW_SERIES.map((item) => [item.period, formatCurrency(item.amount), item.kind]),
    };
  }

  if (output.rowsFrom === 'forecastRisk') {
    return {
      headers: ['Horizon', 'Central Forecast', 'Illustrative Range'],
      rows: FORECAST_SERIES.map((point) => [point.day, formatCurrency(point.value), `${formatCurrency(point.low)} – ${formatCurrency(point.high)}`]),
    };
  }

  return {
    headers: ['Summary'],
    rows: [
      [`${state.runScope.reportingPeriodLabel} revenue reached ${formatCurrency(pnl.revenue)}.`],
      [`Gross margin was ${pnl.grossMarginPct.toFixed(1)}%; comparison data is synthetic and selected separately in P&L.`],
      [`${state.exceptions.filter((e) => e.status === 'Needs Review').length} exceptions still require Finance review.`],
    ],
  };
}

export function toCsv(headers, rows) {
  const escape = (value) => `"${String(value).replace(/"/g, '""')}"`;
  return [headers.map(escape).join(','), ...rows.map((row) => row.map(escape).join(','))].join('\n');
}

const OUTPUT_TO_WORKBOOK_SHEET = {
  pnl: 'pnl',
  tb: 'trialBalance',
  exceptions: 'exceptions',
  analysis: 'ledger',
};

export default function OutputPreviewModal({ output, onClose }) {
  const { state, dispatch } = useWorkspace();
  if (!output) return null;
  const table = buildOutputTable(output, state);
  const workbookSheet = OUTPUT_TO_WORKBOOK_SHEET[output.rowsFrom];

  function downloadSample() {
    const csv = toCsv(table.headers, table.rows);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const baseName = output.name.replace(/\.(xlsx|pdf)$/i, '');
    link.href = url;
    link.download = `${baseName}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  return (
    <Modal
      title={output.name}
      subtitle={output.version}
      onClose={onClose}
      width={560}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
          {workbookSheet ? (
            <Button
              variant="secondary"
              onClick={() => {
                dispatch({ type: 'SET_WORKBOOK_SHEET', sheet: workbookSheet });
                dispatch({ type: 'SET_MODE', mode: 'workbook' });
                onClose();
              }}
            >
              Open in Workbook
            </Button>
          ) : (
            <Button
              variant="secondary"
              onClick={() => {
                dispatch({ type: 'EXPORT_WORKBOOK', format: 'PDF' });
              }}
            >
              Export PDF
            </Button>
          )}
          <Button variant="primary" icon={<DownloadIcon width={15} height={15} />} onClick={downloadSample}>
            Export (.csv sample)
          </Button>
        </>
      }
    >
      <p className="fi-modal__desc">
        Prototype preview of this run output. This is representative sample data, not a production file export.
        {workbookSheet ? ' Spreadsheet outputs can be opened and edited in the Workbook.' : ''}
      </p>
      <table className="fi-table fi-table--compact">
        <thead>
          <tr>
            {table.headers.map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row, index) => (
            <tr key={index}>
              {row.map((cell, i) => (
                <td key={i}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </Modal>
  );
}
