import { useWorkspace } from '../../state/WorkspaceContext.jsx';
import { flattenSources } from '../../data/mockData.js';
import Modal from '../shared/Modal.jsx';
import Button from '../shared/Button.jsx';

export default function SourceDetailModal() {
  const { state, dispatch } = useWorkspace();
  if (!state.sourceDetailId) return null;
  const source =
    state.realUploadedSources.find((item) => item.id === state.sourceDetailId) ||
    flattenSources().find((item) => item.id === state.sourceDetailId);
  if (!source) return null;
  const selected = state.selectedSources.includes(source.id);
  const preview = source.detail?.rows || [];
  const validation = source.detail?.validation;

  return (
    <Modal
      title={source.title}
      subtitle={`${source.kind} · ${source.meta}`}
      onClose={() => dispatch({ type: 'SET_SOURCE_DETAIL', sourceId: null })}
      width={640}
      footer={
        <>
          <Button variant="ghost" onClick={() => dispatch({ type: 'SET_SOURCE_DETAIL', sourceId: null })}>
            Close
          </Button>
          <Button
            variant={selected ? 'secondary' : 'primary'}
            onClick={() => dispatch({ type: 'TOGGLE_SOURCE', sourceId: source.id })}
          >
            {selected ? 'Remove from run' : 'Add to run'}
          </Button>
        </>
      }
    >
      <p className="fi-modal__desc">{source.detail.description}</p>
      <dl className="fi-detail-list fi-detail-list--inline">
        <div>
          <dt>Owner</dt>
          <dd>{source.detail.owner}</dd>
        </div>
        <div>
          <dt>Updated</dt>
          <dd>{source.detail.updated}</dd>
        </div>
        {source.realUpload ? (
          <>
            <div>
              <dt>Detected type</dt>
              <dd>{source.detail.sourceType}</dd>
            </div>
            <div>
              <dt>Ingestion status</dt>
              <dd>{source.detail.status}</dd>
            </div>
            <div>
              <dt>Rows</dt>
              <dd>{Number(source.detail.rowCount || 0).toLocaleString()}</dd>
            </div>
          </>
        ) : null}
      </dl>

      {source.realUpload && validation?.warnings?.length ? (
        <div className="fi-source-validation fi-source-validation--warning">
          <strong>Needs attention</strong>
          {validation.warnings.map((warning) => <span key={warning}>{warning}</span>)}
        </div>
      ) : null}
      {source.realUpload && validation?.errors?.length ? (
        <div className="fi-source-validation fi-source-validation--error">
          <strong>Validation issue</strong>
          {validation.errors.map((error) => <span key={error}>{error}</span>)}
        </div>
      ) : null}

      <h4 className="fi-evidence-subhead">Preview</h4>
      {preview.length && preview[0]?.length ? (
        <div className="fi-source-preview-scroll">
          <table className="fi-table fi-table--compact">
            <thead>
              <tr>
                {preview[0].map((header, index) => (
                  <th key={`${header}-${index}`}>{header || `Column ${index + 1}`}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {preview.slice(1).map((row, index) => (
                <tr key={index}>
                  {preview[0].map((_, cellIndex) => (
                    <td key={cellIndex}>{row[cellIndex] ?? ''}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="fi-modal__desc">No preview rows are available for this file.</p>
      )}
    </Modal>
  );
}
