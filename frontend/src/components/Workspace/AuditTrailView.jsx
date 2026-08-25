import { useMemo } from 'react';
import { useWorkspace } from '../../state/WorkspaceContext.jsx';

const ACTOR_TYPE_TONE = { AI: 'purple', Human: 'amber', System: 'muted' };

export default function AuditTrailView() {
  const { state } = useWorkspace();
  const isReadOnly = state.roleView !== 'Finance';

  const events = useMemo(() => [...state.auditEvents].reverse(), [state.auditEvents]);
  const visibleEvents = isReadOnly ? events.slice(0, 12) : events;

  return (
    <div className="fi-center-view fi-audit-view">
      <div className="fi-overview-view__head">
        <span className="fi-eyebrow">Audit Trail · {state.runScope.runId} · {state.runScope.entity} · {state.runScope.reportingPeriod}</span>
        <h1>{isReadOnly ? 'Audit activity (read-only)' : 'Full activity log'}</h1>
        <p className="fi-muted">
          AI suggestions, Finance approvals and system processing are always recorded as separate events.
        </p>
      </div>

      <div className="fi-table-scroll">
        <table className="fi-table fi-table--compact">
          <thead>
            <tr>
              <th>Time</th>
              <th>Actor</th>
              <th>Type</th>
              <th>Action</th>
              <th>Before</th>
              <th>After</th>
              <th>Outcome</th>
            </tr>
          </thead>
          <tbody>
            {visibleEvents.map((event) => (
              <tr key={event.id}>
                <td>{event.time}</td>
                <td>{event.actor}</td>
                <td>
                  <span className={`fi-actor-tag fi-actor-tag--${ACTOR_TYPE_TONE[event.actorType] || 'muted'}`}>
                    {event.actorType}
                  </span>
                </td>
                <td>{event.action}</td>
                <td>{event.before || '—'}</td>
                <td>{event.after || '—'}</td>
                <td>{event.outcome}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
