import { useState } from 'react';
import Modal from '../shared/Modal.jsx';
import Button from '../shared/Button.jsx';

const REASONS = [
  'Not a valid business expense',
  'Duplicate transaction',
  'Wrong period',
  'Needs vendor follow-up',
  'Other',
];

export default function RejectReasonModal({ exception, onClose, onConfirm }) {
  const [reason, setReason] = useState(REASONS[0]);
  const [note, setNote] = useState('');

  return (
    <Modal
      title={`Reject suggestion — ${exception.vendor}`}
      subtitle="Select a reason before rejecting this AI suggestion."
      onClose={onClose}
      width={420}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" onClick={() => onConfirm(note ? `${reason} — ${note}` : reason)}>
            Reject
          </Button>
        </>
      }
    >
      <label className="fi-field-label" htmlFor="reject-reason">
        Reason
      </label>
      <select id="reject-reason" value={reason} onChange={(event) => setReason(event.target.value)}>
        {REASONS.map((r) => (
          <option key={r} value={r}>
            {r}
          </option>
        ))}
      </select>
      <label className="fi-field-label" htmlFor="reject-note">
        Note (optional)
      </label>
      <textarea id="reject-note" rows={2} value={note} onChange={(event) => setNote(event.target.value)} />
    </Modal>
  );
}
