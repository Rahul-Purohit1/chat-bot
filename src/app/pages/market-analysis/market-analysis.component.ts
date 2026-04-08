import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { PageContextService } from '../../core/services/page-context.service';

@Component({
  selector: 'app-market-analysis',
  standalone: true,
  template: `
    <div class="page">
      <div class="page__header">
        <div>
          <h1 class="page__title">Market Analysis</h1>
          <p class="page__subtitle">Live market data — US Equities</p>
        </div>
        <div class="page__actions">
          <span class="time-badge">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
            </svg>
            Live
          </span>
        </div>
      </div>

      <div class="cards">
        <div class="card">
          <div class="card__header">
            <h3 class="card__title">S&P 500</h3>
            <div class="card__icon card__icon--green">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/>
              </svg>
            </div>
          </div>
          <div class="card__value positive">5,234.18</div>
          <div class="card__change positive">+0.82%</div>
        </div>
        <div class="card">
          <div class="card__header">
            <h3 class="card__title">NASDAQ</h3>
            <div class="card__icon card__icon--green">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/>
              </svg>
            </div>
          </div>
          <div class="card__value positive">16,742.39</div>
          <div class="card__change positive">+1.21%</div>
        </div>
        <div class="card">
          <div class="card__header">
            <h3 class="card__title">VIX</h3>
            <div class="card__icon card__icon--amber">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
              </svg>
            </div>
          </div>
          <div class="card__value">14.2</div>
          <div class="card__change neutral">Low volatility</div>
        </div>
        <div class="card">
          <div class="card__header">
            <h3 class="card__title">Active Markets</h3>
            <div class="card__icon card__icon--blue">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
              </svg>
            </div>
          </div>
          <div class="card__value">6</div>
          <div class="card__change neutral">US, EU, APAC</div>
        </div>
      </div>

      <div class="section">
        <div class="section__header">
          <h2 class="section__title">Sector Performance</h2>
        </div>
        <div class="table-container">
          <table class="data-table">
            <thead>
              <tr><th>Sector</th><th>Change</th><th>Volume</th></tr>
            </thead>
            <tbody>
              <tr>
                <td class="sector-name">
                  <span class="sector-dot sector-dot--tech"></span>
                  Technology
                </td>
                <td class="positive fw-600">+1.8%</td>
                <td><span class="volume-badge volume-badge--high">High</span></td>
              </tr>
              <tr>
                <td class="sector-name">
                  <span class="sector-dot sector-dot--health"></span>
                  Healthcare
                </td>
                <td class="positive fw-600">+1.2%</td>
                <td><span class="volume-badge volume-badge--above">Above avg</span></td>
              </tr>
              <tr>
                <td class="sector-name">
                  <span class="sector-dot sector-dot--finance"></span>
                  Financials
                </td>
                <td class="positive fw-600">+0.4%</td>
                <td><span class="volume-badge">Normal</span></td>
              </tr>
              <tr>
                <td class="sector-name">
                  <span class="sector-dot sector-dot--energy"></span>
                  Energy
                </td>
                <td class="negative fw-600">-0.6%</td>
                <td><span class="volume-badge volume-badge--below">Below avg</span></td>
              </tr>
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

    .time-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 6px 14px;
      border-radius: var(--radius-full);
      font-size: 13px;
      font-weight: 600;
      background: var(--color-success-bg);
      color: #059669;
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

    .card__icon--green { background: #ecfdf5; color: #10b981; }
    .card__icon--amber { background: #fffbeb; color: #f59e0b; }
    .card__icon--blue { background: #eff6ff; color: #3b82f6; }

    .card__value {
      font-size: 30px;
      font-weight: 700;
      letter-spacing: -0.03em;
      color: var(--color-text-primary);
    }

    .card__change {
      font-size: 13px;
      font-weight: 600;
      margin-top: 4px;
    }

    .positive { color: #059669; }
    .negative { color: #ef4444; }
    .neutral { color: var(--color-text-tertiary); font-weight: 500; }
    .fw-600 { font-weight: 600; }

    .section { margin-top: 36px; }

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

    .data-table th, .data-table td {
      text-align: left;
      padding: 12px 16px;
    }

    .data-table thead { background: var(--color-surface-sunken); }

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

    .data-table tbody tr:last-child td { border-bottom: none; }

    .data-table tbody tr {
      transition: background 150ms ease;
    }

    .data-table tbody tr:hover {
      background: rgba(99, 102, 241, 0.03);
    }

    .sector-name {
      display: flex;
      align-items: center;
      gap: 10px;
      font-weight: 500;
      color: var(--color-text-primary);
    }

    .sector-dot {
      width: 8px;
      height: 8px;
      border-radius: var(--radius-full);
      flex-shrink: 0;
    }

    .sector-dot--tech { background: #6366f1; }
    .sector-dot--health { background: #ec4899; }
    .sector-dot--finance { background: #f59e0b; }
    .sector-dot--energy { background: #ef4444; }

    .volume-badge {
      display: inline-block;
      padding: 2px 8px;
      border-radius: var(--radius-sm);
      font-size: 12px;
      font-weight: 600;
      background: var(--color-surface-sunken);
      color: var(--color-text-tertiary);
    }

    .volume-badge--high {
      background: #ecfdf5;
      color: #059669;
    }

    .volume-badge--above {
      background: #eff6ff;
      color: #3b82f6;
    }

    .volume-badge--below {
      background: #fef2f2;
      color: #ef4444;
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
export class MarketAnalysisComponent implements OnInit, OnDestroy {
  private readonly pageContext = inject(PageContextService);

  ngOnInit(): void {
    this.pageContext.setContext({
      page: 'market-analysis',
      active_markets: ['US_EQUITIES', 'EU_EQUITIES', 'APAC_EQUITIES', 'FOREX', 'COMMODITIES', 'CRYPTO'],
      date_range: 'today',
      country: 'US',
    });
  }

  ngOnDestroy(): void {
    this.pageContext.clearContext();
  }
}
