import { useState } from 'react';
import { useWorkspace } from '../../state/WorkspaceContext.jsx';
import Modal from '../shared/Modal.jsx';
import Button from '../shared/Button.jsx';

export default function EditInChatModal() {
  const { state, dispatch } = useWorkspace();
  const [text, setText] = useState('Also compare DD13 and DD14.');

  if (!state.editInChatOpen) return null;

  return (
    <Modal
      title="Edit in Chat"
      subtitle="Amend the request in plain language — the proposed workflow updates automatically."
      onClose={() => dispatch({ type: 'CLOSE_EDIT_IN_CHAT' })}
      width={480}
      footer={
        <>
          <Button variant="ghost" onClick={() => dispatch({ type: 'CLOSE_EDIT_IN_CHAT' })}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={() => text.trim() && dispatch({ type: 'AMEND_WORKFLOW', text: text.trim() })}
          >
            Update workflow
          </Button>
        </>
      }
    >
      <label htmlFor="edit-in-chat-input" className="fi-field-label">
        Additional instruction
      </label>
      <textarea
        id="edit-in-chat-input"
        rows={3}
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="e.g. Also compare DD13 and DD14."
      />
      <p className="fi-muted fi-modal__hint">Your update will be reflected in the workflow preview before the run begins.</p>
    </Modal>
  );
}
