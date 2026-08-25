import { useRef } from 'react';
import { useWorkspace } from '../../state/WorkspaceContext.jsx';
import useSourceUpload from '../../hooks/useSourceUpload.js';
import Popover from '../shared/Popover.jsx';
import { PlusIcon, UploadIcon, LinkIcon, ClockIcon, RobotIcon, GridIcon } from '../shared/icons.jsx';

export default function AddSourceMenu() {
  const { state, dispatch } = useWorkspace();
  const { uploadFiles, uploading } = useSourceUpload();
  const fileInputRef = useRef(null);

  async function handleFileChosen(event) {
    const files = event.target.files;
    if (files?.length) await uploadFiles(files);
    event.target.value = '';
  }

  return (
    <div className="fi-topbar__control fi-add-source">
      <button
        type="button"
        className="fi-add-source__btn"
        onClick={() => dispatch({ type: 'TOGGLE_ADD_SOURCE_MENU' })}
        aria-haspopup="menu"
        aria-expanded={state.addSourceMenuOpen}
      >
        <PlusIcon width={14} height={14} /> Add source
      </button>
      <Popover
        open={state.addSourceMenuOpen}
        onClose={() => dispatch({ type: 'CLOSE_ADD_SOURCE_MENU' })}
        width={255}
      >
        <ul className="fi-menu-list" role="menu">
          <li>
            <button type="button" className="fi-menu-list__item" onClick={() => fileInputRef.current?.click()} disabled={uploading}>
              <UploadIcon width={15} height={15} /> {uploading ? 'Uploading…' : 'Upload CSV / Excel'}
            </button>
          </li>
          <li>
            <button type="button" className="fi-menu-list__item" onClick={() => dispatch({ type: 'OPEN_SOURCE_MANAGER' })}>
              <GridIcon width={15} height={15} /> Manage uploaded sources
            </button>
          </li>
          <li>
            <button type="button" className="fi-menu-list__item" onClick={() => dispatch({ type: 'CLEAR_RUN_SOURCES' })}>
              <ClockIcon width={15} height={15} /> Clear current run sources
            </button>
          </li>
          <li className="fi-menu-list__separator" />
          <li>
            <button type="button" className="fi-menu-list__item" onClick={() => dispatch({ type: 'ADD_MOCK_SOURCE', label: 'Toast POS connection' })}>
              <LinkIcon width={15} height={15} /> Connect system
            </button>
          </li>
          <li>
            <button type="button" className="fi-menu-list__item" onClick={() => dispatch({ type: 'ADD_MOCK_SOURCE', label: 'June Mapping Rules Set' })}>
              <ClockIcon width={15} height={15} /> Reuse previous
            </button>
          </li>
          <li>
            <button type="button" className="fi-menu-list__item" onClick={() => dispatch({ type: 'ADD_MOCK_SOURCE', label: 'Royalty Reconciliation Output' })}>
              <RobotIcon width={15} height={15} /> Agent output
            </button>
          </li>
        </ul>
      </Popover>
      <input
        ref={fileInputRef}
        type="file"
        className="fi-visually-hidden"
        accept=".csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        multiple
        onChange={handleFileChosen}
        aria-label="Upload CSV or Excel source files"
      />
    </div>
  );
}
