import { FileXls, MicrosoftExcelLogo } from '@phosphor-icons/react';
import { useWorkspace } from '../../state/WorkspaceContext.jsx';
import { V2_OUTPUTS } from '../../data/v2DemoData.js';
import { excelIntegrationService } from '../../services/excelIntegrationService.js';
import Modal from '../shared/Modal.jsx';
import Button from '../shared/Button.jsx';

export default function ExcelIntegrationModal() {
  const { state, dispatch } = useWorkspace();
  if (!state.excelModalOpen) return null;
  const outputs = V2_OUTPUTS.filter((output) => state.selectedOutputIds.includes(output.id) && excelIntegrationService.isCompatible(output));

  function continueDemo() {
    const result = excelIntegrationService.prepareOutputs({ outputs, run: state.activeRun });
    dispatch({ type: 'EXCEL_PREPARED', message: result.message });
  }

  return (
    <Modal title="Open selected outputs in Excel" subtitle="Demo integration · No Microsoft credentials or live transfer" width={650} onClose={() => dispatch({ type: 'CLOSE_EXCEL_MODAL' })} footer={<><Button variant="ghost" onClick={() => dispatch({ type: 'CLOSE_EXCEL_MODAL' })}>Cancel</Button><Button variant="primary" onClick={continueDemo}>Continue</Button></>}>
      <div className="cf-excel-demo-head"><span><MicrosoftExcelLogo size={28} weight="fill" /></span><div><strong>{outputs.length} selected file{outputs.length === 1 ? '' : 's'}</strong><p>Each selected output will be prepared as a separate worksheet in a new workbook.</p></div></div>
      <div className="cf-excel-file-list">{outputs.map((output) => <div key={output.id}><FileXls size={18} /><span><strong>{output.name}</strong><small>{state.activeRun.name} · {output.version}</small></span></div>)}</div>
      <fieldset className="cf-excel-destination"><legend>Workbook destination</legend><label><input type="radio" name="excel-destination" defaultChecked /><span><strong>Create new workbook</strong><small>Selected outputs become separate worksheets.</small></span></label><label className="is-disabled"><input type="radio" name="excel-destination" disabled /><span><strong>Add to existing workbook <em>Future</em></strong><small>Requires production Microsoft integration.</small></span></label></fieldset>
      <p className="cf-prototype-note">Continue prepares a frontend demonstration only. It does not open Microsoft Excel, call Microsoft Graph or transfer a real file.</p>
    </Modal>
  );
}
