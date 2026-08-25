import { DownloadSimple, Eye, FileText, FileXls, MicrosoftExcelLogo, NotePencil, X } from '@phosphor-icons/react';
import { useWorkspace } from '../../state/WorkspaceContext.jsx';
import { V2_OUTPUTS } from '../../data/v2DemoData.js';
import { excelIntegrationService } from '../../services/excelIntegrationService.js';
import { documentIntegrationService } from '../../services/documentIntegrationService.js';
import ExcelIntegrationModal from './ExcelIntegrationModal.jsx';
import DocumentIntegrationModal from './DocumentIntegrationModal.jsx';
import { scopeLineage } from '../../data/v23DemoData.js';

function OutputRow({ output, status, state, dispatch, selectable = false }) {
  const Icon = output.type === 'document' ? FileText : FileXls;
  const excelCompatible = excelIntegrationService.isCompatible(output);
  const documentCompatible = documentIntegrationService.isCompatible(output);
  const compatible = excelCompatible || documentCompatible;
  const selected = state.selectedOutputIds.includes(output.id);
  return (
    <div className={`cf-output-row ${selectable ? 'is-selectable' : ''} ${selected ? 'is-selected' : ''}`}>
      <span className="cf-output-row__icon"><Icon size={20} weight="duotone" /></span>
      <span className="cf-output-row__copy"><strong>{output.name}</strong><small>{status} · {output.version}</small></span>
      {selectable ? <label className="cf-output-row__select" title={compatible ? `${excelCompatible ? 'Excel' : 'Docs'} compatible` : 'This format is not compatible with a demo plugin'}><span className="fi-visually-hidden">{compatible ? `Select ${output.name} for plugin actions` : `${output.name} is not plugin compatible`}</span><input className="cf-output-checkbox" type="checkbox" checked={selected} disabled={!compatible} aria-label={compatible ? `Select ${output.name}` : `${output.name} is not plugin compatible`} onChange={() => dispatch({ type: 'TOGGLE_OUTPUT_SELECTION', outputId: output.id })} /></label> : null}
      <div className="cf-output-row__actions">
        <button type="button" title="Preview" aria-label={`Preview ${output.name}`} onClick={() => dispatch({ type: 'OPEN_OUTPUT_PREVIEW', output })}><Eye size={17} /></button>
        <button type="button" title="Download sample" aria-label={`Download ${output.name}`} onClick={() => dispatch({ type: 'PROTOTYPE_ACTION', label: `Download ${output.name}` })}><DownloadSimple size={17} /></button>
      </div>
    </div>
  );
}

export default function OutputsDrawer() {
  const { state, dispatch } = useWorkspace();
  if (!state.outputsDrawerOpen) return null;
  const currentOutputs = V2_OUTPUTS.slice(0, -1);
  const compatibleCurrentIds = currentOutputs.filter((output) => excelIntegrationService.isCompatible(output) || documentIntegrationService.isCompatible(output)).map((output) => output.id);
  const selectedExcelOutputs = currentOutputs.filter((output) => state.selectedOutputIds.includes(output.id) && excelIntegrationService.isCompatible(output));
  const selectedDocumentOutputs = currentOutputs.filter((output) => state.selectedOutputIds.includes(output.id) && documentIntegrationService.isCompatible(output));
  const selectedCount = state.selectedOutputIds.length;
  const allSelected = compatibleCurrentIds.length > 0 && compatibleCurrentIds.every((id) => state.selectedOutputIds.includes(id));

  return (
    <aside className="cf-outputs-drawer" aria-label="Generated outputs">
      <div className="cf-outputs-drawer__head">
        <div><span>GENERATED ARTIFACTS</span><h2>Outputs</h2><p>{state.activeRun.name}</p></div>
        <button type="button" aria-label="Close Outputs" onClick={() => dispatch({ type: 'CLOSE_OUTPUTS_DRAWER' })}><X size={18} /></button>
      </div>
      <div className="cf-output-group">
        <div className="cf-v23-output-scope"><strong>{state.runScope.entity} · {state.runScope.reportingPeriod}</strong><span>Run {state.runScope.runId} · Output v{state.runScope.outputVersion} · {state.runScope.approvalStatus}</span><small>{scopeLineage(state.runScope)}</small></div>
        <div className="cf-output-group__label"><strong>Current run</strong><span>{currentOutputs.length}</span></div>
        <div className="cf-output-selection-tools"><label><input type="checkbox" checked={allSelected} onChange={() => dispatch({ type: allSelected ? 'CLEAR_OUTPUT_SELECTION' : 'SELECT_ALL_OUTPUTS', outputIds: compatibleCurrentIds })} />Select all compatible Current Run files</label><button type="button" disabled={!selectedCount} onClick={() => dispatch({ type: 'CLEAR_OUTPUT_SELECTION' })}>Clear selection</button><strong>{selectedCount} selected</strong></div>
        <div className="cf-output-list-heading" aria-hidden="true"><span>Output file</span><span>Select</span><span>Actions</span></div>
        {currentOutputs.map((output) => <OutputRow key={output.id} output={output} status={output.id === 'out-forecast-risk' ? 'Preview · synthetic' : 'Generated today'} state={state} dispatch={dispatch} selectable />)}
      </div>
      <div className="cf-output-plugin-actions" aria-label="Demo output integrations">
        <div title={!selectedExcelOutputs.length ? 'Select one or more Excel-compatible Current Run files first.' : ''}><button type="button" className="cf-excel-action" disabled={!selectedExcelOutputs.length} onClick={() => dispatch({ type: 'OPEN_EXCEL_MODAL', outputIds: selectedExcelOutputs.map((output) => output.id) })}><MicrosoftExcelLogo size={19} weight="fill" />{selectedExcelOutputs.length ? `Open ${selectedExcelOutputs.length} in Excel` : 'Open in Excel'}<small>Demo integration</small></button></div>
        <div title={!selectedDocumentOutputs.length ? 'Select a document-compatible report such as Financial Review Summary or Financial Explanation.' : ''}><button type="button" className="cf-document-action" disabled={!selectedDocumentOutputs.length} onClick={() => dispatch({ type: 'OPEN_DOCUMENT_MODAL', outputIds: selectedDocumentOutputs.map((output) => output.id) })}><NotePencil size={19} weight="fill" />{selectedDocumentOutputs.length ? `Open ${selectedDocumentOutputs.length} in Docs` : 'Open in Docs'}<small>Demo integration</small></button></div>
      </div>
      {state.excelPreparationStatus ? <div className="cf-excel-success" role="status">{state.excelPreparationStatus}</div> : null}
      {state.documentPreparationStatus ? <div className="cf-document-success" role="status">{state.documentPreparationStatus}</div> : null}
      <details className="cf-output-history">
        <summary>Approved <span>1</span></summary>
        <OutputRow output={V2_OUTPUTS.at(-1)} status="Approved Aug 17" state={state} dispatch={dispatch} />
      </details>
      <details className="cf-output-history">
        <summary>Previous versions <span>2</span></summary>
        {V2_OUTPUTS.slice(0, 2).map((output) => <OutputRow key={`previous-${output.id}`} output={output} status="Version 0 · Jul 31" state={state} dispatch={dispatch} />)}
      </details>
      <p className="cf-prototype-note">Version history and downloads are represented with demo data for this frontend review.</p>
      <ExcelIntegrationModal />
      <DocumentIntegrationModal />
    </aside>
  );
}
