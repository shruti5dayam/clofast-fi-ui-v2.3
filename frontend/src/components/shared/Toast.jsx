import { useWorkspace } from '../../state/WorkspaceContext.jsx';

export default function Toast() {
  const { state } = useWorkspace();
  if (!state.toast) return null;
  return (
    <div className="fi-toast" role="status">
      {state.toast}
    </div>
  );
}
