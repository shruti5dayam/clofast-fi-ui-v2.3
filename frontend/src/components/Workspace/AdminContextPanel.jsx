import { useWorkspace } from '../../state/WorkspaceContext.jsx';
import { GL_ACCOUNTS } from '../../data/mockData.js';

export default function AdminContextPanel() {
  const { state } = useWorkspace();
  return (
    <div className="fi-admin-panel">
      <span className="fi-eyebrow">Admin context</span>
      <div className="fi-admin-panel__grid">
        <div>
          <strong>96</strong>
          <span>Chart of Accounts entries</span>
        </div>
        <div>
          <strong>58</strong>
          <span>Active mapping rules</span>
        </div>
        <div>
          <strong>2</strong>
          <span>Connected systems (Square POS, Business Bank Feed)</span>
        </div>
        <div>
          <strong>{state.auditEvents.length}</strong>
          <span>Audit events logged this run</span>
        </div>
      </div>
      <p className="fi-muted fi-admin-panel__note">
        Representative GL accounts available for remap: {GL_ACCOUNTS.map((a) => a.code).join(', ')}. Full
        administration (rules, COA, permissions) is out of scope for this prototype.
      </p>
    </div>
  );
}
