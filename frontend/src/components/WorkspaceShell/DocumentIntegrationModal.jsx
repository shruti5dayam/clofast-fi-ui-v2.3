import { useState } from 'react';
import { FileText, NotePencil } from '@phosphor-icons/react';
import { useWorkspace } from '../../state/WorkspaceContext.jsx';
import { V2_OUTPUTS } from '../../data/v2DemoData.js';
import { documentIntegrationService } from '../../services/documentIntegrationService.js';
import Modal from '../shared/Modal.jsx';
import Button from '../shared/Button.jsx';

export default function DocumentIntegrationModal() {
  const { state, dispatch } = useWorkspace();
  const [includeFinancialTables, setIncludeFinancialTables] = useState(true);
  if (!state.documentModalOpen) return null;
  const outputs = V2_OUTPUTS.filter((output) => state.selectedOutputIds.includes(output.id) && documentIntegrationService.isCompatible(output));

  function continueDemo() {
    const result = documentIntegrationService.prepareOutputs({ outputs, run: state.activeRun, includeFinancialTables });
    dispatch({ type: 'DOCUMENTS_PREPARED', message: result.message });
  }

  return (
    <Modal title="Open selected outputs in Docs" subtitle="Demo integration · No external credentials or live transfer" width={650} onClose={() => dispatch({ type: 'CLOSE_DOCUMENT_MODAL' })} footer={<><Button variant="ghost" onClick={() => dispatch({ type: 'CLOSE_DOCUMENT_MODAL' })}>Cancel</Button><Button variant="primary" onClick={continueDemo} disabled={!outputs.length}>Continue</Button></>}>
      <div className="cf-document-demo-head"><span><NotePencil size={28} weight="fill" /></span><div><strong>{outputs.length} selected output{outputs.length === 1 ? '' : 's'}</strong><p>Selected reports will be prepared as formatted sections in a new document.</p></div></div>
      <div className="cf-document-file-list">{outputs.map((output) => <div key={output.id}><FileText size={18} /><span><strong>{output.name}</strong><small>{state.activeRun.name} · {output.version}</small></span></div>)}</div>
      <fieldset className="cf-document-destination"><legend>Document destination</legend><label><input type="radio" name="document-destination" defaultChecked /><span><strong>Create new document</strong><small>Selected reports become formatted document sections.</small></span></label><label className="is-disabled"><input type="radio" name="document-destination" disabled /><span><strong>Add to existing document <em>Future</em></strong><small>Requires a production document-provider integration.</small></span></label></fieldset>
      <label className="cf-document-table-option"><input type="checkbox" checked={includeFinancialTables} onChange={(event) => setIncludeFinancialTables(event.target.checked)} /><span><strong>Include financial tables</strong><small>Add compatible financial tables beneath the narrative sections.</small></span></label>
      <p className="cf-prototype-note">Continue prepares a frontend demonstration only. It does not open Microsoft Word or Google Docs, call Microsoft Graph or Google APIs, or create a real document.</p>
    </Modal>
  );
}
