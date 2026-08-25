import { useWorkspace } from '../../state/WorkspaceContext.jsx';
import Popover from '../shared/Popover.jsx';
import { DotsIcon } from '../shared/icons.jsx';

export default function MoreMenu({ onViewRunDetails }) {
  const { state, dispatch } = useWorkspace();
  const open = state.openMenu === 'moreMenu';

  function close() {
    dispatch({ type: 'SET_OPEN_MENU', menu: null });
  }

  return (
    <div className="fi-topbar__control">
      <button
        type="button"
        className="fi-icon-btn"
        onClick={() => dispatch({ type: 'SET_OPEN_MENU', menu: open ? null : 'moreMenu' })}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="More actions"
      >
        <DotsIcon />
      </button>
      <Popover open={open} onClose={close} align="right" width={220}>
        <ul className="fi-menu-list" role="menu">
          <li>
            <button
              type="button"
              className="fi-menu-list__item"
              role="menuitem"
              onClick={() => {
                close();
                dispatch({ type: 'SET_OPEN_MENU', menu: 'filterManager' });
              }}
            >
              Manage filters
            </button>
          </li>
          <li>
            <button
              type="button"
              className="fi-menu-list__item"
              role="menuitem"
              onClick={() => {
                close();
                onViewRunDetails();
              }}
            >
              View run details
            </button>
          </li>
          <li>
            <button
              type="button"
              className="fi-menu-list__item"
              role="menuitem"
              onClick={() => {
                close();
                dispatch({ type: 'DUPLICATE_RUN' });
              }}
            >
              Duplicate run
            </button>
          </li>
          <li>
            <button
              type="button"
              className="fi-menu-list__item fi-menu-list__item--danger"
              role="menuitem"
              onClick={() => {
                close();
                dispatch({ type: 'RESET_WORKSPACE' });
              }}
            >
              Reset workspace
            </button>
          </li>
        </ul>
      </Popover>
    </div>
  );
}
