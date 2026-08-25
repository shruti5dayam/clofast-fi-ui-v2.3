import { useRef } from 'react';
import { useWorkspace } from '../../state/WorkspaceContext.jsx';
import useSourceUpload from '../../hooks/useSourceUpload.js';
import { ClockCounterClockwise, Link, Robot, UploadSimple } from '@phosphor-icons/react';
import Button from '../shared/Button.jsx';

export default function SourcesNewPanel() {
  const { state, dispatch } = useWorkspace();
  const { uploadFiles, uploading } = useSourceUpload();
  const fileInputRef = useRef(null);

  async function handleFileChosen(event) {
    const files = event.target.files;
    if (files?.length) await uploadFiles(files);
    event.target.value = '';
  }

  const options = [
    {
      icon: UploadSimple,
      label: uploading ? 'Uploading…' : 'Upload source',
      desc: 'Add CSV or Excel files to this financial review.',
      onClick: () => fileInputRef.current?.click(),
      disabled: uploading,
    },
    {
      icon: Link,
      label: 'Connect source',
      desc: 'Choose a connected POS, bank or accounting system.',
      onClick: () => dispatch({ type: 'ADD_MOCK_SOURCE', label: 'Toast POS connection' }),
    },
    {
      icon: ClockCounterClockwise,
      label: 'Reuse previous source',
      desc: 'Bring forward a trusted source from an earlier run.',
      onClick: () => dispatch({ type: 'ADD_MOCK_SOURCE', label: 'June Mapping Rules Set' }),
    },
    {
      icon: Robot,
      label: 'Use agent output',
      desc: 'Use an approved output from another CloFast agent.',
      onClick: () => dispatch({ type: 'ADD_MOCK_SOURCE', label: 'Royalty Reconciliation Output' }),
    },
  ];

  return (
    <div className="cf-add-source-section">
      <div className="cf-panel-section-heading"><div><span>ADD SOURCE</span><strong>Bring data into this run</strong></div></div>
      <Button className="cf-upload-primary" variant="primary" icon={<UploadSimple size={17} />} disabled={uploading} onClick={() => fileInputRef.current?.click()}>
        {uploading ? 'Uploading…' : 'Upload files'}
      </Button>
      {state.sourceUploadError ? <p className="cf-source-error" role="alert">Upload failed: {state.sourceUploadError}</p> : null}
      <div className="cf-add-source-options">
      {options.slice(1).map((option) => (
        <button
          key={option.label}
          type="button"
          className="cf-add-source-option"
          onClick={option.onClick}
          disabled={option.disabled}
        >
          <span className="cf-add-source-option__icon">
            <option.icon size={17} />
          </span>
          <span>
            <strong>{option.label}</strong>
            <small>{option.desc}</small>
          </span>
        </button>
      ))}
      </div>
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
