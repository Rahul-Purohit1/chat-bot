import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { PageContextService } from '../../core/services/page-context.service';

@Component({
  selector: 'app-knowledge-base',
  standalone: true,
  template: `
    <div class="page">
      <div class="page__header">
        <div>
          <h1 class="page__title">Knowledge Base</h1>
          <p class="page__subtitle">Document: {{ documentTitle }}</p>
        </div>
      </div>

      <div class="doc-meta">
        <span class="meta-badge meta-badge--success">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>
          </svg>
          {{ status }}
        </span>
        <span class="meta-badge">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
          </svg>
          Last updated: 3 days ago
        </span>
        <span class="meta-badge">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
          </svg>
          R Purohit
        </span>
      </div>

      <div class="section">
        <h2 class="section__title">{{ documentTitle }}</h2>
        <div class="doc-content">
          <p>This document outlines the risk management framework for algorithmic trading operations. It covers position sizing rules, maximum drawdown limits, and emergency shutdown procedures.</p>

          <h3>
            <span class="section-number">1</span>
            Position Sizing
          </h3>
          <p>All strategies must adhere to a maximum position size of 5% of total AUM. Concentrated positions exceeding this limit trigger automatic rebalancing.</p>

          <h3>
            <span class="section-number">2</span>
            Drawdown Limits
          </h3>
          <p>Maximum drawdown per strategy: 10%. Maximum portfolio drawdown: 15%. Breaching either limit triggers strategy suspension pending review.</p>

          <div class="callout">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
            </svg>
            <span>Critical: Breaching portfolio drawdown limits triggers immediate strategy suspension.</span>
          </div>

          <h3>
            <span class="section-number">3</span>
            Emergency Procedures
          </h3>
          <p>In the event of abnormal market conditions (VIX > 40, circuit breakers triggered), all automated strategies are suspended and positions are hedged within 5 minutes.</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page {
      padding: 32px;
      max-width: 900px;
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

    .doc-meta {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin: 20px 0 28px;
    }

    .meta-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 5px 12px;
      background: var(--color-surface-sunken);
      border-radius: var(--radius-full);
      font-size: 13px;
      font-weight: 500;
      color: var(--color-text-secondary);
    }

    .meta-badge--success {
      background: var(--color-success-bg);
      color: #059669;
    }

    .section { margin-top: 8px; }

    .section__title {
      font-size: 18px;
      font-weight: 600;
      letter-spacing: -0.02em;
      margin-bottom: 16px;
    }

    .doc-content {
      background: var(--color-surface);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-lg);
      padding: 32px;
      line-height: 1.75;
      color: var(--color-text-secondary);
    }

    .doc-content h3 {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-top: 28px;
      margin-bottom: 10px;
      font-size: 16px;
      font-weight: 600;
      color: var(--color-text-primary);
      letter-spacing: -0.01em;
    }

    .section-number {
      width: 26px;
      height: 26px;
      border-radius: var(--radius-md);
      background: var(--color-primary-light);
      color: var(--color-primary);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 13px;
      font-weight: 700;
      flex-shrink: 0;
    }

    .doc-content p {
      margin-bottom: 14px;
      font-size: 14px;
    }

    .callout {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      margin: 20px 0;
      padding: 14px 16px;
      background: var(--color-warning-bg);
      border: 1px solid #fde68a;
      border-radius: var(--radius-md);
      font-size: 13px;
      font-weight: 500;
      color: #92400e;
      line-height: 1.5;
    }

    .callout svg {
      flex-shrink: 0;
      margin-top: 1px;
    }

    @media (max-width: 768px) {
      .page { padding: 20px; }
      .page__title { font-size: 20px; }
      .doc-content { padding: 20px; }
    }
  `],
})
export class KnowledgeBaseComponent implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly pageContext = inject(PageContextService);

  documentTitle = 'Risk Management Framework v2.1';
  status = 'Published';
  private documentId = 'risk-mgmt-v2';

  ngOnInit(): void {
    const paramId = this.route.snapshot.paramMap.get('documentId');
    if (paramId) {
      this.documentId = paramId;
    }

    this.pageContext.setContext({
      page: 'knowledge-base',
      document_id: this.documentId,
      document_title: this.documentTitle,
      status: this.status,
    });
  }

  ngOnDestroy(): void {
    this.pageContext.clearContext();
  }
}
