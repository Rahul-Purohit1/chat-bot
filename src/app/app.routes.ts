import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'trading/alpha-7', pathMatch: 'full' },
  {
    path: 'trading/:projectId',
    loadComponent: () =>
      import('./pages/trading-dashboard/trading-dashboard.component').then(
        m => m.TradingDashboardComponent
      ),
  },
  {
    path: 'market-analysis',
    loadComponent: () =>
      import('./pages/market-analysis/market-analysis.component').then(
        m => m.MarketAnalysisComponent
      ),
  },
  {
    path: 'kb/:documentId',
    loadComponent: () =>
      import('./pages/knowledge-base/knowledge-base.component').then(
        m => m.KnowledgeBaseComponent
      ),
  },
  {
    path: 'chat',
    loadComponent: () =>
      import('./pages/full-chat/full-chat.component').then(
        m => m.FullChatComponent
      ),
  },
];
