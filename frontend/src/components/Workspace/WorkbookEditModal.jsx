import { useState } from 'react';
import Modal from '../shared/Modal.jsx';
import Button from '../shared/Button.jsx';
import { GL_ACCOUNTS } from '../../data/mockData.js';

// Generic controlled-edit dialog reused for every editable Workbook cell.
// type "gl" edits a GL mapping (select, reason required — this materially
// changes financial classification). type "text" edits a free-text field
// like a note or schedule comment (reason optional).
export default function WorkbookEditModal({ target, onClose, onSave }) {
  const isGl = target.type === 'gl';
  const [glCode, setGlCode] = useState('');
  const [textValue, setTextValue] = useState(target.rawValue || '');
  const [reason, setReason] = useState('');

  const canSave = isGl ? Boolean(glCode) && reason.trim().length > 0 : textValue.trim().length > 0;

  function save() {
    if (isGl) {
      const account = GL_ACCOUNTS.find((a) => a.code === glCode);
      onSave({ newValue: `${glCode} — ${account?.name}`, reason: reason.trim() });
    } else {
      onSave({ newValue: textValue.trim(), reason: reason.trim() || null });
    }
  }

  return (
    <Modal
      title={`Edit ${target.label}`}
      subtitle={target.subtitle}
      onClose={onClose}
      width={460}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" disabled={!canSave} onClick={save}>
            Save change
          </Button>
        </>
      }
    >
      <div className="fi-detail-list">
        <div>
          <dt>Current value</dt>
          <dd>{target.previousValueDisplay || '—'}</dd>
        </div>
      </div>

      {isGl ? (
        <>
          <label className="fi-field-label" htmlFor="workbook-edit-gl">
            New GL mapping
          </label>
          <select id="workbook-edit-gl" value={glCode} onChange={(event) => setGlCode(event.target.value)}>
            <option value="" disabled>
              Choose an account…
            </option>
            {GL_ACCOUNTS.map((account) => (
              <option key={account.code} value={account.code}>
                {account.code} — {account.name}
              </option>
            ))}
          </select>
        </>
      ) : (
        <>
          <label className="fi-field-label" htmlFor="workbook-edit-text">
            New value
          </label>
          <textarea id="workbook-edit-text" rows={3} value={textValue} onChange={(event) => setTextValue(event.target.value)} />
        </>
      )}

      <label className="fi-field-label" htmlFor="workbook-edit-reason">
        Reason {isGl ? <span className="fi-text-amber">(required — this changes classification)</span> : <span className="fi-muted">(optional)</span>}
      </label>
      <textarea
        id="workbook-edit-reason"
        rows={2}
        value={reason}
        onChange={(event) => setReason(event.target.value)}
        placeholder="e.g. HVAC repair should be classified as repairs, not utility expense."
      />

      <p className="fi-muted fi-modal__hint">
        Saving marks this field <strong>User Modified</strong> and records the previous value, actor and timestamp in the Audit
        Trail — it never silently overwrites the system-generated value.
      </p>
    </Modal>
  );
}
