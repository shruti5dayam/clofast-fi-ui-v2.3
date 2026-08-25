const TONE_BY_TYPE = {
  Deterministic: 'ink',
  'Rules Engine': 'blue',
  'Rules + AI': 'purple',
  'AI Assisted': 'purple',
  AI: 'purple',
  'Human Review': 'amber',
  Human: 'amber',
  'External Connector': 'muted',
  System: 'muted',
};

export default function TypeTag({ type }) {
  const tone = TONE_BY_TYPE[type] || 'muted';
  return (
    <span className={`fi-type-tag fi-type-tag--${tone}`}>
      <span className="fi-type-tag__dot" aria-hidden="true" />
      {type}
    </span>
  );
}
