import { useMemo, useState } from 'react';
import { useWorkspace } from '../../state/WorkspaceContext.jsx';
import { buildTemplateRoadmap } from '../../data/templateCatalog.js';
import Button from '../shared/Button.jsx';
import TypeTag from '../shared/TypeTag.jsx';
import { CheckIcon, PlusIcon, SparkleIcon } from '../shared/icons.jsx';

export default function TemplateRoadmapView() {
  const { state, dispatch } = useWorkspace();
  const template = state.selectedTemplate;
  const initialRoadmap = useMemo(() => buildTemplateRoadmap(template), [template]);
  const [disabled, setDisabled] = useState(new Set());
  const [editing, setEditing] = useState(false);

  if (!template) return null;

  function toggleStep(step) {
    if (!step.optional || !editing) return;
    setDisabled((current) => {
      const next = new Set(current);
      if (next.has(step.id)) next.delete(step.id);
      else next.add(step.id);
      return next;
    });
  }

  return (
    <div className="fi-center-view fi-template-roadmap-view">
      <div className="fi-template-roadmap__head">
        <div>
          <span className="fi-eyebrow">Template · Workflow Roadmap</span>
          <h1>{template.name}</h1>
          <p className="fi-muted">{template.goal}</p>
        </div>
        <div className="fi-template-roadmap__head-actions">
          <Button variant="secondary" size="sm" onClick={() => setEditing((value) => !value)}>
            {editing ? 'Done editing' : 'Customize steps'}
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setDisabled(new Set())}>Reset</Button>
        </div>
      </div>

      <section className="fi-template-roadmap__inputs">
        <div>
          <span className="fi-section-label">REQUIRED INPUTS</span>
          <div className="fi-template-roadmap__chips">
            {template.requiredSources.map((source) => <span key={source} className="fi-summary-chip">{source}</span>)}
          </div>
        </div>
        <div>
          <span className="fi-section-label">EXPECTED OUTPUTS</span>
          <div className="fi-template-roadmap__chips">
            {template.outputs.map((output) => <span key={output} className="fi-output-chip">{output}</span>)}
          </div>
        </div>
      </section>

      <div className="fi-template-roadmap__flow" aria-label="Template workflow roadmap">
        {initialRoadmap.map((group, groupIndex) => (
          <section className="fi-roadmap-main" key={group.id}>
            <div className="fi-roadmap-main__marker">{String.fromCharCode(65 + groupIndex)}</div>
            <div className="fi-roadmap-main__content">
              <div className="fi-roadmap-main__head">
                <div>
                  <span>{group.code}</span>
                  <h3>{group.title}</h3>
                  <p className="fi-muted">{group.description}</p>
                </div>
              </div>
              <div className="fi-roadmap-substeps">
                {group.steps.map((step) => {
                  const isDisabled = disabled.has(step.id);
                  return (
                    <button
                      key={step.id}
                      type="button"
                      className={`fi-roadmap-substep ${isDisabled ? 'is-disabled' : ''} ${editing && step.optional ? 'is-editable' : ''}`}
                      onClick={() => toggleStep(step)}
                    >
                      <span className="fi-roadmap-substep__code">{step.code}</span>
                      <span className="fi-roadmap-substep__copy">
                        <strong>{step.label}</strong>
                        <small>{step.optional ? 'Optional / configurable' : 'Required step'}</small>
                      </span>
                      <TypeTag type={step.type} />
                      {isDisabled ? <span className="fi-roadmap-substep__state">Skipped</span> : <CheckIcon width={14} height={14} />}
                    </button>
                  );
                })}
                {editing ? (
                  <button type="button" className="fi-roadmap-add" onClick={() => dispatch({ type: 'PROTOTYPE_ACTION', label: 'Add workflow step' })}>
                    <PlusIcon width={14} height={14} /> Add optional step
                  </button>
                ) : null}
              </div>
            </div>
          </section>
        ))}
      </div>

      <div className="fi-template-roadmap__actions">
        <Button
          variant="primary"
          icon={<SparkleIcon width={14} height={14} />}
          onClick={() => dispatch({ type: 'SUBMIT_REQUEST', text: template.requestText, fromTemplate: true })}
        >
          Preview workflow
        </Button>
        <span className="fi-muted">Template selection prepares a workflow. It does not execute until you confirm Run.</span>
      </div>
    </div>
  );
}
