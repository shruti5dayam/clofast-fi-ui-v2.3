import { useWorkspace } from '../../state/WorkspaceContext.jsx';
import { CheckIcon, UploadIcon, LinkIcon, ClockIcon, RobotIcon } from '../shared/icons.jsx';

const ICON_BY_KIND = {
  Uploaded: UploadIcon,
  Connected: LinkIcon,
  Reused: ClockIcon,
  AgentOutput: RobotIcon,
};

export default function SourceItem({ source }) {
  const { state, dispatch } = useWorkspace();
  const selected = state.selectedSources.includes(source.id);
  const Icon = ICON_BY_KIND[source.kind] || UploadIcon;

  return (
    <div className={`fi-source-item ${selected ? 'is-selected' : ''}`}>
      <button
        type="button"
        className="fi-source-item__checkbox"
        role="checkbox"
        aria-checked={selected}
        aria-label={`${selected ? 'Deselect' : 'Select'} ${source.title}`}
        onClick={() => dispatch({ type: 'TOGGLE_SOURCE', sourceId: source.id })}
      >
        {selected ? <CheckIcon width={12} height={12} /> : null}
      </button>
      <button
        type="button"
        className="fi-source-item__body"
        onClick={() => dispatch({ type: 'SET_SOURCE_DETAIL', sourceId: source.id })}
      >
        <span className={`fi-source-item__swatch fi-source-item__swatch--${source.kind}`}>
          <Icon width={15} height={15} />
        </span>
        <span className="fi-source-item__text">
          <strong>{source.title}</strong>
          <small>{source.meta}</small>
        </span>
      </button>
    </div>
  );
}
