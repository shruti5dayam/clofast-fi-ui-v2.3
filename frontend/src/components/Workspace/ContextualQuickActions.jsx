import { ChatCircleDots, Eye, Files, Notebook, Sparkle, WarningCircle } from '@phosphor-icons/react';
import { useWorkspace } from '../../state/WorkspaceContext.jsx';

function composerAction(dispatch, text) {
  dispatch({ type: 'PREFILL_ASSISTANT_COMPOSER', text, expand: true });
}

export default function ContextualQuickActions() {
  const { state, dispatch } = useWorkspace();
  const reviewCount = state.exceptions.filter((item) => item.status === 'Needs Review').length;
  const selectedException = state.exceptions.find((item) => item.id === state.selectedExceptionId);
  let actions = [];

  if (state.currentWorkspaceMode === 'ask') return null;

  if (state.currentWorkspaceMode === 'pnl' || state.currentWorkspaceMode === 'result') {
    actions = [
      { label: 'Explain margin change', icon: Sparkle, run: () => composerAction(dispatch, 'Explain the gross-margin change, its financial impact, likely drivers, supporting evidence and confidence limitations.') },
      { label: 'Compare previous period', icon: ChatCircleDots, run: () => composerAction(dispatch, 'Compare this P&L with the previous period and separate revenue, cost and margin effects.') },
      { label: 'View supporting transactions', icon: Eye, run: () => dispatch({ type: 'OPEN_EVIDENCE', kind: 'insight', key: 'gross-margin' }) },
    ];
  } else if (state.currentWorkspaceMode === 'exceptions') {
    actions = [
      { label: 'Review evidence', icon: Eye, run: () => dispatch({ type: 'OPEN_EVIDENCE', kind: 'exception', key: selectedException?.id || state.exceptions[0]?.id }) },
      ...(selectedException ? [{ label: 'Create mapping rule', icon: Files, run: () => dispatch({ type: 'OPEN_CREATE_RULE', exceptionId: selectedException.id }) }] : []),
      { label: 'Assign for review', icon: WarningCircle, run: () => dispatch({ type: 'PROTOTYPE_ACTION', label: selectedException ? `Assigned ${selectedException.vendor} for Finance review` : 'Assigned exception queue for Finance review' }) },
      { label: 'Ask CloFast to explain', icon: Sparkle, run: () => composerAction(dispatch, selectedException ? `Explain exception ${selectedException.vendor}, its financial impact, evidence and recommended review.` : 'Explain the highest-impact exception and its supporting evidence.') },
    ];
  } else if (state.currentWorkspaceMode === 'overview') {
    actions = [
      { label: 'Open Workbook', icon: Notebook, run: () => dispatch({ type: 'SET_MODE', mode: 'workbook' }) },
      { label: 'Inspect evidence', icon: Eye, run: () => dispatch({ type: 'OPEN_EVIDENCE', kind: 'insight', key: 'gross-margin' }) },
      ...(reviewCount ? [{ label: `Review ${reviewCount} exceptions`, icon: WarningCircle, run: () => dispatch({ type: 'SET_MODE', mode: 'exceptions' }) }] : []),
      { label: 'Explain this review', icon: Sparkle, run: () => composerAction(dispatch, 'Explain the financial review without confusing profit, bank movement and available cash.') },
    ];
  }

  if (!actions.length) return null;
  return (
    <nav className="cf-contextual-actions" aria-label="Contextual Quick Actions">
      <span>Quick actions</span>
      <div>{actions.map(({ label, icon: Icon, run }) => <button type="button" key={label} onClick={run}><Icon size={15} />{label}</button>)}</div>
    </nav>
  );
}
