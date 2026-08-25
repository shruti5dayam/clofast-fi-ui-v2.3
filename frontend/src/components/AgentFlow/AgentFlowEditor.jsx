import { useEffect, useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Lock, WarningCircle } from '@phosphor-icons/react';
import { useWorkspace } from '../../state/WorkspaceContext.jsx';
import Modal from '../shared/Modal.jsx';
import Button from '../shared/Button.jsx';
import TypeTag from '../shared/TypeTag.jsx';

function sameSteps(left, right) {
  return JSON.stringify(left) === JSON.stringify(right);
}

export default function AgentFlowEditor() {
  const { state, dispatch } = useWorkspace();
  const [draft, setDraft] = useState(() => state.flowSteps.map((step) => ({ ...step })));
  const [showUnsavedWarning, setShowUnsavedWarning] = useState(false);
  const original = state.flowSteps;
  const dirty = !sameSteps(draft, original);
  const currentIndex = Math.max(0, state.workStepIndex);
  const changedStepIds = useMemo(() => draft.filter((step, index) => JSON.stringify(step) !== JSON.stringify(original[index])).map((step) => step.id), [draft, original]);

  useEffect(() => {
    if (!state.flowEditorOpen) return;
    setDraft(state.flowSteps.map((step) => ({ ...step })));
    setShowUnsavedWarning(false);
  }, [state.flowEditorOpen, state.flowSteps]);

  if (!state.flowEditorOpen) return null;

  function updateStep(id, changes) {
    setDraft((steps) => steps.map((step) => step.id === id ? { ...step, ...changes } : step));
  }

  function moveStep(index, direction) {
    const target = index + direction;
    if (target <= currentIndex || target < 0 || target >= draft.length) return;
    const step = draft[index];
    const adjacent = draft[target];
    if (step.required || adjacent.required) return;
    setDraft((steps) => {
      const next = [...steps];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  function requestClose() {
    if (dirty) setShowUnsavedWarning(true);
    else dispatch({ type: 'CLOSE_FLOW_EDITOR' });
  }

  return (
    <Modal
      title="Edit paused Agent Flow"
      subtitle="Frontend simulation · Completed steps stay locked and required deterministic finance steps cannot be disabled or reordered."
      width={980}
      onClose={requestClose}
      footer={
        <>
          <span className="cf-flow-change-summary" aria-live="polite">{changedStepIds.length ? `${changedStepIds.length} step${changedStepIds.length === 1 ? '' : 's'} changed` : 'No changes'}</span>
          <Button variant="ghost" onClick={requestClose}>Cancel</Button>
          <Button variant="secondary" onClick={() => { setDraft(original.map((step) => ({ ...step }))); setShowUnsavedWarning(false); }}>Reset changes</Button>
          <Button variant="primary" disabled={!dirty} onClick={() => dispatch({ type: 'SAVE_FLOW_CHANGES', steps: draft, changedStepIds })}>Save changes</Button>
        </>
      }
    >
      {showUnsavedWarning ? (
        <div className="cf-unsaved-warning" role="alert"><WarningCircle size={18} weight="fill" /><span><strong>Unsaved changes</strong>Discard changes and return to the paused flow?</span><Button size="sm" variant="ghost" onClick={() => setShowUnsavedWarning(false)}>Keep editing</Button><Button size="sm" variant="secondary" onClick={() => dispatch({ type: 'CLOSE_FLOW_EDITOR' })}>Discard</Button></div>
      ) : null}
      <div className="cf-flow-editor-legend"><span><Lock size={14} /> Completed steps are locked</span><span>Required finance steps preserve calculation dependencies</span><span>Optional future steps can be edited, enabled or reordered</span></div>
      <ol className="cf-flow-editor-list">
        {draft.map((step, index) => {
          const completed = index < currentIndex;
          const current = index === currentIndex;
          const editable = !completed;
          const optionalFuture = index > currentIndex && !step.required;
          const focused = state.flowEditorFocusStepId === step.id;
          return (
            <li key={step.id} className={`${focused ? 'is-focused' : ''} ${completed ? 'is-locked' : ''}`}>
              <div className="cf-flow-editor-step__head">
                <span className="cf-flow-editor-step__number">{index + 1}</span>
                <div><strong>{step.label}</strong><small>{completed ? 'Completed · locked' : current ? 'Paused step · editable' : step.required ? 'Future required step' : 'Future optional step'}</small></div>
                {state.editedFlowStepIds.includes(step.id) ? <em className="cf-edited-badge">Edited</em> : null}
                <TypeTag type={step.type} />
                {completed || step.required ? <span className="cf-lock-reason" title={completed ? 'Completed steps cannot be changed.' : 'Required deterministic finance dependencies cannot be disabled or reordered.'}><Lock size={14} />{completed ? 'Locked' : 'Required'}</span> : null}
              </div>
              <div className="cf-flow-editor-fields">
                <label><span>Step instructions</span><textarea rows="2" value={step.instructions} disabled={!editable} onChange={(event) => updateStep(step.id, { instructions: event.target.value })} /></label>
                <label><span>Assigned agent or method</span><input value={step.agent} disabled={!editable} onChange={(event) => updateStep(step.id, { agent: event.target.value })} /></label>
                <label><span>Method label</span><select value={step.type} disabled={!editable} onChange={(event) => updateStep(step.id, { type: event.target.value })}><option>Connector</option><option>Deterministic</option><option>Rules Engine</option><option>AI Assisted</option><option>Human Review</option></select></label>
                <label><span>Source selection</span><input value={step.source} disabled={!editable} onChange={(event) => updateStep(step.id, { source: event.target.value })} /></label>
                <label className="cf-flow-editor-toggle"><input type="checkbox" checked={step.enabled !== false} disabled={!optionalFuture} onChange={(event) => updateStep(step.id, { enabled: event.target.checked })} /><span>Enabled</span><small>{step.required ? 'Required step cannot be disabled.' : completed ? 'Completed state cannot change.' : 'Optional future step may be enabled or disabled.'}</small></label>
                <div className="cf-flow-editor-order"><span>Future-step order</span><button type="button" aria-label={`Move ${step.label} up`} disabled={!optionalFuture || index - 1 <= currentIndex || draft[index - 1]?.required} onClick={() => moveStep(index, -1)}><ArrowUp size={15} /></button><button type="button" aria-label={`Move ${step.label} down`} disabled={!optionalFuture || index === draft.length - 1 || draft[index + 1]?.required} onClick={() => moveStep(index, 1)}><ArrowDown size={15} /></button><small>{optionalFuture ? 'Movement is limited by dependencies.' : 'Reordering is unavailable for required or completed steps.'}</small></div>
              </div>
            </li>
          );
        })}
      </ol>
    </Modal>
  );
}
