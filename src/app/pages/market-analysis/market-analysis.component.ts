import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { PageContextService } from '../../core/services/page-context.service';
import { SidebarChatService } from '../../core/services/sidebar-chat.service';

@Component({
  selector: 'app-market-analysis',
  standalone: true,
  template: `
    <div class="page">
      <h1>Market Analysis</h1>
      <p class="page__subtitle">Live market data — US Equities</p>

      <div class="cards">
        <div class="card">
          <h3>S&P 500</h3>
          <div class="card__value positive">5,234.18</div>
          <div class="card__label positive">+0.82%</div>
        </div>
        <div class="card">
          <h3>NASDAQ</h3>
          <div class="card__value positive">16,742.39</div>
          <div class="card__label positive">+1.21%</div>
        </div>
        <div class="card">
          <h3>VIX</h3>
          <div class="card__value">14.2</div>
          <div class="card__label">Low volatility</div>
        </div>
        <div class="card">
          <h3>Active Markets</h3>
          <div class="card__value">6</div>
          <div class="card__label">US, EU, APAC</div>
        </div>
      </div>

      <div class="section">
        <h2>Sector Performance</h2>
        <table class="data-table">
          <thead>
            <tr><th>Sector</th><th>Change</th><th>Volume</th></tr>
          </thead>
          <tbody>
            <tr><td>Technology</td><td class="positive">+1.8%</td><td>High</td></tr>
            <tr><td>Healthcare</td><td class="positive">+1.2%</td><td>Above avg</td></tr>
            <tr><td>Financials</td><td class="positive">+0.4%</td><td>Normal</td></tr>
            <tr><td>Energy</td><td class="negative">-0.6%</td><td>Below avg</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .page { padding: 24px; }
    .page__subtitle { color: #6b7280; margin-top: 4px; }
    .cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin: 24px 0; }
    .card { background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 16px; }
    .card h3 { margin: 0 0 8px; font-size: 14px; color: #6b7280; }
    .card__value { font-size: 28px; font-weight: 700; }
    .card__label { font-size: 13px; color: #9ca3af; margin-top: 4px; }
    .positive { color: #059669; }
    .negative { color: #dc2626; }
    .section { margin-top: 32px; }
    .section h2 { margin-bottom: 12px; }
    .data-table { width: 100%; border-collapse: collapse; }
    .data-table th, .data-table td { text-align: left; padding: 10px 12px; border-bottom: 1px solid #e5e7eb; }
    .data-table th { font-size: 13px; color: #6b7280; font-weight: 600; }
  `],
})
export class MarketAnalysisComponent implements OnInit, OnDestroy {
  private readonly pageContext = inject(PageContextService);
  private readonly chatService = inject(SidebarChatService);

  ngOnInit(): void {
    this.pageContext.setContext({
      page: 'market-analysis',
      active_markets: ['US_EQUITIES', 'EU_EQUITIES', 'APAC_EQUITIES', 'FOREX', 'COMMODITIES', 'CRYPTO'],
      date_range: 'today',
      country: 'US',
    });

    this.chatService.resetForNewPage();
  }

  ngOnDestroy(): void {
    this.pageContext.clearContext();
  }
}
