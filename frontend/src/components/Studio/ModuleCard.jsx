import { GridIcon, BookIcon, BarChartIcon, ScaleIcon, LineChartIcon, AlertIcon, ShieldIcon } from '../shared/icons.jsx';

const ICON_BY_MODULE = {
  overview: GridIcon,
  workbook: BookIcon,
  pnl: BarChartIcon,
  trialBalance: ScaleIcon,
  analytics: LineChartIcon,
  exceptions: AlertIcon,
  auditTrail: ShieldIcon,
};

export default function ModuleCard({ module, active, badge, onClick }) {
  const Icon = ICON_BY_MODULE[module.id] || GridIcon;
  return (
    <button
      type="button"
      className={`fi-module-card fi-module-card--${module.tone} ${active ? 'is-active' : ''}`}
      onClick={onClick}
      aria-pressed={active}
    >
      <span className="fi-module-card__icon">
        <Icon width={17} height={17} />
      </span>
      <span className="fi-module-card__text">
        <strong>
          {module.title}
          {badge ? <span className="fi-module-card__badge">{badge}</span> : null}
        </strong>
        <small>{module.subtitle}</small>
      </span>
    </button>
  );
}
