import { useEffect, useRef } from 'react';
import {
  ChartBar,
  ChartLine,
  CheckSquareOffset,
  CurrencyCircleDollar,
  FileText,
  GridFour,
  Notebook,
  Scales,
  ShieldWarning,
} from '@phosphor-icons/react';
import { useWorkspace } from '../../state/WorkspaceContext.jsx';

const MODULES = [
  { id: 'overview', label: 'Overview', description: 'Run summary', icon: GridFour },
  { id: 'workbook', label: 'Workbook / General Ledger', description: 'Working transactions and schedules', icon: Notebook },
  { id: 'pnl', label: 'P&L', description: 'Profit and loss', icon: ChartBar },
  { id: 'trialBalance', label: 'Proposed Trial Balance', description: 'GL balances', icon: Scales },
  { id: 'cashFlow', label: 'Cash Flow', description: 'Inflows, outflows and cash movement', icon: CurrencyCircleDollar },
  { id: 'analytics', label: 'Analytics', description: 'What happened and why', icon: ChartLine },
  { id: 'forecastRisk', label: 'Forecast & Risk', description: 'What may happen next · Preview', icon: ShieldWarning, preview: true },
  { id: 'exceptions', label: 'Exceptions', description: 'Items requiring Finance review', icon: CheckSquareOffset, review: true },
  { id: 'auditTrail', label: 'Audit', description: 'Activity and run history', icon: FileText },
];

export default function ModulesLauncher({ anchorRef }) {
  const { state, dispatch } = useWorkspace();
  const menuRef = useRef(null);
  const reviewCount = state.exceptions.filter((item) => item.status === 'Needs Review').length;

  useEffect(() => {
    if (!state.modulesLauncherOpen) return undefined;
    function closeOnOutside(event) {
      if (menuRef.current?.contains(event.target) || anchorRef.current?.contains(event.target)) return;
      dispatch({ type: 'CLOSE_MODULES_LAUNCHER' });
    }
    function closeOnEscape(event) {
      if (event.key === 'Escape') dispatch({ type: 'CLOSE_MODULES_LAUNCHER' });
    }
    document.addEventListener('mousedown', closeOnOutside);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('mousedown', closeOnOutside);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [state.modulesLauncherOpen, dispatch, anchorRef]);

  if (!state.modulesLauncherOpen) return null;

  return (
    <div ref={menuRef} className="cf-modules-menu" role="menu" aria-label="Financial Intelligence modules">
      <div className="cf-modules-menu__head">
        <span>MODULES</span>
        <strong>Open a work surface</strong>
      </div>
      {MODULES.map((module) => {
        const Icon = module.icon;
        const active = state.currentWorkspaceMode === module.id || (module.id === 'pnl' && state.currentWorkspaceMode === 'result');
        return (
          <button
            key={module.id}
            type="button"
            role="menuitem"
            className={`cf-module-row ${active ? 'is-active' : ''} ${module.review && reviewCount ? 'needs-review' : ''}`}
            onClick={() => dispatch({ type: 'SET_MODE', mode: module.id })}
          >
            <span className="cf-module-row__icon"><Icon size={18} /></span>
            <span><strong>{module.label}</strong><small>{module.description}</small></span>
            {module.preview ? <em className="cf-module-row__preview">Preview</em> : null}
            {module.review && reviewCount ? <em>{reviewCount}</em> : null}
          </button>
        );
      })}
    </div>
  );
}
