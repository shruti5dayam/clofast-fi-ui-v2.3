import { useWorkspace } from '../../state/WorkspaceContext.jsx';
import Modal from '../shared/Modal.jsx';
import EmptyState from '../shared/EmptyState.jsx';

// Tracked changes — deliberately built on the same fields/shape as an Audit
// event (actor, before, after, reason, timestamp, status) rather than a
// separate history system, per the "reuse the Audit Trail model" requirement.
export default function WorkbookChangesModal() {
  const { state, dispatch } = useWorkspace();
  if (!state.workbookChangesOpen) return null;

  const edits = Object.values(state.workbookEdits).sort((a, b) => (a.timestamp > b.timestamp ? -1 : 1));

  return (
    <Modal
      title="Workbook changes"
      subtitle={`${edits.length} tracked change${edits.length === 1 ? '' : 's'} in this workbook`}
      onClose={() => dispatch({ type: 'TOGGLE_WORKBOOK_CHANGES' })}
      width={620}
    >
      {edits.length === 0 ? (
        <EmptyState title="No direct edits yet." description="Edits made in the Workbook will appear here with before/after values, actor and reason." />
      ) : (
        <table className="fi-table fi-table--compact">
          <thead>
            <tr>
              <th>Field</th>
              <th>Before</th>
              <th>After</th>
              <th>Actor</th>
              <th>Time</th>
              <th>Reason</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {edits.map((edit, index) => (
              <tr key={index}>
                <td>{edit.label}</td>
                <td>{edit.previousValue ?? '—'}</td>
                <td>{edit.newValue}</td>
                <td>{edit.actor}</td>
                <td>{edit.timestamp}</td>
                <td>{edit.reason || '—'}</td>
                <td>
                  <span className="fi-chip fi-chip--blue">{edit.status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </Modal>
  );
}
