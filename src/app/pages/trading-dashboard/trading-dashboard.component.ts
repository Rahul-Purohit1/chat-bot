import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { PageContextService } from '../../core/services/page-context.service';
import { SidebarChatService } from '../../core/services/sidebar-chat.service';

@Component({
  selector: 'app-trading-dashboard',
  standalone: true,
  template: `
    <div class="page">
      <h1>Trading Dashboard</h1>
      <p class="page__subtitle">Project: {{ projectName }}</p>

      <div class="cards">
        <div class="card">
          <h3>Active Strategies</h3>
          <div class="card__value">3</div>
          <div class="card__label">Momentum, Mean Reversion, Pairs</div>
        </div>
        <div class="card">
          <h3>Net P&L</h3>
          <div class="card__value positive">+2.4%</div>
          <div class="card__label">Last 24 hours</div>
        </div>
        <div class="card">
          <h3>Open Positions</h3>
          <div class="card__value">12</div>
          <div class="card__label">Across 4 markets</div>
        </div>
        <div class="card">
          <h3>Status</h3>
          <div class="card__value">Live</div>
          <div class="card__label">All systems operational</div>
        </div>
      </div>

      <div class="section">
        <h2>Recent Trades</h2>
        <table class="data-table">
          <thead>
            <tr><th>Time</th><th>Strategy</th><th>Symbol</th><th>Side</th><th>P&L</th></tr>
          </thead>
          <tbody>
            <tr><td>10:32 AM</td><td>Momentum</td><td>AAPL</td><td>Buy</td><td class="positive">+0.8%</td></tr>
            <tr><td>10:15 AM</td><td>Pairs</td><td>MSFT/GOOG</td><td>Long/Short</td><td class="positive">+0.3%</td></tr>
            <tr><td>09:45 AM</td><td>Mean Rev.</td><td>TSLA</td><td>Sell</td><td class="negative">-0.2%</td></tr>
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
export class TradingDashboardComponent implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly pageContext = inject(PageContextService);
  private readonly chatService = inject(SidebarChatService);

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

    this.chatService.resetForNewPage();
  }

  ngOnDestroy(): void {
    this.pageContext.clearContext();
  }
}
