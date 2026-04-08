import { PageId } from './page-id.enum';
import { PageRegistryEntry } from './context.types';

// ═══════════════════════════════════════════════════════════════════
// PAGE CONTEXT REGISTRY — Single source of truth for all pages.
//
// To add a new page:
//   1. Add to PageId enum in page-id.enum.ts
//   2. Add a block below (copy an existing one)
//   3. Call setContext({ page: PageId.YourPage, ... }) in the component
//
// sendToPrompt: true  → sent to AI assistant
// persist: true       → saved to sessionStorage (survives refresh)
// Both false          → in-memory only (use for large objects)
// ═══════════════════════════════════════════════════════════════════

export const PAGE_REGISTRY: Record<PageId, PageRegistryEntry> = {

  [PageId.TradingDashboard]: {
    displayName: 'Trading Dashboard',
    contextSchema: {
      project_id:        { type: 'string',   sendToPrompt: true,  persist: true  },
      project_name:      { type: 'string',   sendToPrompt: true,  persist: true  },
      active_strategies: { type: 'string[]', sendToPrompt: true,  persist: true  },
      status:            { type: 'string',   sendToPrompt: true,  persist: true  },
      chart_config:      { type: 'object',   sendToPrompt: false, persist: false },
      trade_history:     { type: 'object[]', sendToPrompt: false, persist: false },
    },
    quickActions: [
      { label: 'Summarize P&L',    prompt: 'Summarize the current P&L for this project' },
      { label: 'Active strategies', prompt: 'List all active trading strategies and their status' },
      { label: 'Risk exposure',     prompt: 'What is the current risk exposure for this project?' },
      { label: 'Recent trades',     prompt: 'Show me the most recent trades for this project' },
    ],
  },

  [PageId.MarketAnalysis]: {
    displayName: 'Market Analysis',
    contextSchema: {
      active_markets: { type: 'string[]', sendToPrompt: true,  persist: true  },
      date_range:     { type: 'string',   sendToPrompt: true,  persist: true  },
      country:        { type: 'string',   sendToPrompt: true,  persist: true  },
      price_series:   { type: 'object[]', sendToPrompt: false, persist: false },
    },
    quickActions: [
      { label: 'Market overview',  prompt: 'Give me an overview of the active markets' },
      { label: 'Top movers',       prompt: 'What are the top movers today?' },
      { label: 'Sector breakdown', prompt: 'Break down performance by sector' },
      { label: 'Volatility check', prompt: 'What is the current market volatility?' },
    ],
  },

  [PageId.KnowledgeBase]: {
    displayName: 'Knowledge Base',
    contextSchema: {
      document_id:    { type: 'string', sendToPrompt: true,  persist: true  },
      document_title: { type: 'string', sendToPrompt: true,  persist: true  },
      status:         { type: 'string', sendToPrompt: true,  persist: true  },
      full_text:      { type: 'string', sendToPrompt: false, persist: false },
    },
    quickActions: [
      { label: 'Summarize doc',  prompt: 'Summarize this document' },
      { label: 'Key takeaways',  prompt: 'What are the key takeaways from this document?' },
      { label: 'Related docs',   prompt: 'Find related documents in the knowledge base' },
      { label: 'Fact check',     prompt: 'Verify the key claims in this document' },
    ],
  },

  [PageId.FullChat]: {
    displayName: 'Full Chat',
    contextSchema: {},
    quickActions: [],
  },
};
