import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { PageContextService } from '../../core/services/page-context.service';
import { SidebarChatService } from '../../core/services/sidebar-chat.service';

@Component({
  selector: 'app-knowledge-base',
  standalone: true,
  template: `
    <div class="page">
      <h1>Knowledge Base</h1>
      <p class="page__subtitle">Document: {{ documentTitle }}</p>

      <div class="doc-meta">
        <span class="meta-badge">Status: {{ status }}</span>
        <span class="meta-badge">Last updated: 3 days ago</span>
        <span class="meta-badge">Author: R Purohit</span>
      </div>

      <div class="section">
        <h2>{{ documentTitle }}</h2>
        <div class="doc-content">
          <p>This document outlines the risk management framework for algorithmic trading operations. It covers position sizing rules, maximum drawdown limits, and emergency shutdown procedures.</p>
          <h3>1. Position Sizing</h3>
          <p>All strategies must adhere to a maximum position size of 5% of total AUM. Concentrated positions exceeding this limit trigger automatic rebalancing.</p>
          <h3>2. Drawdown Limits</h3>
          <p>Maximum drawdown per strategy: 10%. Maximum portfolio drawdown: 15%. Breaching either limit triggers strategy suspension pending review.</p>
          <h3>3. Emergency Procedures</h3>
          <p>In the event of abnormal market conditions (VIX > 40, circuit breakers triggered), all automated strategies are suspended and positions are hedged within 5 minutes.</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page { padding: 24px; }
    .page__subtitle { color: #6b7280; margin-top: 4px; }
    .doc-meta { display: flex; flex-wrap: wrap; gap: 8px; margin: 16px 0 24px; }
    .meta-badge {
      padding: 4px 12px;
      background: #f3f4f6;
      border-radius: 12px;
      font-size: 13px;
      color: #4b5563;
    }
    .section { margin-top: 24px; }
    .section h2 { margin-bottom: 16px; }
    .doc-content {
      background: #f9fafb;
      border: 1px solid #e5e7eb;
      border-radius: 8px;
      padding: 24px;
      line-height: 1.7;
    }
    .doc-content h3 { margin-top: 20px; margin-bottom: 8px; }
    .doc-content p { margin-bottom: 12px; }
  `],
})
export class KnowledgeBaseComponent implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly pageContext = inject(PageContextService);
  private readonly chatService = inject(SidebarChatService);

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

    this.chatService.resetForNewPage();
  }

  ngOnDestroy(): void {
    this.pageContext.clearContext();
  }
}
