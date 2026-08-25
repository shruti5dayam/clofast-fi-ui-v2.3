import { CheckCircle, Cpu, Database, Sparkle, UserCircle } from '@phosphor-icons/react';
import { useWorkspace } from '../../state/WorkspaceContext.jsx';
import Button from '../shared/Button.jsx';

const BADGES = {
  deterministic: { label: 'Deterministic calculated result', icon: Cpu },
  ai: { label: 'AI-assisted explanation', icon: Sparkle },
  mocked: { label: 'Mocked / synthetic data', icon: Database },
  approved: { label: 'User-approved result', icon: UserCircle },
};

export default function FinancialExplanation({ title, changed, impact, reason, evidence, recommendation, confidence, badges = ['deterministic', 'ai', 'mocked'], metric }) {
  const { state, dispatch } = useWorkspace();
  return (
    <section className="cf-financial-explanation">
      <header><div><span className="fi-eyebrow">FINANCIAL EXPLANATION</span><h2>{title}</h2></div><CheckCircle size={21} weight="duotone" /></header>
      <div className="cf-financial-explanation__badges">{badges.map((badge) => { const item = BADGES[badge]; const Icon = item.icon; return <span key={badge} className={`is-${badge}`}><Icon size={13} />{item.label}</span>; })}</div>
      <dl>
        <div><dt>What changed</dt><dd>{changed}</dd></div>
        <div><dt>Financial impact</dt><dd>{impact}</dd></div>
        <div><dt>Likely reason</dt><dd>{reason}</dd></div>
        <div><dt>Supporting evidence</dt><dd>{evidence}</dd></div>
        <div><dt>Recommended review or action</dt><dd>{recommendation}</dd></div>
        <div><dt>Confidence / limitation</dt><dd>{confidence}</dd></div>
      </dl>
      <Button variant="secondary" icon={<Sparkle size={15} />} onClick={() => dispatch({ type: 'PREFILL_ASSISTANT_COMPOSER', expand: true, text: `Explain this ${metric || title} for ${state.runScope.entity}, ${state.runScope.reportingPeriodLabel}, Run ${state.runScope.runId}. Use the selected metric and relevant evidence. Separate deterministic calculation from AI-assisted interpretation, and do not confuse profit, bank movement or available cash.` })}>Explain this</Button>
    </section>
  );
}
