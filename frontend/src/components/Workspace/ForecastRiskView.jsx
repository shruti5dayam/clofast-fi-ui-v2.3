import { Info, ShieldWarning, Sparkle, TrendDown, Warning } from '@phosphor-icons/react';
import { FORECAST_SERIES } from '../../data/v2DemoData.js';
import { formatCurrency } from '../../data/mockData.js';
import { useWorkspace } from '../../state/WorkspaceContext.jsx';
import Button from '../shared/Button.jsx';

const maxForecast = Math.max(...FORECAST_SERIES.map((point) => point.high));

export default function ForecastRiskView() {
  const { state, dispatch } = useWorkspace();
  return (
    <div className="fi-center-view cf-v2-module-view">
      <header className="cf-v2-module-head">
        <div><span className="fi-eyebrow">FORECAST &amp; RISK · {state.runScope.entity.toUpperCase()} · AFTER {state.runScope.reportingPeriodLabel.toUpperCase()}</span><h1>30-day cash outlook</h1><p>What is likely to happen next, which drivers shape the range, and where Finance should investigate.</p></div>
        <span className="cf-v2-data-badge is-preview"><Sparkle size={14} weight="fill" /> Preview · Synthetic model</span>
      </header>

      <div className="cf-v2-capability-status" aria-label="Forecast capability availability">
        <span className="is-available">Available <strong>Cash-flow forecast</strong></span>
        <span className="is-available">Available <strong>Anomaly detection</strong></span>
        <span className="is-available">Available <strong>Working-capital warning</strong></span>
        <span className="is-preview">Preview <strong>Revenue &amp; expense forecast</strong></span>
        <span className="is-future">Future <strong>Store performance forecast</strong></span>
      </div>

      <section className="cf-v2-forecast-warning">
        <span><ShieldWarning size={24} weight="fill" /></span>
        <div><span className="fi-eyebrow">WORKING-CAPITAL WARNING</span><h2>Store 14 may fall below its $25,000 operating cash threshold in approximately 18 days.</h2><p>This is a modeled range, not a guarantee. The lower bound crosses the threshold sooner if settlement delays repeat.</p></div>
      </section>

      <section className="fi-workflow-card cf-v2-forecast-card">
        <div className="cf-v2-section-head"><div><span className="fi-eyebrow">FORECAST RANGE</span><h2>Projected operating cash</h2></div><span>Threshold $25K</span></div>
        <div className="cf-v2-forecast-chart" aria-label="Thirty day projected cash range">
          <div className="cf-v2-forecast-threshold"><span>$25K threshold</span></div>
          {FORECAST_SERIES.map((point) => (
            <div className={`cf-v2-forecast-point ${point.value < 25000 ? 'is-risk' : ''}`} key={point.day}>
              <div className="cf-v2-forecast-point__range" style={{ height: `${Math.max(18, (point.high - point.low) / maxForecast * 150)}px` }} />
              <i style={{ height: `${point.value / maxForecast * 160}px` }} />
              <strong>{formatCurrency(point.value)}</strong>
              <span>{point.day}</span>
            </div>
          ))}
        </div>
        <p className="cf-v2-demo-note"><Info size={13} /> Central forecast with an illustrative uncertainty range. Production confidence calibration requires validated history and monitoring.</p>
      </section>

      <div className="cf-v2-risk-grid">
        <section className="cf-v2-insight-card is-warning">
          <span className="cf-v2-insight-card__icon"><TrendDown size={20} /></span>
          <div><span className="fi-eyebrow">PRIMARY DRIVERS</span><h2>Payroll timing and settlement delay compress the buffer</h2><dl><div><dt>Forecast</dt><dd>Central cash estimate reaches $24.1K around day 18.</dd></div><div><dt>Drivers</dt><dd>$38.6K payroll batch; two delayed marketplace settlements; $11.2K supplier catch-up.</dd></div><div><dt>Evidence used</dt><dd>90 days of synthetic bank history, open liabilities and June reconciliation timing.</dd></div><div><dt>Recommended investigation</dt><dd>Confirm settlement dates and validate payroll timing before moving funds.</dd></div></dl></div>
        </section>
        <section className="cf-v2-insight-card">
          <span className="cf-v2-insight-card__icon"><Warning size={20} /></span>
          <div><span className="fi-eyebrow">ANOMALY DETECTION</span><h2>Delivery commission rate is outside its recent range</h2><dl><div><dt>Finding</dt><dd>Effective commission reached 6.8% versus a recent 5.4%–6.1% range.</dd></div><div><dt>Financial impact</dt><dd>Approximately $4.7K above the expected June level.</dd></div><div><dt>Evidence</dt><dd>Marketplace settlement detail and approved reconciliation output.</dd></div><div><dt>Recommended investigation</dt><dd>Review fee changes and confirm whether promotions were classified correctly.</dd></div></dl></div>
        </section>
      </div>

      <div className="cf-v2-module-actions"><Button variant="primary" onClick={() => dispatch({ type: 'ASK_AI', question: 'Explain the Store 14 liquidity risk.', answer: 'The synthetic preview indicates a possible threshold breach around day 18, driven by payroll timing, supplier catch-up payments and delayed marketplace settlements. Treat the forecast as a decision aid, not a guarantee.' })}>Ask CloFast about this forecast</Button><Button variant="secondary" onClick={() => dispatch({ type: 'SET_MODE', mode: 'cashFlow' })}>Open Cash Flow</Button></div>
    </div>
  );
}
