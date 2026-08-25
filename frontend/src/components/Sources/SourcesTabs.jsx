import { useWorkspace } from '../../state/WorkspaceContext.jsx';

const TABS = [
  { id: 'library', label: 'Sources' },
  { id: 'new', label: 'New' },
  { id: 'templates', label: 'Templates' },
];

export default function SourcesTabs() {
  const { state, dispatch } = useWorkspace();
  return (
    <div className="fi-sources-tabs" role="tablist" aria-label="Sources view">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={state.sourcePanelMode === tab.id}
          className={`fi-sources-tabs__tab ${state.sourcePanelMode === tab.id ? 'is-active' : ''}`}
          onClick={() => dispatch({ type: 'SET_SOURCE_PANEL_MODE', mode: tab.id })}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
