import { WorkspaceProvider, useWorkspace } from './state/WorkspaceContext.jsx';
import TopBar from './components/TopBar/TopBar.jsx';
import WorkspaceCenter from './components/Workspace/WorkspaceCenter.jsx';
import EvidenceDrawer from './components/Evidence/EvidenceDrawer.jsx';
import Toast from './components/shared/Toast.jsx';
import AgentRail from './components/AgentRail/AgentRail.jsx';
import AgentHub from './components/AgentRail/AgentHub.jsx';
import ReconciliationWorkspace from './components/AgentRail/ReconciliationWorkspace.jsx';
import WorkspaceToolbar from './components/WorkspaceShell/WorkspaceToolbar.jsx';
import ContextPanel from './components/WorkspaceShell/ContextPanel.jsx';
import OutputsDrawer from './components/WorkspaceShell/OutputsDrawer.jsx';

function AppBody() {
  const { state } = useWorkspace();

  if (state.agentHubOpen || !state.activeAgent) return <AgentHub />;

  return (
    <>
      <TopBar />
      <div className="fi-app__body">
        <AgentRail />
        <div className="fi-agent-workspace">
          {state.activeAgent === 'financial-intelligence' ? (
            <>
              <WorkspaceToolbar />
              <div
                className={`fi-focused-shell ${state.activeContextPanel ? 'has-context-panel' : ''} ${state.outputsDrawerOpen ? 'has-output-drawer' : ''}`}
              >
                <ContextPanel />
                <WorkspaceCenter />
                <OutputsDrawer />
              </div>
            </>
          ) : (
            <ReconciliationWorkspace />
          )}
        </div>
      </div>
    </>
  );
}

export default function App() {
  return (
    <WorkspaceProvider>
      <div className="fi-app">
        <AppBody />
        <EvidenceDrawer />
        <Toast />
      </div>
    </WorkspaceProvider>
  );
}
