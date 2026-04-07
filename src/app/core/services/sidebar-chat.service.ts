import { Injectable, signal, inject } from '@angular/core';
import { ChatMessage } from '../models';
import { PageContextService } from './page-context.service';

@Injectable({ providedIn: 'root' })
export class SidebarChatService {
  private readonly pageContext = inject(PageContextService);
  private readonly _messages = signal<ChatMessage[]>([]);
  private readonly _isStreaming = signal<boolean>(false);

  readonly messages = this._messages.asReadonly();
  readonly isStreaming = this._isStreaming.asReadonly();

  async sendMessage(content: string): Promise<void> {
    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content,
      timestamp: new Date(),
      type: 'text',
    };

    this._messages.update(msgs => [...msgs, userMsg]);
    this._isStreaming.set(true);

    // replace with real SSE endpoint later
    const response = await this.mockAgentResponse(content);

    const assistantMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'assistant',
      content: response,
      timestamp: new Date(),
      type: 'text',
      metadata: { context: this.pageContext.toPromptPayload() },
    };

    this._messages.update(msgs => [...msgs, assistantMsg]);
    this._isStreaming.set(false);
  }

  resetForNewPage(): void {
    this._messages.set([]);
    this._isStreaming.set(false);
  }

  restoreMessages(messages: ChatMessage[]): void {
    this._messages.set(messages);
  }

  private mockAgentResponse(userMessage: string): Promise<string> {
    const ctx = this.pageContext.context();
    const pageName = ctx?.page ?? 'unknown page';

    const responses: Record<string, string[]> = {
      'trading-dashboard': [
        `Based on the trading dashboard context, here's what I found:\n\nThe project currently has 3 active strategies running with a net P&L of +2.4%. The most recent trade was executed 15 minutes ago on the momentum strategy.\n\nWould you like me to drill deeper into any specific strategy?`,
        `Looking at the current risk exposure for this project:\n\n- **VaR (95%)**: $12,500\n- **Max Drawdown**: -3.2%\n- **Sharpe Ratio**: 1.45\n\nAll metrics are within acceptable thresholds.`,
      ],
      'market-analysis': [
        `Here's today's market overview:\n\n- **S&P 500**: +0.8% (bullish momentum)\n- **NASDAQ**: +1.2% (tech leading)\n- **VIX**: 14.2 (low volatility)\n\nSector rotation favoring technology and healthcare.`,
        `Top movers today:\n\n1. **NVDA** +4.5%\n2. **AAPL** +2.1%\n3. **TSLA** -1.8%\n\nVolume is 15% above the 20-day average.`,
      ],
      'knowledge-base': [
        `Document summary:\n\nThis document covers the key aspects of the trading framework, including risk management protocols and strategy deployment guidelines. Last updated 3 days ago.\n\nKey sections: Risk Parameters, Strategy Templates, Compliance Checklist.`,
        `Related documents found:\n\n1. "Risk Management v2.1" — 85% relevance\n2. "Strategy Backtesting Guide" — 72% relevance\n3. "Q4 Performance Review" — 68% relevance`,
      ],
    };

    const pageResponses = responses[pageName] ?? [
      `I received your message: "${userMessage}"\n\nI'm the sidebar assistant. I can help with context-specific questions about this page. The current context is: **${pageName}**.`,
    ];

    const response = pageResponses[Math.floor(Math.random() * pageResponses.length)];

    // Simulate network delay
    return new Promise(resolve => setTimeout(resolve, 800 + Math.random() * 700, response));
  }
}
