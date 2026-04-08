import { Injectable, signal, inject, NgZone } from '@angular/core';
import { ChatMessage, MessageType } from '../models';
import { PageContextService } from './page-context.service';
import { environment } from '../../../environments/environment';

// ═══════════════════════════════════════════════════════════════════
// MOCK MODE TOGGLE — Comment/uncomment this single line to switch
// ═══════════════════════════════════════════════════════════════════
const USE_MOCK = true;
// const USE_MOCK = false;
// ═══════════════════════════════════════════════════════════════════

export interface StreamEvent {
  type: 'text' | 'chart' | 'handoff' | 'done' | 'error';
  data: string;
  agent?: string;
  metadata?: Record<string, any>;
}

export interface ChatError {
  message: string;
  retryable: boolean;
  timestamp: Date;
}

@Injectable({ providedIn: 'root' })
export class SidebarChatService {
  private readonly pageContext = inject(PageContextService);
  private readonly zone = inject(NgZone);

  private readonly _messages = signal<ChatMessage[]>([]);
  private readonly _isStreaming = signal<boolean>(false);
  private readonly _activeAgent = signal<string | null>(null);
  private readonly _error = signal<ChatError | null>(null);
  private readonly _streamingContent = signal<string>('');
  private readonly _draftText = signal<string>('');

  private abortController: AbortController | null = null;
  private sessionId: string = crypto.randomUUID();
  private mockCallCount = 0;

  readonly messages = this._messages.asReadonly();
  readonly isStreaming = this._isStreaming.asReadonly();
  readonly activeAgent = this._activeAgent.asReadonly();
  readonly error = this._error.asReadonly();
  readonly streamingContent = this._streamingContent.asReadonly();
  readonly draftText = this._draftText.asReadonly();

  saveDraft(text: string): void {
    this._draftText.set(text);
  }

  get currentSessionId(): string {
    return this.sessionId;
  }

  async sendMessage(content: string): Promise<void> {
    this._error.set(null);

    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content,
      timestamp: new Date(),
      type: 'text',
    };

    this._messages.update(msgs => [...msgs, userMsg]);
    this._isStreaming.set(true);
    this._streamingContent.set('');

    try {
      if (USE_MOCK) {
        await this.mockStreamResponse(content);
      } else {
        await this.streamResponse(content);
      }
    } catch (err: any) {
      if (err.name === 'AbortError') return;

      this._error.set({
        message: err.message || 'Failed to get response from assistant',
        retryable: true,
        timestamp: new Date(),
      });
      this._isStreaming.set(false);
      this._activeAgent.set(null);
    }
  }

  cancelStream(): void {
    this.abortController?.abort();
    this.abortController = null;
    this._isStreaming.set(false);
    this._activeAgent.set(null);

    const partial = this._streamingContent();
    if (partial) {
      this._messages.update(msgs => [
        ...msgs,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: partial + '\n\n_(cancelled)_',
          timestamp: new Date(),
          type: 'text' as MessageType,
        },
      ]);
      this._streamingContent.set('');
    }
  }

  async retryLastMessage(): Promise<void> {
    const msgs = this._messages();
    const lastUserMsg = [...msgs].reverse().find(m => m.role === 'user');
    if (lastUserMsg) {
      this._error.set(null);
      this._isStreaming.set(true);
      this._streamingContent.set('');
      try {
        if (USE_MOCK) {
          await this.mockStreamResponse(lastUserMsg.content);
        } else {
          await this.streamResponse(lastUserMsg.content);
        }
      } catch (err: any) {
        if (err.name === 'AbortError') return;
        this._error.set({
          message: err.message || 'Retry failed',
          retryable: true,
          timestamp: new Date(),
        });
        this._isStreaming.set(false);
      }
    }
  }

  resetForNewPage(): void {
    this.cancelStream();
    this._messages.set([]);
    this._isStreaming.set(false);
    this._error.set(null);
    this._activeAgent.set(null);
    this._streamingContent.set('');
    this._draftText.set('');
    this.sessionId = crypto.randomUUID();
    this.mockCallCount = 0;
  }

  restoreMessages(messages: ChatMessage[]): void {
    this._messages.set(messages);
  }

  // ═══════════════════════════════════════════════════════════════
  // PRODUCTION: Real SSE streaming against backend API
  // ═══════════════════════════════════════════════════════════════

  private async streamResponse(userMessage: string): Promise<void> {
    this.abortController = new AbortController();
    const { signal } = this.abortController;

    const url = `${environment.sidebarApi.baseUrl}${environment.sidebarApi.messageEndpoint}`;

    const body = {
      message: userMessage,
      session_id: this.sessionId,
      page_context: this.pageContext.context(),
    };

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal,
    });

    if (!response.ok) {
      throw new Error(`Server error: ${response.status} ${response.statusText}`);
    }

    if (!response.body) {
      throw new Error('No response body — SSE streaming not supported');
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let accumulated = '';
    let messageType: MessageType = 'text';
    let metadata: Record<string, any> = {};

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;

          const raw = line.slice(6).trim();
          if (!raw || raw === '[DONE]') continue;

          try {
            const event: StreamEvent = JSON.parse(raw);
            this.zone.run(() => this.handleStreamEvent(event, accumulated, messageType, metadata));

            if (event.type === 'text') {
              accumulated += event.data;
              this._streamingContent.set(accumulated);
            } else if (event.type === 'chart') {
              messageType = 'chart';
              metadata = { ...metadata, chartOptions: event.data };
            } else if (event.type === 'handoff') {
              this._activeAgent.set(event.agent ?? 'Sub-agent');
            } else if (event.type === 'done') {
              this._activeAgent.set(null);
            } else if (event.type === 'error') {
              throw new Error(event.data);
            }
          } catch (parseErr: any) {
            if (parseErr instanceof SyntaxError) {
              accumulated += raw;
              this.zone.run(() => this._streamingContent.set(accumulated));
            } else {
              throw parseErr;
            }
          }
        }
      }
    } finally {
      reader.releaseLock();
    }

    this.zone.run(() => {
      if (accumulated) {
        this._messages.update(msgs => [
          ...msgs,
          {
            id: crypto.randomUUID(),
            role: 'assistant' as const,
            content: accumulated,
            timestamp: new Date(),
            type: messageType,
            metadata: Object.keys(metadata).length ? metadata : undefined,
          },
        ]);
      }
      this._isStreaming.set(false);
      this._activeAgent.set(null);
      this._streamingContent.set('');
      this.abortController = null;
    });
  }

  private handleStreamEvent(
    event: StreamEvent,
    _accumulated: string,
    _messageType: MessageType,
    _metadata: Record<string, any>
  ): void {
    // Hook point for future extensions (logging, analytics, session writes)
  }

  // ═══════════════════════════════════════════════════════════════
  // MOCK: Simulates all streaming scenarios for showcase
  //
  // Cycles through 4 scenarios per page:
  //   1. Plain text streaming (chunk-by-chunk)
  //   2. Handoff to sub-agent → then streamed response
  //   3. Chart response (ECharts data embedded)
  //   4. Error case (retryable)
  //
  // Each call advances to the next scenario automatically.
  // ═══════════════════════════════════════════════════════════════

  private async mockStreamResponse(userMessage: string): Promise<void> {
    this.abortController = new AbortController();
    const signal = this.abortController.signal;
    const page = this.pageContext.context()?.page ?? 'unknown';
    const scenario = this.mockCallCount % 4;
    this.mockCallCount++;

    switch (scenario) {
      case 0:
        await this.mockScenarioTextStream(page, userMessage, signal);
        break;
      case 1:
        await this.mockScenarioHandoff(page, signal);
        break;
      case 2:
        await this.mockScenarioChart(page, signal);
        break;
      case 3:
        await this.mockScenarioError();
        break;
    }
  }

  /**
   * Scenario 1: Plain text streamed token-by-token
   */
  private async mockScenarioTextStream(page: string, userMessage: string, signal: AbortSignal): Promise<void> {
    const responses: Record<string, string> = {
      'trading-dashboard':
        'Based on the trading dashboard context, here\'s what I found:\n\n' +
        'The project **Alpha-7** currently has 3 active strategies running:\n' +
        '- **Momentum**: +1.8% today, 4 open positions\n' +
        '- **Mean Reversion**: +0.3% today, 5 open positions\n' +
        '- **Pairs Trading**: +0.3% today, 3 open positions\n\n' +
        'Net P&L across all strategies is **+2.4%** over the last 24 hours. ' +
        'Risk metrics are within acceptable thresholds with a VaR(95%) of $12,500 and max drawdown of -3.2%.\n\n' +
        'Would you like me to drill deeper into any specific strategy?',
      'market-analysis':
        'Here\'s today\'s market overview for US Equities:\n\n' +
        '**Index Performance:**\n' +
        '- S&P 500: 5,234.18 (+0.82%)\n' +
        '- NASDAQ: 16,742.39 (+1.21%)\n' +
        '- VIX: 14.2 (low volatility regime)\n\n' +
        '**Sector Rotation:**\n' +
        'Technology and Healthcare are leading with +1.8% and +1.2% respectively. ' +
        'Energy is the laggard at -0.6%. Volume is 15% above the 20-day average, ' +
        'indicating strong institutional participation.\n\n' +
        'Breadth indicators suggest the rally has broad support across market caps.',
      'knowledge-base':
        'Here\'s a summary of **Risk Management Framework v2.1**:\n\n' +
        'This document defines three core risk controls:\n\n' +
        '1. **Position Sizing** — Max 5% of AUM per strategy. Auto-rebalancing triggers on breach.\n' +
        '2. **Drawdown Limits** — 10% per strategy, 15% portfolio-wide. Breach suspends the strategy.\n' +
        '3. **Emergency Procedures** — VIX > 40 or circuit breakers trigger full suspension with 5-minute hedge deadline.\n\n' +
        'Last updated 3 days ago by J. Smith. Status: Published.',
    };

    const fullText = responses[page] ??
      `I received your message: "${userMessage}"\n\nI'm the sidebar assistant on the **${page}** page. I can answer context-specific questions about the data on this page.`;

    // Stream word-by-word with realistic timing
    const words = fullText.split(/(?<=\s)/);
    let accumulated = '';

    for (const word of words) {
      if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
      accumulated += word;
      this._streamingContent.set(accumulated);
      await this.delay(30 + Math.random() * 40);
    }

    this.finalizeMessage(accumulated, 'text');
  }

  /**
   * Scenario 2: Handoff to sub-agent, then streamed response
   */
  private async mockScenarioHandoff(page: string, signal: AbortSignal): Promise<void> {
    const agentNames: Record<string, string> = {
      'trading-dashboard': 'Trading Analysis Agent',
      'market-analysis': 'Market Data Agent',
      'knowledge-base': 'Knowledge Retrieval Agent',
    };

    const agentName = agentNames[page] ?? 'Specialist Agent';

    // Phase 1: Show handoff indicator
    this._activeAgent.set(agentName);
    await this.delay(2000);
    if (signal.aborted) throw new DOMException('Aborted', 'AbortError');

    // Phase 2: Agent "responds" — clear handoff, start streaming
    this._activeAgent.set(null);

    const handoffResponses: Record<string, string> = {
      'trading-dashboard':
        `[Handed off to ${agentName}]\n\n` +
        'After analyzing the live trading data, here are the key insights:\n\n' +
        '**Strategy Performance (Last 4 hours):**\n' +
        '- Momentum strategy executed 7 trades with a 71% win rate\n' +
        '- Pairs trading correlation between MSFT/GOOG remains strong at 0.87\n' +
        '- Mean reversion signals are weakening — consider reducing exposure\n\n' +
        '**Recommendation:** The momentum strategy is performing well in the current trend-following environment. ' +
        'Consider increasing allocation by 10% while the VIX remains below 15.',
      'market-analysis':
        `[Handed off to ${agentName}]\n\n` +
        'Deep analysis of current market conditions:\n\n' +
        '**Macro Signals:**\n' +
        '- 10Y Treasury yield: 4.12% (stable)\n' +
        '- Dollar Index: 104.2 (+0.1%)\n' +
        '- Crude Oil: $78.50 (-0.8%)\n\n' +
        '**Flow Analysis:**\n' +
        'Institutional buying detected in semiconductor names. ' +
        'Options market shows elevated call buying in NVDA and AMD with 2-week expiries. ' +
        'This suggests smart money positioning for potential upside catalysts.',
      'knowledge-base':
        `[Handed off to ${agentName}]\n\n` +
        'Cross-referencing with related documents in the knowledge base:\n\n' +
        '**Related Documents Found:**\n' +
        '1. "Strategy Backtesting Guide v3.0" — references the same drawdown limits\n' +
        '2. "Q4 Performance Review" — shows 2 instances where emergency procedures were activated\n' +
        '3. "Compliance Audit 2024" — confirmed all limits are aligned with regulatory requirements\n\n' +
        '**Key Finding:** The emergency procedure hedge deadline was reduced from 10 minutes to 5 minutes ' +
        'after the Q3 incident. This is reflected in v2.1 but not in the backtesting guide.',
    };

    const fullText = handoffResponses[page] ?? `[Handed off to ${agentName}]\n\nThe specialist agent has analyzed the context and found no critical issues.`;
    const words = fullText.split(/(?<=\s)/);
    let accumulated = '';

    for (const word of words) {
      if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
      accumulated += word;
      this._streamingContent.set(accumulated);
      await this.delay(25 + Math.random() * 35);
    }

    this.finalizeMessage(accumulated, 'text');
  }

  /**
   * Scenario 3: Chart response with ECharts data
   */
  private async mockScenarioChart(page: string, signal: AbortSignal): Promise<void> {
    // Phase 1: Stream the text part
    const chartIntros: Record<string, string> = {
      'trading-dashboard': 'Here\'s the P&L breakdown across your active strategies over the last 7 days:',
      'market-analysis': 'Here\'s the sector performance breakdown for today:',
      'knowledge-base': 'Here\'s the document activity over the past week:',
    };

    const introText = chartIntros[page] ?? 'Here\'s a visual breakdown of the data:';
    const words = introText.split(/(?<=\s)/);
    let accumulated = '';

    for (const word of words) {
      if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
      accumulated += word;
      this._streamingContent.set(accumulated);
      await this.delay(30 + Math.random() * 40);
    }

    await this.delay(300);

    // Phase 2: Build chart options per page
    const chartOptions = this.getChartOptionsForPage(page);

    // Finalize as chart message
    this._messages.update(msgs => [
      ...msgs,
      {
        id: crypto.randomUUID(),
        role: 'assistant' as const,
        content: accumulated,
        timestamp: new Date(),
        type: 'chart' as MessageType,
        metadata: { chartOptions },
      },
    ]);
    this._isStreaming.set(false);
    this._activeAgent.set(null);
    this._streamingContent.set('');
    this.abortController = null;
  }

  /**
   * Scenario 4: Error case — demonstrates retry UI
   */
  private async mockScenarioError(): Promise<void> {
    await this.delay(1500);

    this._error.set({
      message: 'Connection to assistant timed out. The backend may be temporarily unavailable.',
      retryable: true,
      timestamp: new Date(),
    });
    this._isStreaming.set(false);
    this._activeAgent.set(null);
    this._streamingContent.set('');
  }

  private getChartOptionsForPage(page: string): Record<string, any> {
    switch (page) {
      case 'trading-dashboard':
        return {
          tooltip: { trigger: 'axis' },
          legend: { data: ['Momentum', 'Mean Rev.', 'Pairs'], bottom: 0, textStyle: { fontSize: 11 } },
          grid: { left: 40, right: 16, top: 16, bottom: 36 },
          xAxis: { type: 'category', data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], axisLabel: { fontSize: 11 } },
          yAxis: { type: 'value', axisLabel: { fontSize: 11, formatter: '{value}%' } },
          series: [
            { name: 'Momentum', type: 'line', smooth: true, data: [0.5, 1.1, 0.8, 1.5, 2.0, 1.8, 2.4], itemStyle: { color: '#4f46e5' } },
            { name: 'Mean Rev.', type: 'line', smooth: true, data: [0.2, -0.1, 0.4, 0.3, 0.1, 0.5, 0.3], itemStyle: { color: '#059669' } },
            { name: 'Pairs', type: 'line', smooth: true, data: [0.1, 0.3, 0.2, 0.5, 0.4, 0.6, 0.3], itemStyle: { color: '#d97706' } },
          ],
        };

      case 'market-analysis':
        return {
          tooltip: { trigger: 'item', formatter: '{b}: {c}%' },
          grid: { left: 50, right: 16, top: 16, bottom: 8 },
          xAxis: { type: 'value', axisLabel: { fontSize: 11, formatter: '{value}%' } },
          yAxis: { type: 'category', data: ['Energy', 'Financials', 'Healthcare', 'Technology'], axisLabel: { fontSize: 11 } },
          series: [{
            type: 'bar',
            data: [
              { value: -0.6, itemStyle: { color: '#dc2626' } },
              { value: 0.4, itemStyle: { color: '#059669' } },
              { value: 1.2, itemStyle: { color: '#059669' } },
              { value: 1.8, itemStyle: { color: '#059669' } },
            ],
          }],
        };

      case 'knowledge-base':
        return {
          tooltip: { trigger: 'axis' },
          grid: { left: 40, right: 16, top: 16, bottom: 28 },
          xAxis: { type: 'category', data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], axisLabel: { fontSize: 11 } },
          yAxis: { type: 'value', axisLabel: { fontSize: 11 } },
          series: [{
            name: 'Edits',
            type: 'bar',
            data: [5, 12, 8, 15, 3, 1, 0],
            itemStyle: { color: '#4f46e5', borderRadius: [4, 4, 0, 0] },
          }],
        };

      default:
        return {
          tooltip: {},
          xAxis: { type: 'category', data: ['A', 'B', 'C', 'D'] },
          yAxis: { type: 'value' },
          series: [{ type: 'bar', data: [10, 20, 15, 25], itemStyle: { color: '#4f46e5' } }],
        };
    }
  }

  private finalizeMessage(content: string, type: MessageType, metadata?: Record<string, any>): void {
    this._messages.update(msgs => [
      ...msgs,
      {
        id: crypto.randomUUID(),
        role: 'assistant' as const,
        content,
        timestamp: new Date(),
        type,
        metadata,
      },
    ]);
    this._isStreaming.set(false);
    this._activeAgent.set(null);
    this._streamingContent.set('');
    this.abortController = null;
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
