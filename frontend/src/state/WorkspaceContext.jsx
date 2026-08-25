import { createContext, useContext, useReducer, useMemo, useEffect } from 'react';
import { workspaceReducer, initialWorkspaceState } from './workspaceReducer.js';
import { fileRecordToSource, listUploadedFiles } from '../services/api/fileApi.js';

const WorkspaceContext = createContext(null);

export function WorkspaceProvider({ children }) {
  const [state, dispatch] = useReducer(workspaceReducer, initialWorkspaceState);

  useEffect(() => {
    let cancelled = false;

    async function loadRealUploads() {
      try {
        const records = await listUploadedFiles();
        if (cancelled) return;
        dispatch({ type: 'SET_REAL_SOURCES', sources: records.map(fileRecordToSource) });
      } catch {
        if (!cancelled) dispatch({ type: 'SET_BACKEND_STATUS', status: 'offline' });
      }
    }

    loadRealUploads();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!state.toast) return undefined;
    const timer = setTimeout(() => dispatch({ type: 'CLEAR_TOAST' }), 3200);
    return () => clearTimeout(timer);
  }, [state.toast]);

  const value = useMemo(() => ({ state, dispatch }), [state]);

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error('useWorkspace must be used within a WorkspaceProvider');
  return ctx;
}
