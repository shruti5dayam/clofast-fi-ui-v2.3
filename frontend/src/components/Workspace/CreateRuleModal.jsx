import { useState } from 'react';
import { useWorkspace } from '../../state/WorkspaceContext.jsx';
import { GL_ACCOUNTS } from '../../data/mockData.js';
import Modal from '../shared/Modal.jsx';
import Button from '../shared/Button.jsx';

export default function CreateRuleModal() {
  const { state, dispatch } = useWorkspace();
  const exception = state.exceptions.find((e) => e.id === state.createRuleFor);
  const [ruleName, setRuleName] = useState('');
  const [condition, setCondition] = useState('');
  const [glCode, setGlCode] = useState(GL_ACCOUNTS[0].code);
  const [scope, setScope] = useState('This entity only');

  if (!exception) return null;

  function save() {
    dispatch({
      type: 'CREATE_RULE',
      exceptionId: exception.id,
      ruleName: ruleName || `Vendor: ${exception.vendor}`,
      condition: condition || `Vendor contains "${exception.vendor}"`,
      glCode,
      scope,
    });
  }

  return (
    <Modal
      title="Create rule"
      subtitle="Saves a draft rule only — it is not automatically published to production."
      onClose={() => dispatch({ type: 'CLOSE_CREATE_RULE' })}
      width={460}
      footer={
        <>
          <Button variant="ghost" onClick={() => dispatch({ type: 'CLOSE_CREATE_RULE' })}>
            Cancel
          </Button>
          <Button variant="primary" onClick={save}>
            Save draft rule
          </Button>
        </>
      }
    >
      <label className="fi-field-label" htmlFor="rule-name">
        Rule name
      </label>
      <input
        id="rule-name"
        type="text"
        placeholder={`Vendor: ${exception.vendor}`}
        value={ruleName}
        onChange={(event) => setRuleName(event.target.value)}
      />

      <label className="fi-field-label" htmlFor="rule-condition">
        Vendor / memo condition
      </label>
      <input
        id="rule-condition"
        type="text"
        placeholder={`Vendor contains "${exception.vendor}"`}
        value={condition}
        onChange={(event) => setCondition(event.target.value)}
      />

      <label className="fi-field-label" htmlFor="rule-gl">
        GL output
      </label>
      <select id="rule-gl" value={glCode} onChange={(event) => setGlCode(event.target.value)}>
        {GL_ACCOUNTS.map((account) => (
          <option key={account.code} value={account.code}>
            {account.code} — {account.name}
          </option>
        ))}
      </select>

      <label className="fi-field-label" htmlFor="rule-scope">
        Scope
      </label>
      <select id="rule-scope" value={scope} onChange={(event) => setScope(event.target.value)}>
        <option>This entity only</option>
        <option>All entities</option>
        <option>This store only</option>
      </select>

      <p className="fi-muted fi-modal__hint">
        Status will be <strong>Draft Rule</strong> — CloFast never publishes a rule to production automatically.
      </p>
    </Modal>
  );
}
