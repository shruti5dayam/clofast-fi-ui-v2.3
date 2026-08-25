import { useWorkspace } from '../../state/WorkspaceContext.jsx';
import { AGENTS } from '../../data/mockData.js';
import { ArrowsClockwise, ChartLineUp, GridFour, ShieldCheck } from '@phosphor-icons/react';

const AGENT_ICONS = {
  'financial-intelligence': ChartLineUp,
  reconciliation: ArrowsClockwise,
  insurance: ShieldCheck,
};

// Thin, icon-led, platform-level rail. Communicates that CloFast is a
// platform of agents (Agent Hub + Financial Intelligence + Reconciliation +
// Insurance placeholder), separate from the Studio module switcher which
// operates *inside* the active agent.
export default function AgentRail() {
  const { state, dispatch } = useWorkspace();

  return (
    <nav className="fi-agent-rail" aria-label="CloFast agent platform">
      <button
        type="button"
        className="fi-agent-rail__item fi-agent-rail__hub"
        onClick={() => dispatch({ type: 'OPEN_AGENT_HUB' })}
        title="Agent Hub"
      >
        <GridFour size={19} weight="bold" />
        <span className="fi-agent-rail__tooltip">Agent Hub</span>
      </button>

      <div className="fi-agent-rail__separator" />

      {AGENTS.map((agent) => {
        const Icon = AGENT_ICONS[agent.id] || ChartLineUp;
        const isActive = state.activeAgent === agent.id;
        return (
          <button
            key={agent.id}
            type="button"
            className={`fi-agent-rail__item ${isActive ? 'is-active' : ''} ${!agent.available ? 'is-disabled' : ''}`}
            onClick={() => agent.available && dispatch({ type: 'SET_ACTIVE_AGENT', agent: agent.id })}
            disabled={!agent.available}
            title={agent.available ? agent.name : `${agent.name} — Coming Soon`}
            aria-current={isActive ? 'true' : undefined}
          >
            <Icon size={19} weight={isActive ? 'fill' : 'regular'} />
            <span className="fi-agent-rail__tooltip">
              {agent.name}
              {!agent.available ? ' · Coming Soon' : ''}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
