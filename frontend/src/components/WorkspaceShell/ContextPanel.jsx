import { X } from '@phosphor-icons/react';
import { useWorkspace } from '../../state/WorkspaceContext.jsx';
import SourcesPanel from '../Sources/SourcesPanel.jsx';
import TemplatesPanel from '../Sources/TemplatesPanel.jsx';
import AgentFlowPanel from '../AgentFlow/AgentFlowPanel.jsx';

const TITLES = {
  sources: ['Sources', 'Choose the data used in this run.'],
  templates: ['Templates', 'Start from a controlled finance workflow.'],
  flow: ['Agent Flow', 'Inspect the active workflow and review point.'],
};

export default function ContextPanel() {
  const { state, dispatch } = useWorkspace();
  if (!state.activeContextPanel) return null;

  const [title, subtitle] = TITLES[state.activeContextPanel];

  return (
    <aside className="cf-context-panel" aria-label={title}>
      <div className="cf-context-panel__head">
        <div><h2>{title}</h2><p>{subtitle}</p></div>
        <button type="button" aria-label={`Close ${title}`} onClick={() => dispatch({ type: 'CLOSE_CONTEXT_PANEL' })}><X size={18} /></button>
      </div>
      <div className="cf-context-panel__body">
        {state.activeContextPanel === 'sources' ? <SourcesPanel /> : null}
        {state.activeContextPanel === 'templates' ? <TemplatesPanel /> : null}
        {state.activeContextPanel === 'flow' ? <AgentFlowPanel /> : null}
      </div>
    </aside>
  );
}
