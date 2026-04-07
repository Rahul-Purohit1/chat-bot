import { Injectable } from '@angular/core';
import { QuickAction } from '../models';

const QUICK_ACTIONS: Record<string, QuickAction[]> = {
  'trading-dashboard': [
    { label: 'Summarize P&L', prompt: 'Summarize the current P&L for this project' },
    { label: 'Active strategies', prompt: 'List all active trading strategies and their status' },
    { label: 'Risk exposure', prompt: 'What is the current risk exposure for this project?' },
    { label: 'Recent trades', prompt: 'Show me the most recent trades for this project' },
  ],
  'market-analysis': [
    { label: 'Market overview', prompt: 'Give me an overview of the active markets' },
    { label: 'Top movers', prompt: 'What are the top movers today?' },
    { label: 'Sector breakdown', prompt: 'Break down performance by sector' },
    { label: 'Volatility check', prompt: 'What is the current market volatility?' },
  ],
  'knowledge-base': [
    { label: 'Summarize doc', prompt: 'Summarize this document' },
    { label: 'Key takeaways', prompt: 'What are the key takeaways from this document?' },
    { label: 'Related docs', prompt: 'Find related documents in the knowledge base' },
    { label: 'Fact check', prompt: 'Verify the key claims in this document' },
  ],
};

@Injectable({ providedIn: 'root' })
export class QuickActionService {
  getActions(page: string): QuickAction[] {
    return QUICK_ACTIONS[page] ?? [];
  }
}
