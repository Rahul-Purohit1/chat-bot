import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { PageContextService } from '../../core/services/page-context.service';

@Component({
  selector: 'app-trading-dashboard',
  standalone: true,
  template: `
    <div class="page">
      <div class="page__header">
        <div>
          <h1 class="page__title">Trading Dashboard</h1>
          <p class="page__subtitle">Project: {{ projectName }}</p>
        </div>
        <div class="page__status">
          <span class="status-badge status-badge--live">
            <span class="status-badge__dot"></span>
            Live
          </span>
        </div>
      </div>

      <div class="cards">
        <div class="card">
          <div class="card__header">
            <h3 class="card__title">Active Strategies</h3>
            <div class="card__icon card__icon--indigo">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
              </svg>
            </div>
          </div>
          <div class="card__value">3</div>
          <div class="card__label">Momentum, Mean Reversion, Pairs</div>
        </div>
        <div class="card">
          <div class="card__header">
            <h3 class="card__title">Net P&L</h3>
            <div class="card__icon card__icon--green">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
              </svg>
            </div>
          </div>
          <div class="card__value positive">+2.4%</div>
          <div class="card__label">Last 24 hours</div>
        </div>
        <div class="card">
          <div class="card__header">
            <h3 class="card__title">Open Positions</h3>
            <div class="card__icon card__icon--blue">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>
              </svg>
            </div>
          </div>
          <div class="card__value">12</div>
          <div class="card__label">Across 4 markets</div>
        </div>
        <div class="card">
          <div class="card__header">
            <h3 class="card__title">Status</h3>
            <div class="card__icon card__icon--emerald">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>
              </svg>
            </div>
          </div>
          <div class="card__value">Live</div>
          <div class="card__label">All systems operational</div>
        </div>
      </div>

      <div class="section">
        <div class="section__header">
          <h2 class="section__title">Recent Trades</h2>
          <span class="section__badge">3 trades today</span>
        </div>
        <div class="table-container">
          <table class="data-table">
            <thead>
              <tr><th>Time</th><th>Strategy</th><th>Symbol</th><th>Side</th><th>P&L</th></tr>
            </thead>
            <tbody>
              <tr><td>10:32 AM</td><td><span class="strategy-tag">Momentum</span></td><td class="symbol">AAPL</td><td>Buy</td><td class="positive">+0.8%</td></tr>
              <tr><td>10:15 AM</td><td><span class="strategy-tag">Pairs</span></td><td class="symbol">MSFT/GOOG</td><td>Long/Short</td><td class="positive">+0.3%</td></tr>
              <tr><td>09:45 AM</td><td><span class="strategy-tag">Mean Rev.</span></td><td class="symbol">TSLA</td><td>Sell</td><td class="negative">-0.2%</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page {
      padding: 32px;
      max-width: 1200px;
      margin: 0 auto;
    }

    .page__header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 16px;
    }

    .page__title {
      font-size: 24px;
      font-weight: 700;
      letter-spacing: -0.03em;
      color: var(--color-text-primary);
    }

    .page__subtitle {
      color: var(--color-text-tertiary);
      margin-top: 4px;
      font-size: 14px;
    }

    .status-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 6px 14px;
      border-radius: var(--radius-full);
      font-size: 13px;
      font-weight: 600;
    }

    .status-badge--live {
      background: var(--color-success-bg);
      color: #059669;
    }

    .status-badge__dot {
      width: 7px;
      height: 7px;
      border-radius: var(--radius-full);
      background: #10b981;
      animation: statusPulse 2s ease-in-out infinite;
    }

    @keyframes statusPulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.4; }
    }

    .cards {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 16px;
      margin: 28px 0;
    }

    .card {
      background: var(--color-surface);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-lg);
      padding: 20px;
      transition: box-shadow 200ms ease, transform 200ms ease;
    }

    .card:hover {
      box-shadow: var(--shadow-md);
      transform: translateY(-1px);
    }

    .card__header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 12px;
    }

    .card__title {
      margin: 0;
      font-size: 13px;
      font-weight: 500;
      color: var(--color-text-tertiary);
      text-transform: uppercase;
      letter-spacing: 0.03em;
    }

    .card__icon {
      width: 32px;
      height: 32px;
      border-radius: var(--radius-md);
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .card__icon--indigo { background: #eef2ff; color: #6366f1; }
    .card__icon--green { background: #ecfdf5; color: #10b981; }
    .card__icon--blue { background: #eff6ff; color: #3b82f6; }
    .card__icon--emerald { background: #ecfdf5; color: #059669; }

    .card__value {
      font-size: 30px;
      font-weight: 700;
      letter-spacing: -0.03em;
      color: var(--color-text-primary);
    }

    .card__label {
      font-size: 13px;
      color: var(--color-text-tertiary);
      margin-top: 4px;
    }

    .positive { color: #059669; }
    .negative { color: #ef4444; }

    .section {
      margin-top: 36px;
    }

    .section__header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 16px;
    }

    .section__title {
      font-size: 18px;
      font-weight: 600;
      letter-spacing: -0.02em;
    }

    .section__badge {
      font-size: 12px;
      font-weight: 500;
      color: var(--color-text-tertiary);
      background: var(--color-surface-sunken);
      padding: 4px 10px;
      border-radius: var(--radius-full);
    }

    .table-container {
      background: var(--color-surface);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-lg);
      overflow: hidden;
    }

    .data-table {
      width: 100%;
      border-collapse: collapse;
    }

    .data-table th,
    .data-table td {
      text-align: left;
      padding: 12px 16px;
    }

    .data-table thead {
      background: var(--color-surface-sunken);
    }

    .data-table th {
      font-size: 12px;
      color: var(--color-text-tertiary);
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      border-bottom: 1px solid var(--color-border);
    }

    .data-table td {
      border-bottom: 1px solid var(--color-border-light);
      font-size: 14px;
      color: var(--color-text-secondary);
    }

    .data-table tbody tr:last-child td {
      border-bottom: none;
    }

    .data-table tbody tr {
      transition: background 150ms ease;
    }

    .data-table tbody tr:hover {
      background: rgba(99, 102, 241, 0.03);
    }

    .symbol {
      font-weight: 600;
      color: var(--color-text-primary);
      font-family: var(--font-mono);
      font-size: 13px;
    }

    .strategy-tag {
      display: inline-block;
      padding: 2px 8px;
      border-radius: var(--radius-sm);
      background: var(--color-primary-ghost);
      color: var(--color-primary);
      font-size: 12px;
      font-weight: 600;
    }

    @media (max-width: 768px) {
      .page { padding: 20px; }
      .page__title { font-size: 20px; }
      .cards { grid-template-columns: repeat(2, 1fr); gap: 12px; }
    }

    @media (max-width: 480px) {
      .cards { grid-template-columns: 1fr; }
    }
  `],
})
export class TradingDashboardComponent implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly pageContext = inject(PageContextService);

  projectName = 'Alpha-7';
  private projectId = 'alpha-7';

  ngOnInit(): void {
    const paramId = this.route.snapshot.paramMap.get('projectId');
    if (paramId) {
      this.projectId = paramId;
      this.projectName = paramId.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
    }

    this.pageContext.setContext({
      page: 'trading-dashboard',
      project_id: this.projectId,
      project_name: this.projectName,
      active_strategies: ['momentum', 'mean_reversion', 'pairs_trading'],
      status: 'live',
    });

  }

  ngOnDestroy(): void {
    this.pageContext.clearContext();
  }
}
