import { useWorkspace } from '../../state/WorkspaceContext.jsx';
import Button from '../shared/Button.jsx';
import { ChevronRightIcon } from '../shared/icons.jsx';

export default function TemplateCard({ template }) {
  const { state, dispatch } = useWorkspace();
  const selected = state.selectedTemplate?.id === template.id;

  return (
    <div className={`fi-template-card fi-template-card--compact ${selected ? 'is-selected' : ''}`}>
      <button
        type="button"
        className="fi-template-card__summary"
        onClick={() => dispatch({ type: 'PREVIEW_TEMPLATE', template })}
      >
        <span className="fi-template-card__summary-text">
          <span className="cf-v2-template-title"><strong>{template.name}</strong><em className={`is-${template.availability.toLowerCase()}`}>{template.availability}</em></span>
          <small><b>Question</b>{template.question}</small>
        </span>
        <ChevronRightIcon width={14} height={14} />
      </button>
      <div className="fi-template-card__meta">
        <span><b>Business purpose</b>{template.goal}</span>
        <span><b>Required sources</b>{template.requiredSources.join(', ')}</span>
        <span><b>Expected outputs</b>{template.outputs.join(', ')}</span>
        <span><b>Availability</b>{template.availability}</span>
      </div>
      <div className="fi-template-card__actions">
        <Button variant="secondary" size="sm" onClick={() => dispatch({ type: 'PREVIEW_TEMPLATE', template })}>Preview workflow</Button>
        <Button variant={selected ? 'secondary' : 'primary'} size="sm" onClick={() => dispatch({ type: 'USE_TEMPLATE', template })}>
          {selected ? 'In analysis plan' : 'Use template'}
        </Button>
      </div>
    </div>
  );
}
