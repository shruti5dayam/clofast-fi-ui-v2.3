import { useEffect, useMemo, useState } from 'react';
import {
  ArrowCounterClockwise,
  ArrowRight,
  ArrowsClockwise,
  CaretDown,
  ChartLineUp,
  ClockCounterClockwise,
  CornersOut,
  FileText,
  FlowArrow,
  MagnifyingGlassMinus,
  MagnifyingGlassPlus,
  ShieldCheck,
  Sparkle,
  X,
} from '@phosphor-icons/react';
import { useWorkspace } from '../../state/WorkspaceContext.jsx';
import { AGENT_WORKFLOW_CATALOG } from '../../data/agentWorkflowCatalog.js';
import Button from '../shared/Button.jsx';
import Modal from '../shared/Modal.jsx';

const AGENT_ICONS = { chart: ChartLineUp, reconciliation: ArrowsClockwise, shield: ShieldCheck };

const recentWork = [
  { id: 'aug', name: 'August Monthly Financial Review', agent: 'Financial Intelligence', status: 'Needs Review', updated: 'Today, 10:12 AM', agentId: 'financial-intelligence', runId: 'aug-2026' },
  { id: 'dd14', name: 'DD14 Reconciliation', agent: 'Reconciliation', status: 'In progress', updated: 'Yesterday, 4:36 PM', agentId: 'reconciliation' },
  { id: 'july', name: 'July Close Review', agent: 'Financial Intelligence', status: 'Completed', updated: 'Aug 2, 2026', agentId: 'financial-intelligence', runId: 'jul-2026' },
];

function statusClass(status) {
  return `is-${String(status).toLowerCase().replace(/\s+/g, '-')}`;
}

function AgentNode({ agent, selected, dimmed, onSelect, onOpen }) {
  const Icon = AGENT_ICONS[agent.icon] || ChartLineUp;
  function handleKeyDown(event) {
    if (event.key === ' ') { event.preventDefault(); onSelect(); }
    if (event.key === 'Enter') { event.preventDefault(); agent.available ? onOpen() : onSelect(); }
  }
  return (
    <button type="button" className={`cf-workflow-agent-node ${selected ? 'is-selected' : ''} ${dimmed ? 'is-dimmed' : ''} ${!agent.available ? 'is-coming-soon' : ''}`} aria-pressed={selected} aria-label={`${agent.name}, ${agent.status}. Select for details; double-click to open.`} onClick={onSelect} onDoubleClick={() => agent.available ? onOpen() : onSelect()} onKeyDown={handleKeyDown}>
      <span className="cf-workflow-node-icon"><Icon size={21} weight="duotone" /></span>
      <span className="cf-workflow-node-copy"><strong>{agent.name}</strong><small>{agent.templates.length} template{agent.templates.length === 1 ? '' : 's'}</small></span>
      <em className={statusClass(agent.status)}>{agent.status}</em>
    </button>
  );
}

function TemplateNode({ agent, template, selected, branchSelected, dimmed, onSelect, onOpen }) {
  const comingSoon = template.availability === 'Coming Soon' || !agent.available;
  function handleKeyDown(event) {
    if (event.key === ' ') { event.preventDefault(); onSelect(); }
    if (event.key === 'Enter') { event.preventDefault(); comingSoon ? onSelect() : onOpen(); }
  }
  return (
    <button type="button" className={`cf-workflow-template-node ${selected ? 'is-selected' : ''} ${branchSelected ? 'is-branch-selected' : ''} ${dimmed ? 'is-dimmed' : ''} ${comingSoon ? 'is-coming-soon' : ''}`} aria-pressed={selected} aria-label={`${template.name}, ${template.availability}. Select for details; double-click to preview.`} onClick={onSelect} onDoubleClick={() => comingSoon ? onSelect() : onOpen()} onKeyDown={handleKeyDown}>
      <FileText size={16} weight="duotone" />
      <span><strong>{template.name}</strong><small>{comingSoon ? 'Coming Soon' : template.estimatedWorkflow}</small></span>
    </button>
  );
}

function AgentInspector({ agent, detailsExpanded, onToggleDetails, onClose, onOpen }) {
  const Icon = AGENT_ICONS[agent.icon] || ChartLineUp;
  return (
    <>
      <header className="cf-workflow-inspector__head"><span className="cf-workflow-inspector__icon"><Icon size={22} weight="duotone" /></span><div><small>MAIN AGENT</small><h2>{agent.name}</h2><em className={statusClass(agent.status)}>{agent.status}</em></div><div className="cf-workflow-inspector__head-actions"><button type="button" className="cf-workflow-inspector__details-toggle" aria-expanded={detailsExpanded} aria-controls="workflow-properties-details" onClick={onToggleDetails}>{detailsExpanded ? 'Hide details' : 'Show details'}<CaretDown size={14} aria-hidden="true" /></button><button type="button" className="cf-workflow-inspector__close" aria-label="Close Workflow Properties inspector" title="Close inspector" onClick={onClose}><X size={17} /></button></div></header>
      <div id="workflow-properties-details" className="cf-workflow-inspector__body" hidden={!detailsExpanded}>
        <details open><summary>Overview</summary><section><h3>Description</h3><p>{agent.description}</p><h3>Business purpose</h3><p>{agent.purpose}</p></section></details>
        <details open><summary>Accepted sources</summary><section><div className="cf-inspector-chips">{agent.sources.map((source) => <span key={source}>{source}</span>)}</div></section></details>
        <details><summary>Outputs</summary><section><ul>{agent.outputs.map((output) => <li key={output}>{output}</li>)}</ul></section></details>
        <details open><summary>Connectors &amp; plugins</summary><section><div className="cf-inspector-connectors">{agent.connectors.map((connector) => <div key={connector.name}><span>{connector.name}</span><strong className={statusClass(connector.status)}>{connector.status}</strong></div>)}</div></section></details>
        <details><summary>Available templates</summary><section><ul>{agent.templates.map((template) => <li key={template.id}>{template.name}<small>{template.availability}</small></li>)}</ul></section></details>
      </div>
      <footer className="cf-workflow-inspector__footer" hidden={!detailsExpanded}><Button variant="primary" disabled={!agent.available} onClick={onOpen}>{agent.available ? 'Open Agent' : 'Coming Soon'}<ArrowRight size={15} /></Button></footer>
    </>
  );
}

function TemplateInspector({ agent, template, detailsExpanded, onToggleDetails, onClose, onPreview, onUse }) {
  const comingSoon = template.availability === 'Coming Soon' || !agent.available;
  return (
    <>
      <header className="cf-workflow-inspector__head"><span className="cf-workflow-inspector__icon"><FileText size={22} weight="duotone" /></span><div><small>TEMPLATE · {agent.shortName}</small><h2>{template.name}</h2><em className={comingSoon ? 'is-coming-soon' : 'is-available'}>{comingSoon ? 'Coming Soon' : template.availability}</em></div><div className="cf-workflow-inspector__head-actions"><button type="button" className="cf-workflow-inspector__details-toggle" aria-expanded={detailsExpanded} aria-controls="workflow-properties-details" onClick={onToggleDetails}>{detailsExpanded ? 'Hide details' : 'Show details'}<CaretDown size={14} aria-hidden="true" /></button><button type="button" className="cf-workflow-inspector__close" aria-label="Close Workflow Properties inspector" title="Close inspector" onClick={onClose}><X size={17} /></button></div></header>
      <div id="workflow-properties-details" className="cf-workflow-inspector__body" hidden={!detailsExpanded}>
        <details open><summary>Overview</summary><section><p><strong>{agent.name}</strong></p><p>{template.goal}</p></section></details>
        <details open><summary>Required sources</summary><section><div className="cf-inspector-chips">{template.requiredSources.map((source) => <span key={source}>{source}</span>)}</div></section></details>
        <details><summary>Workflow</summary><section><ol>{template.steps.map((step) => <li key={step}>{step}</li>)}</ol></section></details>
        <details><summary>Expected outputs</summary><section><ul>{template.outputs.map((output) => <li key={output}>{output}</li>)}</ul></section></details>
        <section className="cf-inspector-facts"><div><span>Availability</span><strong>{comingSoon ? 'Coming Soon' : template.availability}</strong></div><div><span>Estimated duration</span><strong>{template.estimatedWorkflow}</strong></div></section>
      </div>
      <footer className="cf-workflow-inspector__footer" hidden={!detailsExpanded}><Button variant="secondary" disabled={comingSoon} onClick={onPreview}>Preview workflow</Button><Button variant="primary" disabled={comingSoon} onClick={onUse}>Use template</Button></footer>
    </>
  );
}

function WorkflowPreviewModal({ agent, template, onClose, onUse }) {
  if (!template || !agent) return null;
  return (
    <Modal title={`Workflow Preview — ${template.name}`} subtitle={`${agent.name} · Nothing runs until you confirm`} width={720} onClose={onClose} footer={<><Button variant="ghost" onClick={onClose}>Close</Button><Button variant="primary" onClick={onUse}>Use template</Button></>}>
      <div className="cf-hub-preview-summary"><FlowArrow size={24} weight="duotone" /><div><strong>{template.goal}</strong><p>{template.estimatedWorkflow}</p></div></div>
      <ol className="cf-hub-preview-steps">{template.steps.map((step, index) => <li key={step}><span>{index + 1}</span><div><strong>{step}</strong><small>{index === template.steps.length - 1 ? 'Human confirmation before execution or approval' : 'Configured frontend workflow step'}</small></div></li>)}</ol>
      <div className="cf-hub-preview-columns"><section><h3>Required sources</h3><ul>{template.requiredSources.map((source) => <li key={source}>{source}</li>)}</ul></section><section><h3>Expected outputs</h3><ul>{template.outputs.map((output) => <li key={output}>{output}</li>)}</ul></section></div>
      <p className="cf-prototype-note">This is a navigation preview. It does not start the running Agent Flow or represent production orchestration.</p>
    </Modal>
  );
}

export default function AgentHub() {
  const { state, dispatch } = useWorkspace();
  const selection = state.agentHubSelection;
  const setSelection = (next) => dispatch({ type: 'SET_AGENT_HUB_SELECTION', selection: typeof next === 'function' ? next(selection) : next });
  const [preview, setPreview] = useState(null);
  const scale = state.agentHubZoom;
  const inspectorOpen = Boolean(selection && state.agentHubInspectorOpen);
  const detailsExpanded = state.agentHubInspectorDetailsExpanded;
  const selectedAgent = useMemo(() => selection ? AGENT_WORKFLOW_CATALOG.find((agent) => agent.id === selection.agentId) || null : null, [selection]);
  const selectedTemplate = selection?.kind === 'template' ? selectedAgent?.templates.find((template) => template.id === selection.templateId) : null;
  const previewAgent = preview ? AGENT_WORKFLOW_CATALOG.find((agent) => agent.id === preview.agentId) : null;
  const previewTemplate = previewAgent?.templates.find((template) => template.id === preview.templateId) || null;

  useEffect(() => {
    function handleEscape(event) {
      if (event.key !== 'Escape') return;
      if (preview) setPreview(null);
      else if (inspectorOpen) dispatch({ type: 'CLOSE_AGENT_HUB_INSPECTOR' });
    }
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [preview, inspectorOpen, dispatch]);

  function openAgent(agent) {
    if (!agent.available) { setSelection({ kind: 'agent', agentId: agent.id }); dispatch({ type: 'PROTOTYPE_ACTION', label: `${agent.name} is Coming Soon` }); return; }
    dispatch({ type: 'SET_ACTIVE_AGENT', agent: agent.id });
  }

  function previewWorkflow(agent, template) {
    if (template.availability === 'Coming Soon' || !agent.available) { setSelection({ kind: 'template', agentId: agent.id, templateId: template.id }); dispatch({ type: 'PROTOTYPE_ACTION', label: `${template.name} is Coming Soon` }); return; }
    setPreview({ agentId: agent.id, templateId: template.id });
  }

  function applyHubTemplate(agent, template) {
    if (!agent || !template || template.availability === 'Coming Soon' || !agent.available) return;
    dispatch({ type: 'SET_ACTIVE_AGENT', agent: agent.id });
    dispatch({ type: 'USE_TEMPLATE', template });
    setPreview(null);
  }

  function continueRecentWork(item) {
    if (item.runId) dispatch({ type: 'SET_RUN', runId: item.runId });
    dispatch({ type: 'SET_ACTIVE_AGENT', agent: item.agentId });
  }

  return (
    <div className="cf-hub-page cf-workflow-hub-page">
      <header className="cf-hub-topbar"><div className="cf-brand-lockup"><img src="/assets/clofast-logo.png" alt="" className="cf-brand-logo" /><span>CloFast</span></div><div className="cf-hub-topbar__actions"><button type="button">CloFast Demo Co.</button><button type="button">Help</button><span className="cf-avatar">FR</span></div></header>
      <main className="cf-hub-main cf-workflow-hub-main">
        <section className="cf-hub-hero cf-workflow-hub-hero"><div><span className="cf-kicker">CLOFAST AGENT HUB</span><h1>Choose an agent or start from a template</h1><p>CloFast connects each main agent to its available workflows. Select a node for details; double-click an available node to open.</p></div><div className="cf-workflow-legend" aria-label="Workflow canvas legend"><span><i className="is-root" />CloFast</span><span><i className="is-agent" />Main agent</span><span><i className="is-template" />Template</span></div></section>
        <section className={`cf-workflow-shell ${selection ? 'has-selection' : ''} ${inspectorOpen ? 'has-inspector' : 'is-full-width'} ${inspectorOpen && !detailsExpanded ? 'has-compact-inspector' : ''}`} aria-label="CloFast agent and template workflow map">
          <div className="cf-workflow-canvas-pane">
            <div className="cf-workflow-canvas-toolbar" aria-label="Canvas controls"><span>Navigation map · {Math.round(scale * 100)}%</span><div><button type="button" aria-label="Zoom out" title="Zoom out" disabled={scale <= 0.72} onClick={() => dispatch({ type: 'SET_AGENT_HUB_ZOOM', zoom: Math.max(0.72, Number((scale - 0.1).toFixed(2))), manual: true })}><MagnifyingGlassMinus size={16} /></button><button type="button" aria-label="Zoom in" title="Zoom in" disabled={scale >= 1.15} onClick={() => dispatch({ type: 'SET_AGENT_HUB_ZOOM', zoom: Math.min(1.15, Number((scale + 0.1).toFixed(2))), manual: true })}><MagnifyingGlassPlus size={16} /></button><button type="button" aria-label="Fit view" title="Fit view" onClick={() => dispatch({ type: 'SET_AGENT_HUB_ZOOM', zoom: inspectorOpen ? 0.82 : 0.9, manual: false })}><CornersOut size={16} /></button><button type="button" aria-label="Reset view" title="Reset view" onClick={() => dispatch({ type: 'SET_AGENT_HUB_ZOOM', zoom: 1, manual: false })}><ArrowCounterClockwise size={16} /></button></div></div>
            <p className="cf-workflow-canvas-helper"><Sparkle size={13} weight="fill" /><span className="is-desktop-help">Select a node to view details. Double-click to open.</span><span className="is-touch-help">Select a node to view details.</span></p>
            <div className="cf-workflow-canvas-viewport"><div className="cf-workflow-canvas" style={{ '--cf-canvas-scale': scale }}>
              <div className={`cf-workflow-root-node ${selection ? 'is-path-active' : ''}`} aria-label="CloFast orchestration root"><img src="/assets/clofast-logo.png" alt="" /><span><small>ORCHESTRATION ROOT</small><strong>CloFast</strong><em>Agent platform</em></span></div>
              <div className="cf-workflow-root-trunk" aria-hidden="true"><span /><i /><i /><i /></div>
              <div className="cf-workflow-lanes">
                {AGENT_WORKFLOW_CATALOG.map((agent) => {
                  const branchSelected = selection?.agentId === agent.id;
                  const dimmed = Boolean(selection && !branchSelected);
                  return <section key={agent.id} className={`cf-workflow-lane ${branchSelected ? 'is-selected' : ''} ${dimmed ? 'is-dimmed' : ''}`} aria-label={`${agent.name} templates`}><div className="cf-workflow-root-link" aria-hidden="true" /><AgentNode agent={agent} selected={selection?.kind === 'agent' && branchSelected} dimmed={dimmed} onSelect={() => setSelection({ kind: 'agent', agentId: agent.id })} onOpen={() => openAgent(agent)} /><div className="cf-workflow-template-link" aria-hidden="true" /><div className="cf-workflow-template-list">{agent.templates.map((template) => <TemplateNode key={template.id} agent={agent} template={template} selected={selection?.kind === 'template' && selection.templateId === template.id} branchSelected={branchSelected && selection?.kind === 'agent'} dimmed={dimmed} onSelect={() => setSelection({ kind: 'template', agentId: agent.id, templateId: template.id })} onOpen={() => previewWorkflow(agent, template)} />)}</div></section>;
                })}
              </div>
            </div></div>
          </div>
          {inspectorOpen ? <aside className={`cf-workflow-inspector ${detailsExpanded ? 'is-expanded' : 'is-collapsed'}`} aria-live="polite" aria-label="Workflow Properties inspector">
            {selection?.kind === 'agent' && selectedAgent ? <AgentInspector agent={selectedAgent} detailsExpanded={detailsExpanded} onToggleDetails={() => dispatch({ type: 'TOGGLE_AGENT_HUB_INSPECTOR_DETAILS' })} onClose={() => dispatch({ type: 'CLOSE_AGENT_HUB_INSPECTOR' })} onOpen={() => openAgent(selectedAgent)} /> : null}
            {selection?.kind === 'template' && selectedAgent && selectedTemplate ? <TemplateInspector agent={selectedAgent} template={selectedTemplate} detailsExpanded={detailsExpanded} onToggleDetails={() => dispatch({ type: 'TOGGLE_AGENT_HUB_INSPECTOR_DETAILS' })} onClose={() => dispatch({ type: 'CLOSE_AGENT_HUB_INSPECTOR' })} onPreview={() => previewWorkflow(selectedAgent, selectedTemplate)} onUse={() => applyHubTemplate(selectedAgent, selectedTemplate)} /> : null}
          </aside> : null}
        </section>
        <section className={`cf-recent-work ${state.recentWorkExpanded ? 'is-expanded' : 'is-collapsed'}`}><button type="button" className="cf-recent-work__toggle" aria-expanded={state.recentWorkExpanded} aria-controls="recent-work-list" onClick={() => dispatch({ type: 'TOGGLE_RECENT_WORK' })}><span className="cf-recent-work__heading"><span className="cf-kicker">CONTINUE</span><span className="cf-recent-work__title">Recent work <em>{recentWork.length}</em></span></span><span className="cf-recent-work__helper">Pick up where you left off</span><CaretDown size={18} weight="bold" aria-hidden="true" /></button>{state.recentWorkExpanded ? <div id="recent-work-list" className="cf-recent-work__list">{recentWork.map((item) => <button key={item.id} type="button" className="cf-recent-row" onClick={() => continueRecentWork(item)}><span className="cf-recent-row__icon"><ClockCounterClockwise size={19} /></span><span className="cf-recent-row__title"><strong>{item.name}</strong><small>{item.agent}</small></span><span className={`cf-recent-row__status status-${item.status.toLowerCase().replace(/\s/g, '-')}`}>{item.status}</span><span className="cf-recent-row__updated">{item.updated}</span><span className="cf-recent-row__continue">Continue <ArrowRight size={15} /></span></button>)}</div> : null}</section>
      </main>
      <WorkflowPreviewModal agent={previewAgent} template={previewTemplate} onClose={() => setPreview(null)} onUse={() => applyHubTemplate(previewAgent, previewTemplate)} />
    </div>
  );
}
