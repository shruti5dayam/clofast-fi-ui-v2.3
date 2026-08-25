import { useState } from 'react';
import { useWorkspace } from '../../state/WorkspaceContext.jsx';
import { STUDIO_MODULES, OUTPUTS } from '../../data/mockData.js';
import ModuleCard from './ModuleCard.jsx';
import OutputPreviewModal from './OutputPreviewModal.jsx';
import { FileIcon } from '../shared/icons.jsx';

export default function StudioPanel() {
  const { state, dispatch } = useWorkspace();
  const [previewOutput, setPreviewOutput] = useState(null);
  const needsReviewCount = state.exceptions.filter((e) => e.status === 'Needs Review').length;

  return (
    <aside className="fi-panel fi-studio" aria-label="Studio">
      <div className="fi-panel__header">
        <h2>Studio</h2>
      </div>

      <span className="fi-section-label">MODULES</span>
      <div className="fi-studio__modules">
        {STUDIO_MODULES.map((module) => (
          <ModuleCard
            key={module.id}
            module={module}
            active={state.currentWorkspaceMode === module.id}
            badge={module.id === 'exceptions' && needsReviewCount > 0 ? needsReviewCount : null}
            onClick={() => dispatch({ type: 'SET_MODE', mode: state.currentWorkspaceMode === module.id ? 'ask' : module.id })}
          />
        ))}
      </div>

      <div className="fi-studio__separator" />

      <span className="fi-section-label">OUTPUTS</span>
      <div className="fi-studio__outputs">
        {OUTPUTS.map((output) => (
          <button key={output.id} type="button" className="fi-output-item" onClick={() => setPreviewOutput(output)}>
            <FileIcon width={16} height={16} />
            <span className="fi-output-item__text">
              <strong>{output.name}</strong>
              <small>{output.version}</small>
            </span>
          </button>
        ))}
      </div>

      {previewOutput ? <OutputPreviewModal output={previewOutput} onClose={() => setPreviewOutput(null)} /> : null}
    </aside>
  );
}
