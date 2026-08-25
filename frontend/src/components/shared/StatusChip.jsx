const TONE_BY_STATUS = {
  Draft: 'neutral',
  Running: 'blue',
  Completed: 'green',
  'Needs Review': 'amber',
  Failed: 'red',
  Waiting: 'neutral',
  Approved: 'green',
  Rejected: 'red',
  'User Modified': 'blue',
  Complete: 'green',
  Published: 'green',
  'AI Suggested': 'purple',
  'System Generated': 'neutral',
  Unmatched: 'amber',
  Paused: 'amber',
  Skipped: 'neutral',
};

export default function StatusChip({ status, tone }) {
  const resolvedTone = tone || TONE_BY_STATUS[status] || 'neutral';
  return <span className={`fi-chip fi-chip--${resolvedTone}`}>{status}</span>;
}
