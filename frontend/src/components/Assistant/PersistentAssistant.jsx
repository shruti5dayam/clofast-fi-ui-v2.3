import { useState, useRef, useEffect } from 'react';
import { useWorkspace } from '../../state/WorkspaceContext.jsx';
import { ASSISTANT_MODULE_LABEL } from '../../state/workspaceReducer.js';
import { matchNavigationIntent } from '../../services/navigation/navigationIntent.js';
import { sendAssistantMessage, describeProvider } from '../../services/ai/chatService.js';
import { buildAssistantContext } from '../../services/ai/buildContext.js';
import { ArrowsClockwise, CaretDown, CaretRight, Sparkle, WarningCircle } from '@phosphor-icons/react';
import Button from '../shared/Button.jsx';
import { getContextualPrompts } from '../../data/v2DemoData.js';

const PLACEHOLDER_BY_MODE = {
  ask: 'Tell CloFast what you want to create, analyze or investigate…',
  templateRoadmap: 'Ask CloFast to adjust this template or add a requirement…',
  workflowPreview: 'Ask CloFast about this proposed workflow…',
  overview: 'Ask CloFast about this financial review…',
  workbook: 'Ask CloFast about this workbook…',
  pnl: 'Ask CloFast about this P&L…',
  result: 'Ask CloFast about this P&L…',
  trialBalance: 'Ask CloFast about this Trial Balance…',
  analytics: 'Ask CloFast about these trends…',
  cashFlow: 'Ask CloFast about this cash flow…',
  forecastRisk: 'Ask CloFast about this forecast and risk outlook…',
  exceptions: 'Ask CloFast about these exceptions…',
  agentFlow: 'Ask CloFast about this workflow…',
  auditTrail: 'Ask CloFast about this activity…',
  outputPreview: 'Ask CloFast about this generated output…',
};

const EMPTY_STATE_SUGGESTIONS = {
  ask: ['Generate the current-period P&L and tell me what needs attention.', 'Investigate why gross margin changed.', 'Compare the selected store with its comparison period.', 'Review transactions requiring approval.'],
  templateRoadmap: ['Add a store comparison to this template.', 'What inputs are still required?', 'Which steps require human approval?'],
  workflowPreview: ['Why are these steps included?', 'What will require Finance review?', 'What outputs will this create?'],
  overview: ['What needs my attention?', 'Summarize this financial review.', 'What changed versus the selected comparison period?'],
  pnl: ['Why did gross margin decline?', 'Which expenses changed the most?', 'Compare this period with the selected comparison period.'],
  result: ['Why did gross margin decline?', 'Which expenses changed the most?', 'Compare this period with the selected comparison period.'],
  exceptions: ['Which exception should I review first?', 'Why was this mapping suggested?', 'Show high-confidence recommendations.'],
  workbook: ['Explain this row.', 'What changed in this workbook?', 'What still needs review?'],
  trialBalance: ['Does this Trial Balance look right?', 'What is still pending approval?'],
  analytics: ['What is driving the biggest change?', 'Which store contributed the most?'],
  cashFlow: ['Why did cash decline?', 'Which outflows were unusual?', 'Show the evidence behind closing cash.'],
  forecastRisk: ['What drives the threshold risk?', 'How uncertain is this forecast?', 'What should Finance investigate first?'],
  agentFlow: ['Why does Finance Review require my attention?', 'What did CloFast do automatically?'],
  auditTrail: ['What changed here?', 'Summarize recent activity.'],
  outputPreview: ['Summarize this output.', 'What should Finance review?', 'Which source data shaped this result?'],
};

function contextualActionsFor(state) {
  // Application code — not the LLM — decides which follow-up actions are
  // actually available, based on what evidence/records genuinely exist.
  const actions = [];
  if (state.currentWorkspaceMode === 'pnl' || state.currentWorkspaceMode === 'result') {
    actions.push({ label: 'View evidence', type: 'OPEN_EVIDENCE', kind: 'insight', key: 'gross-margin' });
  }
  if (state.currentWorkspaceMode === 'exceptions' && state.selectedExceptionId) {
    actions.push({ label: 'View exception evidence', type: 'OPEN_EVIDENCE', kind: 'exception', key: state.selectedExceptionId });
  }
  if (state.currentWorkspaceMode === 'workbook' && state.selectedWorkbookRow?.rowId?.startsWith?.('ledger')) {
    actions.push({ label: 'Open P&L', type: 'SET_MODE', mode: 'pnl' });
  }
  return actions;
}

export default function PersistentAssistant() {
  const { state, dispatch } = useWorkspace();
  const [draft, setDraft] = useState('');
  const [confirmingReset, setConfirmingReset] = useState(false);
  const listRef = useRef(null);
  const moduleLabel = ASSISTANT_MODULE_LABEL[state.currentWorkspaceMode] || 'Workspace';
  const placeholder = PLACEHOLDER_BY_MODE[state.currentWorkspaceMode] || 'Ask CloFast anything about this…';
  const reviewCount = state.exceptions.filter((item) => item.status === 'Needs Review').length;
  const assistantLead = (state.workflowStatus === 'needsReview' || state.activeRun.status === 'Needs Review')
    ? `${reviewCount} exceptions still need Finance review`
    : `Ask about ${moduleLabel}`;
  const contextLabel = `${state.activeRun.name} · ${state.runScope.entity} · ${state.runScope.reportingPeriodLabel} · ${moduleLabel} · ${state.selectedSources.length} sources${state.selectedTemplate ? ` · ${state.selectedTemplate.name}` : ''}`;
  const contextualSuggestions = getContextualPrompts(state);

  useEffect(() => {
    if (!state.composerPrefill) return;
    setDraft(state.composerPrefill);
    dispatch({ type: 'CONSUME_COMPOSER_PREFILL' });
  }, [state.composerPrefill, dispatch]);

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [state.assistantMessages, state.assistantLoading, state.assistantError]);

  async function handleSend(overrideText) {
    const text = (overrideText ?? draft).trim();
    if (!text || state.assistantLoading) return;
    setDraft('');

    const navIntent = matchNavigationIntent(text);
    if (navIntent) {
      if (navIntent.mode === '__flow__') {
        if (['running', 'paused', 'needsReview'].includes(state.workflowStatus)) {
          dispatch({ type: 'TOGGLE_CONTEXT_PANEL', panel: 'flow' });
        } else {
          dispatch({ type: 'PROTOTYPE_ACTION', label: 'No active Agent Flow — start a workflow first' });
        }
      } else {
        dispatch({ type: 'ASSISTANT_NAV', text, mode: navIntent.mode, label: navIntent.label });
      }
      return;
    }

    // In the primary Ask workspace, the persistent bottom chat is the request
    // composer for the agent workflow. This keeps one chat surface across the
    // product instead of duplicating a second composer in the center.
    if (state.currentWorkspaceMode === 'ask') {
      const requestText = state.selectedTemplate
        ? `${state.selectedTemplate.requestText} Additional instruction: ${text}`
        : text;
      dispatch({ type: 'CREATE_ANALYSIS_PLAN', text: requestText, fromAssistant: true });
      return;
    }

    const historySnapshot = state.assistantMessages;
    const context = buildAssistantContext(state);
    dispatch({ type: 'ASSISTANT_SEND_START', text });

    try {
      const { text: replyText } = await sendAssistantMessage({ history: historySnapshot, latestText: text, context });
      dispatch({ type: 'ASSISTANT_SEND_SUCCESS', text: replyText, actions: contextualActionsFor(state) });
    } catch (error) {
      dispatch({
        type: 'ASSISTANT_SEND_ERROR',
        error: {
          message: 'Make sure Ollama is running locally and the configured model is available.',
          code: error?.code || 'PROVIDER_UNAVAILABLE',
          lastText: text,
        },
      });
    }
  }

  function handleRetry() {
    const lastText = state.assistantError?.lastText;
    dispatch({ type: 'CLEAR_ASSISTANT_ERROR' });
    if (lastText) handleSend(lastText);
  }

  function runAction(action) {
    if (action.type === 'OPEN_EVIDENCE') dispatch({ type: 'OPEN_EVIDENCE', kind: action.kind, key: action.key });
    else if (action.type === 'SET_MODE') dispatch({ type: 'SET_MODE', mode: action.mode });
  }

  const provider = describeProvider();

  return (
    <div className={`fi-assistant ${state.assistantExpanded ? 'is-expanded' : ''}`}>
      {state.assistantExpanded ? (
        <div className="fi-assistant__panel">
          <div className="fi-assistant__panel-head">
            <span className="fi-mini-orb">
              <Sparkle size={13} weight="fill" />
            </span>
            <div>
              <strong>CloFast Financial Intelligence Assistant</strong>
              <span className="fi-muted">
                {contextLabel}
              </span>
            </div>
            <button
              type="button"
              className="fi-assistant__new-chat"
              title="Start new conversation"
              onClick={() => (state.assistantMessages.length ? setConfirmingReset(true) : dispatch({ type: 'START_NEW_ASSISTANT_CONVERSATION' }))}
            >
              <ArrowsClockwise size={14} /> New chat
            </button>
            <button
              type="button"
              className="fi-icon-btn"
              aria-label="Collapse assistant"
              onClick={() => dispatch({ type: 'SET_ASSISTANT_EXPANDED', expanded: false })}
            >
              <CaretDown size={16} />
            </button>
          </div>

          <div className="fi-assistant__log" ref={listRef} aria-live="polite">
            {state.assistantMessages.length === 0 ? (
              <div className="fi-assistant__empty">
                <strong className="fi-assistant__greeting">{assistantLead}</strong>
                <p className="fi-muted">The assistant keeps the current run, source, template and module context.</p>
                <div className="fi-assistant__suggestions">
                  {(contextualSuggestions.length ? contextualSuggestions : (EMPTY_STATE_SUGGESTIONS[state.currentWorkspaceMode] || EMPTY_STATE_SUGGESTIONS.overview)).map((s) => (
                    <button key={s} type="button" className="fi-prompt-chip" onClick={() => setDraft(s)}>
                      <Sparkle size={13} />
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              state.assistantMessages.map((message, index) => (
                <div key={index} className={`fi-assistant-message fi-assistant-message--${message.role}`}>
                  <span className="fi-assistant-message__role">
                    {message.role === 'user' ? 'YOU' : 'CLOFAST FINANCIAL INTELLIGENCE'}
                  </span>
                  <p>{message.text}</p>
                  {message.actions && message.actions.length ? (
                    <div className="fi-assistant-message__actions">
                      {message.actions.map((action) => (
                        <button key={action.label} type="button" className="fi-link-btn" onClick={() => runAction(action)}>
                          {action.label} →
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
              ))
            )}

            {state.assistantLoading ? (
              <div className="fi-assistant-message fi-assistant-message--assistant fi-assistant-message--loading">
                <span className="fi-assistant-message__role">CLOFAST FINANCIAL INTELLIGENCE</span>
                <p className="fi-muted">CloFast is analyzing the current financial context…</p>
              </div>
            ) : null}

            {state.assistantError ? (
              <div className="fi-assistant-error">
                <WarningCircle size={16} weight="fill" />
                <div>
                  <strong>CloFast AI is unavailable</strong>
                  <p className="fi-muted">{state.assistantError.message}</p>
                  <span className="fi-assistant-error__provider">
                    Provider: {provider.id} · Model: {provider.model}
                  </span>
                </div>
                <div className="fi-assistant-error__actions">
                  <Button variant="secondary" size="sm" onClick={handleRetry}>
                    Retry
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => dispatch({ type: 'CLEAR_ASSISTANT_ERROR' })}>
                    Dismiss
                  </Button>
                </div>
              </div>
            ) : null}
          </div>

          {confirmingReset ? (
            <div className="fi-assistant__confirm">
              <span>Start a new conversation? Your current financial workspace will remain unchanged.</span>
              <div>
                <Button variant="ghost" size="sm" onClick={() => setConfirmingReset(false)}>
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    dispatch({ type: 'START_NEW_ASSISTANT_CONVERSATION' });
                    setConfirmingReset(false);
                  }}
                >
                  Start New Conversation
                </Button>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      <form
        className="fi-assistant__dock"
        onSubmit={(event) => {
          event.preventDefault();
          handleSend();
        }}
      >
        <span className="fi-mini-orb">
          <Sparkle size={13} weight="fill" />
        </span>
        <label htmlFor="assistant-composer" className="fi-visually-hidden">
          Ask CloFast
        </label>
        <input
          id="assistant-composer"
          type="text"
          placeholder={placeholder}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          disabled={state.assistantLoading}
        />
        <span className="fi-assistant__dock-context fi-muted">
          {contextLabel}
        </span>
        <button
          type="button"
          className="fi-icon-btn"
          title="Start new conversation"
          aria-label="Start new conversation"
          onClick={() => (state.assistantMessages.length ? setConfirmingReset(true) : dispatch({ type: 'START_NEW_ASSISTANT_CONVERSATION' }))}
        >
          <ArrowsClockwise size={15} />
        </button>
        {!state.assistantExpanded ? (
          <button
            type="button"
            className="fi-icon-btn"
            title="Expand conversation"
            aria-label="Expand conversation"
            onClick={() => dispatch({ type: 'SET_ASSISTANT_EXPANDED', expanded: true })}
          >
            <CaretRight size={15} />
          </button>
        ) : null}
        <Button variant="primary" size="sm" type="submit" disabled={state.assistantLoading}>
          Send
        </Button>
      </form>
    </div>
  );
}
