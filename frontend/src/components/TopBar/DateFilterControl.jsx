import { useWorkspace } from '../../state/WorkspaceContext.jsx';
import Popover from '../shared/Popover.jsx';
import { ChevronDownIcon, ClockIcon } from '../shared/icons.jsx';

const OPTIONS = ['June 2026', 'August 2026', 'July 2026', 'Q2 2026', 'Custom Range'];
const PERIOD_TO_RANGE = {
  'June 2026': 'Jun 1–30, 2026',
  'August 2026': 'Aug 1–31, 2026',
  'July 2026': 'Jul 1–31, 2026',
  'Q2 2026': 'Apr 1 – Jun 30, 2026',
  'Custom Range': 'Custom range',
};

export function periodToRangeLabel(period) {
  return PERIOD_TO_RANGE[period] || period;
}

export default function DateFilterControl() {
  const { state, dispatch } = useWorkspace();
  const open = state.openMenu === 'dateFilter';

  return (
    <div className="fi-topbar__control">
      <button
        type="button"
        className="fi-compact-btn"
        onClick={() => dispatch({ type: 'SET_OPEN_MENU', menu: open ? null : 'dateFilter' })}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <ClockIcon width={14} height={14} />
        {periodToRangeLabel(state.reportingPeriod)}
        <ChevronDownIcon width={13} height={13} />
      </button>
      <Popover open={open} onClose={() => dispatch({ type: 'SET_OPEN_MENU', menu: null })} align="right" width={200}>
        <div className="fi-popover__header">Reporting period</div>
        <ul className="fi-menu-list" role="listbox">
          {OPTIONS.map((option) => (
            <li key={option}>
              <button
                type="button"
                className={`fi-menu-list__item ${option === state.reportingPeriod ? 'is-active' : ''}`}
                onClick={() => {
                  dispatch({ type: 'SET_REPORTING_PERIOD', period: option });
                  dispatch({ type: 'SET_OPEN_MENU', menu: null });
                }}
              >
                <span>{option}</span>
              </button>
            </li>
          ))}
        </ul>
      </Popover>
    </div>
  );
}
