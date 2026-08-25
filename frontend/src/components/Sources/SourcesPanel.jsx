import { useState } from 'react';
import { flattenSources, SOURCES } from '../../data/mockData.js';
import SourceItem from './SourceItem.jsx';
import SourceDetailModal from './SourceDetailModal.jsx';
import ManageSourcesModal from './ManageSourcesModal.jsx';
import SourcesNewPanel from './SourcesNewPanel.jsx';
import { useWorkspace } from '../../state/WorkspaceContext.jsx';
import { CaretDown, CaretRight, Trash } from '@phosphor-icons/react';

function Section({ label, items }) {
  if (!items.length) return null;
  return (
    <div className="fi-sources__section">
      <span className="fi-section-label">{label}</span>
      <div className="fi-sources__list">
        {items.map((source) => <SourceItem key={source.id} source={source} />)}
      </div>
    </div>
  );
}

function CollapsibleSection({ label, count, open, onToggle, children }) {
  if (!count) return null;
  return (
    <div className="fi-sources__section">
      <button type="button" className="cf-source-section-toggle" onClick={onToggle} aria-expanded={open}>
        <span>{open ? <CaretDown size={14} /> : <CaretRight size={14} />}{label}</span><strong>{count}</strong>
      </button>
      {open ? children : null}
    </div>
  );
}

export default function SourcesPanel() {
  const { state, dispatch } = useWorkspace();
  const [availableOpen, setAvailableOpen] = useState(false);
  const [connectedOpen, setConnectedOpen] = useState(false);
  const [previousOpen, setPreviousOpen] = useState(false);
  const [agentOutputsOpen, setAgentOutputsOpen] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  const activeReal = state.realUploadedSources.filter((source) => state.selectedSources.includes(source.id));
  const availableReal = state.realUploadedSources.filter((source) => !state.selectedSources.includes(source.id));
  const allSources = flattenSources();
  const activeMock = allSources.filter((source) => state.selectedSources.includes(source.id));
  const currentRun = [...activeReal, ...activeMock.filter((source) => !activeReal.some((real) => real.id === source.id))];
  const availableMockUploads = SOURCES.uploaded.filter((source) => !state.selectedSources.includes(source.id));

  return (
    <div className="cf-sources-panel">
      <section className="cf-current-sources">
        <div className="cf-panel-section-heading"><div><span>CURRENT RUN</span><strong>{currentRun.length} selected</strong></div></div>
        {currentRun.length ? <Section label="USING FOR THIS REVIEW" items={currentRun} /> : <p className="cf-empty-copy">No sources selected. Add the files needed for this review.</p>}
      </section>

      <SourcesNewPanel />

      <div className="cf-source-library">
        <span className="fi-section-label">SOURCE LIBRARY</span>
        <CollapsibleSection label="Available uploads" count={availableReal.length + availableMockUploads.length} open={availableOpen} onToggle={() => setAvailableOpen((value) => !value)}>
          <div className="fi-sources__list">{[...availableReal, ...availableMockUploads].map((source) => <SourceItem key={source.id} source={source} />)}</div>
        </CollapsibleSection>
        <CollapsibleSection label="Connected systems" count={SOURCES.connected.length} open={connectedOpen} onToggle={() => setConnectedOpen((value) => !value)}>
          <div className="fi-sources__list">{SOURCES.connected.map((source) => <SourceItem key={source.id} source={source} />)}</div>
        </CollapsibleSection>
        <CollapsibleSection label="Previous / reused" count={SOURCES.previous.length} open={previousOpen} onToggle={() => setPreviousOpen((value) => !value)}>
          <div className="fi-sources__list">{SOURCES.previous.map((source) => <SourceItem key={source.id} source={source} />)}</div>
        </CollapsibleSection>
        <CollapsibleSection label="Agent outputs" count={SOURCES.agentOutputs.length} open={agentOutputsOpen} onToggle={() => setAgentOutputsOpen((value) => !value)}>
          <div className="fi-sources__list">{SOURCES.agentOutputs.map((source) => <SourceItem key={source.id} source={source} />)}</div>
        </CollapsibleSection>
      </div>

      <div className="cf-source-management">
        <button type="button" onClick={() => dispatch({ type: 'OPEN_SOURCE_MANAGER' })}>Manage uploaded sources</button>
        <button type="button" className="is-destructive" disabled={!state.selectedSources.length} onClick={() => setConfirmClear(true)}><Trash size={15} />Clear current run</button>
      </div>
      {confirmClear ? (
        <div className="cf-inline-confirm" role="alertdialog" aria-label="Confirm clear current run sources">
          <strong>Clear {state.selectedSources.length} current sources?</strong>
          <p>Uploaded files stay available in the source library.</p>
          <div><button type="button" onClick={() => setConfirmClear(false)}>Cancel</button><button type="button" className="is-destructive" onClick={() => { dispatch({ type: 'CLEAR_RUN_SOURCES' }); setConfirmClear(false); }}>Clear sources</button></div>
        </div>
      ) : null}
      <SourceDetailModal />
      <ManageSourcesModal />
    </div>
  );
}
