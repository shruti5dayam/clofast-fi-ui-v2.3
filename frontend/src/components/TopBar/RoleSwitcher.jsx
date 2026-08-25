import { useWorkspace } from '../../state/WorkspaceContext.jsx';
import Popover from '../shared/Popover.jsx';
import { ChevronDownIcon } from '../shared/icons.jsx';

const ROLES = [
  { id: 'Finance', desc: 'Full workspace, exceptions & approvals' },
  { id: 'Owner', desc: 'Read-oriented results & insights' },
  { id: 'Admin', desc: 'Source, rules & control context' },
];

export default function RoleSwitcher() {
  const { state, dispatch } = useWorkspace();
  const open = state.openMenu === 'roleSwitcher';

  return (
    <div className="fi-topbar__control">
      <button
        type="button"
        className="fi-compact-btn"
        onClick={() => dispatch({ type: 'SET_OPEN_MENU', menu: open ? null : 'roleSwitcher' })}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        View as: <strong>{state.roleView}</strong>
        <ChevronDownIcon width={13} height={13} />
      </button>
      <Popover open={open} onClose={() => dispatch({ type: 'SET_OPEN_MENU', menu: null })} align="right" width={260}>
        <div className="fi-popover__header">Prototype view</div>
        <ul className="fi-menu-list" role="listbox">
          {ROLES.map((role) => (
            <li key={role.id}>
              <button
                type="button"
                className={`fi-menu-list__item ${role.id === state.roleView ? 'is-active' : ''}`}
                onClick={() => {
                  dispatch({ type: 'SET_ROLE_VIEW', role: role.id });
                  dispatch({ type: 'SET_OPEN_MENU', menu: null });
                }}
              >
                <span className="fi-menu-list__item-main">
                  <strong>{role.id}</strong>
                  <small>{role.desc}</small>
                </span>
              </button>
            </li>
          ))}
        </ul>
        <p className="fi-popover__footnote">Prototype view switcher — not authentication or production RBAC.</p>
      </Popover>
    </div>
  );
}
