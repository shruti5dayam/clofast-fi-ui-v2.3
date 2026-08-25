import { useWorkspace } from '../../state/WorkspaceContext.jsx';
import Popover from '../shared/Popover.jsx';
import StatusChip from '../shared/StatusChip.jsx';
import { ChevronDownIcon } from '../shared/icons.jsx';

export default function RunSelector() {
  const { state, dispatch } = useWorkspace();
  const open = state.openMenu === 'runSelector';

  return (
    <div className="fi-topbar__control">
      <button
        type="button"
        className="fi-run-name-btn"
        onClick={() => dispatch({ type: 'SET_OPEN_MENU', menu: open ? null : 'runSelector' })}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className="fi-run-name-btn__text">{state.activeRun.name}</span>
        <ChevronDownIcon width={14} height={14} />
      </button>
      <Popover open={open} onClose={() => dispatch({ type: 'SET_OPEN_MENU', menu: null })} width={320}>
        <div className="fi-popover__header">Previous runs</div>
        <ul className="fi-menu-list" role="listbox">
          {state.runs.map((run) => (
            <li key={run.id}>
              <button
                type="button"
                className={`fi-menu-list__item ${run.id === state.activeRun.id ? 'is-active' : ''}`}
                onClick={() => {
                  dispatch({ type: 'SET_RUN', runId: run.id });
                  dispatch({ type: 'SET_OPEN_MENU', menu: null });
                }}
              >
                <span className="fi-menu-list__item-main">
                  <strong>{run.name}</strong>
                  <small>{run.period}</small>
                </span>
                <StatusChip status={run.status} />
              </button>
            </li>
          ))}
        </ul>
      </Popover>
    </div>
  );
}
