import { useState } from 'react';
import { useWorkspace } from '../../state/WorkspaceContext.jsx';
import { deleteUploadedFile } from '../../services/api/fileApi.js';
import Modal from '../shared/Modal.jsx';
import Button from '../shared/Button.jsx';

export default function ManageSourcesModal() {
  const { state, dispatch } = useWorkspace();
  const [deletingId, setDeletingId] = useState(null);
  if (!state.sourceManagerOpen) return null;

  async function removeUpload(source) {
    if (!window.confirm(`Delete ${source.title} from the upload library? This cannot be undone.`)) return;
    setDeletingId(source.id);
    try {
      await deleteUploadedFile(source.id);
      dispatch({ type: 'DELETE_REAL_SOURCE', sourceId: source.id });
    } catch (error) {
      dispatch({ type: 'SET_TOAST', message: error instanceof Error ? error.message : 'Delete failed.' });
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <Modal
      title="Manage sources"
      subtitle="Control what is active in this run separately from the persisted upload library."
      onClose={() => dispatch({ type: 'CLOSE_SOURCE_MANAGER' })}
      width={760}
      footer={
        <>
          <Button variant="ghost" onClick={() => dispatch({ type: 'CLEAR_RUN_SOURCES' })}>
            Clear current run
          </Button>
          <Button variant="primary" onClick={() => dispatch({ type: 'CLOSE_SOURCE_MANAGER' })}>
            Done
          </Button>
        </>
      }
    >
      <div className="fi-source-manager-note">
        <strong>Remove from run</strong> keeps the uploaded file for reuse. <strong>Delete upload</strong> removes the persisted local file and metadata.
      </div>
      <div className="fi-source-manager-list">
        {state.realUploadedSources.length ? state.realUploadedSources.map((source) => {
          const selected = state.selectedSources.includes(source.id);
          return (
            <div className="fi-source-manager-row" key={source.id}>
              <div>
                <strong>{source.title}</strong>
                <small>{source.meta}</small>
              </div>
              <div className="fi-source-manager-actions">
                <Button
                  variant={selected ? 'secondary' : 'ghost'}
                  onClick={() => dispatch({ type: 'TOGGLE_SOURCE', sourceId: source.id })}
                >
                  {selected ? 'Remove from run' : 'Add to run'}
                </Button>
                <Button variant="ghost" disabled={deletingId === source.id} onClick={() => removeUpload(source)}>
                  {deletingId === source.id ? 'Deleting…' : 'Delete upload'}
                </Button>
              </div>
            </div>
          );
        }) : <p className="fi-muted">No persisted uploads yet.</p>}
      </div>
    </Modal>
  );
}
