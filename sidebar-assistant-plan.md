# Sidebar Assistant — Frontend Technical Plan

## Table of Contents

1. [Tech Stack & Dependencies](#1-tech-stack--dependencies)
2. [Architecture Overview](#2-architecture-overview)
3. [Implementation Plan](#3-implementation-plan)
4. [In-Depth: Page Context Persistence Strategies](#4-in-depth-page-context-persistence-strategies)
5. [Phased Delivery](#5-phased-delivery)

---

## 1. Tech Stack & Dependencies

### Core Framework

- **Angular 17+** (standalone components, signals, new control flow)
- **Angular Router** — route events for context detection and lifecycle hooks
- **Angular CDK** — overlay/portal utilities for sidebar positioning
- **RxJS** — reactive streams for context changes, route events, and chat message flow

### State Management

- **Angular Signals** (preferred for local/shared state) — lightweight, no library overhead
- **RxJS BehaviorSubjects** as fallback where observable streams are needed (e.g. WebSocket messages)
- No NgRx/NGXS — this feature doesn't warrant a full store; a dedicated service with signals is cleaner

### UI & Charting

- **Angular Material / Custom component library** (whichever the app already uses)
- **ECharts (ngx-echarts)** — already used in the main chat; will be reused inside the sidebar with a responsive 360px config
- **Angular Animations** — sidebar open/close transitions

### Backend Communication (Frontend Perspective)

- **HttpClient** — REST calls to the sidebar agent endpoint
- **SSE (Server-Sent Events) via EventSource or fetch stream** — for streaming agent responses token-by-token into the sidebar
- **Firebase Firestore SDK (@angular/fire)** — conversation persistence (reads/writes from the frontend; Firestore security rules enforce auth)

### Persistence

- **Firebase Firestore** — conversation history and session metadata
- **localStorage** — sidebar collapsed/expanded state per user
- **Angular Router state** — ephemeral page context tied to the active route

### Build & Quality

- **TypeScript strict mode**
- **ESLint + Prettier**
- **Jest / Karma** — unit tests for context service, sidebar state logic
- **Cypress / Playwright** — E2E for sidebar open/close, route-change context refresh

---

## 2. Architecture Overview

### Component Tree

```
AppComponent
├── RouterOutlet (main content — trading, MA, KB, etc.)
└── SidebarShellComponent (persistent, lives outside router-outlet)
    ├── SidebarToggleButtonComponent
    ├── SidebarHeaderComponent (page title, close button)
    ├── QuickActionChipsComponent (page-specific prompts)
    ├── ChatMessageListComponent (scrollable message area)
    │   ├── UserMessageComponent
    │   ├── AssistantMessageComponent
    │   │   └── EChartsWidgetComponent (when agent returns chart data)
    │   └── HandoffIndicatorComponent (when sub-agent invoked)
    ├── ChatInputComponent (text input + send)
    └── OpenInFullChatButtonComponent
```

### Key Services

| Service | Responsibility |
|---|---|
| `PageContextService` | Collects, stores, and emits the current page's context payload. Single source of truth. |
| `SidebarStateService` | Manages open/closed state, persists to localStorage, exposes signal. |
| `SidebarChatService` | Sends messages to the sidebar agent API, handles SSE streaming, manages local message array. |
| `SidebarSessionService` | Creates/loads/persists sidebar sessions in Firestore. Maps sessions to page + user. |
| `QuickActionService` | Returns the set of quick-action chips for a given page context. |
| `ChatEscalationService` | Packages the current sidebar conversation + page context and navigates to the full chat page. |

### Data Flow (Single Message Lifecycle)

```
User types message
  → ChatInputComponent emits
  → SidebarChatService
      1. Reads current context from PageContextService
      2. Appends user message to local message array
      3. Writes user message to Firestore via SidebarSessionService
      4. POSTs to backend sidebar agent endpoint:
           { message, page_context, session_id }
      5. Opens SSE stream for response
      6. Token-by-token updates the assistant message in local array
      7. On stream complete → writes final assistant message to Firestore
  → ChatMessageListComponent re-renders via signal/async pipe
```

### Route Change Lifecycle

```
Angular Router NavigationEnd event
  → PageContextService.updateContext(newPayload)
  → SidebarChatService:
      • Finalizes current session (if any)
      • Starts new session with new page context
      • Clears local message array (conversation history preserved in Firestore)
  → QuickActionService recalculates chips
  → SidebarHeaderComponent updates page label
```

---

## 3. Implementation Plan

### 3.1 — Sidebar Shell & Layout

**Goal:** A persistent, collapsible sidebar that exists outside the router-outlet and does not interfere with main content.

**Approach:**

The sidebar lives in `AppComponent`'s template alongside `<router-outlet>`. Two layout strategies to choose from:

- **Overlay (recommended for v1):** Sidebar is `position: fixed; right: 0; top: 0; height: 100vh; width: 360px; z-index: 1000`. Main content is unaffected. A semi-transparent backdrop can optionally be shown on mobile.
- **Push:** Main content wrapper gets `margin-right: 360px` when sidebar is open. Requires the main content to reflow — more disruptive, heavier to implement.

The collapsed/expanded state is stored in `localStorage` under a key like `sidebar_collapsed_{userId}`. On app init, `SidebarStateService` reads this value and applies the correct state. Toggle button is always visible (e.g. a floating icon at the bottom-right or a tab on the right edge).

**Key implementation details:**

- Use `@if (sidebarOpen())` with Angular's new control flow (signal-based) for conditional rendering, or always render and toggle a CSS class for animation purposes.
- Angular Animations: use `trigger('slideInOut', [...])` for smooth 300ms ease-in-out slide from the right.
- On mobile (< 768px), sidebar goes full-width as a bottom sheet or full overlay.

```typescript
// sidebar-state.service.ts (simplified)
@Injectable({ providedIn: 'root' })
export class SidebarStateService {
  private readonly STORAGE_KEY = 'sidebar_collapsed';
  
  isOpen = signal<boolean>(!this.readCollapsedState());

  toggle(): void {
    this.isOpen.update(v => !v);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(!this.isOpen()));
  }

  private readCollapsedState(): boolean {
    return JSON.parse(localStorage.getItem(this.STORAGE_KEY) ?? 'false');
  }
}
```

### 3.2 — Page Context Registration System

**Goal:** Every routed page declares a context payload that the sidebar agent can use.

**Two approaches (choose one):**

**Option A — Route Data + Resolver (static + dynamic hybrid)**

Each route declares a `sidebarContext` key in its route data. A resolver or guard fetches dynamic values (e.g. project name from a store/service) and merges them.

```typescript
// app.routes.ts
{
  path: 'trading/:projectId',
  component: TradingDashboardComponent,
  data: { sidebarContext: { page: 'trading-dashboard' } },
  resolve: { dynamicContext: tradingContextResolver }
}

// trading-context.resolver.ts
export const tradingContextResolver: ResolveFn<Record<string, any>> = (route) => {
  const projectService = inject(ProjectService);
  const projectId = route.paramMap.get('projectId')!;
  return projectService.getProjectSummary(projectId).pipe(
    map(p => ({
      project_id: p.id,
      project_name: p.name,
      active_strategies: p.strategies.map(s => s.id),
      status: p.status
    }))
  );
};
```

**Option B — Component self-registration (imperative)**

Each page component injects `PageContextService` and calls `setContext()` in `ngOnInit`.

```typescript
// trading-dashboard.component.ts
export class TradingDashboardComponent implements OnInit, OnDestroy {
  private ctx = inject(PageContextService);
  
  ngOnInit() {
    this.ctx.setContext({
      page: 'trading-dashboard',
      project_id: this.project.id,
      project_name: this.project.name,
      active_strategies: this.project.strategies.map(s => s.id),
      status: this.project.status
    });
  }

  ngOnDestroy() {
    this.ctx.clearContext();
  }
}
```

**Recommendation:** Use Option B for v1 — simpler, no resolver wiring, each component owns its context. Context is always derived from the component's already-loaded data, so no extra API calls. Move to Option A later if you want route-level consistency and pre-fetching.

### 3.3 — PageContextService (Core)

```typescript
@Injectable({ providedIn: 'root' })
export class PageContextService {
  private readonly _context = signal<PageContext | null>(null);
  
  /** Current page context as a readonly signal */
  readonly context = this._context.asReadonly();

  /** Called by each page component on init */
  setContext(ctx: PageContext): void {
    this._context.set(ctx);
  }

  /** Called on component destroy or route change */
  clearContext(): void {
    this._context.set(null);
  }

  /** Serialized for the agent system prompt */
  toPromptPayload(): string {
    const ctx = this._context();
    if (!ctx) return 'No page context available.';
    return JSON.stringify(ctx);
  }
}

export interface PageContext {
  page: string;
  [key: string]: any;
}
```

### 3.4 — Sidebar Agent Communication

**What the frontend does:**

- Sends messages to a backend endpoint (e.g. `POST /api/sidebar/message`)
- Request body: `{ session_id, message, page_context }`
- Receives streaming response via SSE

**What the backend handles (out of scope for frontend):**

- Receiving the page context and injecting it into the agent's system prompt
- Routing to the correct sub-agent (VT, MA, KB) based on `page_context.page`
- Managing the OpenAI Agents SDK session
- Returning streamed tokens via SSE
- Returning structured chart data when the agent decides to show a chart

```typescript
// sidebar-chat.service.ts (streaming via fetch + ReadableStream)
@Injectable({ providedIn: 'root' })
export class SidebarChatService {
  private messages = signal<ChatMessage[]>([]);
  readonly messages$ = this.messages.asReadonly();

  async sendMessage(userMessage: string, context: PageContext, sessionId: string): Promise<void> {
    // Add user message locally
    this.messages.update(msgs => [...msgs, { role: 'user', content: userMessage }]);

    // Start streaming from backend
    const response = await fetch('/api/sidebar/message', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        session_id: sessionId,
        message: userMessage,
        page_context: context
      })
    });

    const reader = response.body!.getReader();
    const decoder = new TextDecoder();
    let assistantContent = '';

    // Add placeholder assistant message
    this.messages.update(msgs => [...msgs, { role: 'assistant', content: '' }]);

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      
      const chunk = decoder.decode(value);
      assistantContent += this.parseSSEChunk(chunk);
      
      // Update the last message (assistant) with accumulated content
      this.messages.update(msgs => {
        const updated = [...msgs];
        updated[updated.length - 1] = { role: 'assistant', content: assistantContent };
        return updated;
      });
    }
  }

  resetForNewPage(): void {
    this.messages.set([]);
  }
}
```

### 3.5 — Quick Action Chips

Quick actions are static prompt shortcuts configured per page type. They appear as tappable chips above the chat input.

```typescript
// quick-action.service.ts
@Injectable({ providedIn: 'root' })
export class QuickActionService {
  private readonly actionsMap: Record<string, QuickAction[]> = {
    'trading-dashboard': [
      { label: 'Show revenue summary', prompt: 'Show me the revenue summary for this project.' },
      { label: 'Compare strategies', prompt: 'Compare the active strategies and tell me which is performing best.' },
      { label: 'Best performing strategy?', prompt: 'What is the best performing strategy and why?' }
    ],
    'market-analysis': [
      { label: 'Plot date range', prompt: 'Plot the market data for the current date range.' },
      { label: 'Price spike analysis', prompt: 'What drove the recent price spike in the selected market?' }
    ],
    'knowledge-base': [
      { label: 'Summarise document', prompt: 'Summarise this document in 3-5 key points.' },
      { label: 'Suggest improvements', prompt: 'Suggest improvements to this document.' }
    ]
  };

  getActions(page: string): QuickAction[] {
    return this.actionsMap[page] ?? [];
  }
}
```

### 3.6 — ECharts in Sidebar

The main chat already has an ECharts chart component. Reuse it inside the sidebar with a width constraint.

**Key changes for sidebar rendering:**

- Pass a fixed width of `328px` (360px minus padding) to the chart component
- Set ECharts option `grid: { left: 40, right: 16 }` for tighter margins
- Use `autoResize: true` on the `ngx-echarts` directive — it will adapt when the sidebar opens/closes
- Legends should go below the chart (`legend: { bottom: 0 }`) since horizontal space is limited
- Reduce font sizes in axis labels and tooltips by ~2px compared to main chat

No new chart component is needed — just a wrapper that applies sidebar-specific defaults.

### 3.7 — "Open in Full Chat" Escalation

When the user clicks "Open in full chat," the current sidebar conversation is transferred to the main chat page.

```typescript
// chat-escalation.service.ts
@Injectable({ providedIn: 'root' })
export class ChatEscalationService {
  private router = inject(Router);
  private sidebarChat = inject(SidebarChatService);
  private pageContext = inject(PageContextService);

  escalateToFullChat(sessionId: string): void {
    // Option 1: Pass session ID as query param — full chat loads history from Firestore
    this.router.navigate(['/chat'], {
      queryParams: {
        escalatedFrom: sessionId,
        sourceContext: JSON.stringify(this.pageContext.context())
      }
    });
  }
}
```

The full chat page detects `escalatedFrom` in query params, loads that session's messages from Firestore, and continues the conversation with the full agent.

### 3.8 — Conversation Persistence (Firestore)

**What the frontend does:**

- On first message in a new page context → create a new sidebar session document in Firestore
- Each message (user + assistant) is written as a sub-document under that session
- On "Open in full chat" → the session is marked as `escalated: true` and linked to the full chat session

**Firestore structure:**

```
sidebar_sessions/{sessionId}
  ├── userId: string
  ├── pageContext: { page, project_id, ... }
  ├── createdAt: Timestamp
  ├── updatedAt: Timestamp
  ├── escalated: boolean
  ├── escalatedTo: string | null  (full chat session ID)
  └── messages (subcollection)
      ├── {msgId}: { role, content, timestamp, metadata? }
      └── ...
```

**Backend responsibility:** Firestore security rules ensure users can only read/write their own sessions. The backend may also write to these collections when it processes agent responses (depends on architecture — if the frontend handles SSE streaming and writes the final response, the backend doesn't need Firestore write access for messages).

### 3.9 — Hand-off Indicator

When the sidebar agent invokes a sub-agent (e.g., VT agent for trading questions), the backend should include metadata in the SSE stream indicating a hand-off. The frontend renders this as a small inline indicator:

```
┌─────────────────────────────────┐
│ 🔀 Consulting Trading Agent... │
└─────────────────────────────────┘
```

This is purely a UI element driven by a `type: 'handoff'` event in the SSE stream. The frontend just needs to handle this event type and render the indicator component.

---

## 4. In-Depth: Page Context Persistence Strategies in Angular

This section analyses every viable approach for maintaining and persisting the "current page context" so the sidebar always knows what page the user is on and what data is relevant.

### 4.1 — What "Page Context" Means

The page context is a lightweight JSON object like:

```json
{
  "page": "trading-dashboard",
  "project_id": "XYZ",
  "project_name": "Berlin Q3",
  "active_strategies": ["S1", "S2"],
  "status": "deployed"
}
```

It must be:
- Available to the sidebar component at all times
- Updated when the user navigates to a new page
- Cleared or reset when the user leaves a page
- Token-efficient (shallow data, no large payloads)
- Optionally recoverable after a page refresh

Below are six strategies, with trade-offs for each.

---

### 4.2 — Strategy 1: Singleton Service with Angular Signals (Recommended)

**How it works:**

A root-provided `PageContextService` holds the context in a `signal<PageContext | null>`. Each page component calls `setContext()` in `ngOnInit` and `clearContext()` in `ngOnDestroy`. The sidebar reads the signal reactively.

**Pros:**
- Simplest to implement and reason about
- No external dependencies
- Signal-based reactivity means the sidebar auto-updates with zero boilerplate
- Each component owns its context — no centralized config to maintain
- Works perfectly with Angular's change detection (signals are glitch-free)

**Cons:**
- Context is lost on full page refresh (not persisted)
- Relies on component lifecycle — if a component forgets to call `setContext`, the sidebar has stale/no context
- Not suitable if context must survive browser refresh without re-fetching

**When to use:** Default choice. Works for 90% of cases where the user is navigating within the SPA and you don't need refresh persistence.

**Recovery on refresh:** When the page component re-initialises after refresh, `ngOnInit` fires again and re-sets the context. So in practice, context *is* restored — just not from persistence, but from the component re-loading its data.

---

### 4.3 — Strategy 2: Route Data + Resolvers

**How it works:**

Context is declared in the route configuration. Static parts go in `data`, dynamic parts come from a `resolve` function that runs before the component loads.

```typescript
{
  path: 'trading/:projectId',
  data: { sidebarContext: { page: 'trading-dashboard' } },
  resolve: { dynamicContext: tradingContextResolver }
}
```

`PageContextService` subscribes to router events and merges `data.sidebarContext` + `resolve.dynamicContext` on every `NavigationEnd`.

**Pros:**
- Context is defined alongside routes — single source of truth, easy to audit
- Resolver guarantees context is ready before the component renders
- No per-component boilerplate (components don't need to call `setContext`)
- Can be combined with route guards for validation

**Cons:**
- Resolver runs on every navigation, adding latency if it makes API calls
- Dynamic context that depends on component-internal state (e.g. user selections after load) can't be set via resolver — you'd need a hybrid approach
- More verbose route config, especially for nested routes
- Resolver errors block navigation — needs error handling strategy

**When to use:** Best when page context is fully deterministic from route params and doesn't change after the component loads. Good for apps with strict route-data conventions.

---

### 4.4 — Strategy 3: Router State with `NavigationExtras`

**How it works:**

When navigating programmatically, pass context via `router.navigate`'s `state` property:

```typescript
this.router.navigate(['/trading', projectId], {
  state: { sidebarContext: { page: 'trading-dashboard', project_id: projectId, ... } }
});
```

Read it in the target component via `this.router.getCurrentNavigation()?.extras.state` or `history.state`.

**Pros:**
- No service needed — context travels with the navigation event
- Available immediately in the target component
- Survives browser back/forward navigation (stored in `history.state`)

**Cons:**
- Only works for programmatic navigation — not available on direct URL access or page refresh (unless you handle `history.state` carefully)
- `history.state` is opaque and not typed — easy to lose track of shape
- Doesn't work for context that changes after initial navigation
- Cannot be set by components that are navigated to via `routerLink` in templates without extra work

**When to use:** Niche. Useful for passing ephemeral data between specific navigations (e.g. "Open in full chat" escalation). Not suitable as the primary context mechanism.

---

### 4.5 — Strategy 4: sessionStorage Persistence

**How it works:**

`PageContextService` writes the context to `sessionStorage` on every `setContext()` call. On service init (e.g. after a page refresh), it reads from `sessionStorage` to restore the last-known context.

```typescript
setContext(ctx: PageContext): void {
  this._context.set(ctx);
  sessionStorage.setItem('sidebar_page_context', JSON.stringify(ctx));
}

constructor() {
  const stored = sessionStorage.getItem('sidebar_page_context');
  if (stored) this._context.set(JSON.parse(stored));
}
```

**Pros:**
- Context survives full page refresh within the same tab
- Automatically cleared when the tab is closed (unlike localStorage)
- Simple to implement — no backend involvement

**Cons:**
- Can become stale: if the user refreshes on a different page, the stored context is wrong until the new component sets it (race condition window)
- Not shared across tabs
- Storage limit (~5MB, but context is small so this is fine)
- Need to handle the "stale read" problem: on refresh, the service reads old context, then the component overwrites it. If the sidebar renders between those two moments, it briefly shows wrong context.

**Mitigation for stale reads:** Use a flag like `contextConfirmed` that starts as `false` on refresh and flips to `true` when the component calls `setContext`. The sidebar shows a loading state until confirmed.

**When to use:** Good addition to Strategy 1 if you need the sidebar to show *something* immediately on refresh before the component fully loads. Use as a cache, not a source of truth.

---

### 4.6 — Strategy 5: URL Query Parameters

**How it works:**

Encode key context identifiers in the URL:

```
/trading/XYZ?ctx_page=trading-dashboard&ctx_status=deployed
```

`PageContextService` reads from `ActivatedRoute.queryParams` and reconstructs the context.

**Pros:**
- Context survives refresh, bookmarking, and link sharing
- Fully deterministic from URL — no hidden state
- Easy to debug (visible in browser address bar)

**Cons:**
- Pollutes the URL with sidebar-specific params
- Limited space for complex context (URL length limits)
- Leaks internal IDs into shareable URLs (security consideration)
- Requires careful encoding/decoding
- Doesn't support context that changes post-navigation

**When to use:** Rarely. Only if you need deep-linkable sidebar context (e.g. "share this exact view with sidebar context"). In practice, the route params (`/trading/:projectId`) already contain the key identifiers, and the component can derive the rest.

---

### 4.7 — Strategy 6: NgRx / Global Store

**How it works:**

Define a `pageContext` slice in a global state store. Dispatch actions to set/clear context. Sidebar selects from the store.

```typescript
// context.actions.ts
export const setPageContext = createAction('[Context] Set', props<{ context: PageContext }>());
export const clearPageContext = createAction('[Context] Clear');

// context.reducer.ts
export const contextReducer = createReducer(
  initialState,
  on(setPageContext, (state, { context }) => ({ ...state, current: context })),
  on(clearPageContext, (state) => ({ ...state, current: null }))
);
```

**Pros:**
- If the app already uses NgRx, this is consistent with existing patterns
- DevTools integration — time-travel debugging of context changes
- Can combine with NgRx Router Store for automatic context derivation from route state
- Middleware/effects can trigger side effects on context change (e.g. analytics, logging)

**Cons:**
- Massive overkill if the app doesn't already use NgRx
- Adds significant boilerplate: actions, reducers, selectors, effects
- The context slice is trivial — a single object — and doesn't benefit from Redux patterns
- No persistence out of the box (still need sessionStorage/Firestore for refresh)

**When to use:** Only if NgRx is already in the codebase and you want consistency. Do not introduce NgRx solely for this feature.

---

### 4.8 — Comparison Matrix

| Criteria | Signals Service | Route Resolvers | Router State | sessionStorage | URL Params | NgRx |
|---|---|---|---|---|---|---|
| Implementation effort | Low | Medium | Low | Low | Medium | High |
| Survives refresh | No* | Yes (re-resolves) | Partial | Yes | Yes | No* |
| Dynamic context (post-nav) | Yes | No | No | Yes | No | Yes |
| Component boilerplate | Moderate | None | None | Moderate | None | High |
| Debugging | Good (signals) | Good | Poor | OK | Great | Great (DevTools) |
| Performance | Excellent | OK (resolver delay) | Excellent | Excellent | Excellent | Good |
| Scalability | Good | Good | Poor | Good | Poor | Excellent |

*Can be combined with sessionStorage for refresh persistence.

### 4.9 — Recommended Approach

**Use Strategy 1 (Signals Service) as the primary mechanism, layered with Strategy 4 (sessionStorage) as a refresh cache.**

This gives you:

1. Each component sets its own context imperatively — simple, explicit, no magic
2. The sidebar reactively reads the signal — always current, zero lag
3. On page refresh, sessionStorage provides a temporary context until the component re-initializes and confirms the real context
4. No external library dependencies
5. Easy to test — mock the service in unit tests

The `PageContextService` with this hybrid approach:

```typescript
@Injectable({ providedIn: 'root' })
export class PageContextService {
  private readonly STORAGE_KEY = 'sidebar_page_context';
  private readonly _context = signal<PageContext | null>(this.loadFromStorage());
  private readonly _confirmed = signal<boolean>(false);

  readonly context = this._context.asReadonly();
  readonly isConfirmed = this._confirmed.asReadonly();

  setContext(ctx: PageContext): void {
    this._context.set(ctx);
    this._confirmed.set(true);
    sessionStorage.setItem(this.STORAGE_KEY, JSON.stringify(ctx));
  }

  clearContext(): void {
    this._context.set(null);
    this._confirmed.set(false);
    sessionStorage.removeItem(this.STORAGE_KEY);
  }

  private loadFromStorage(): PageContext | null {
    try {
      const stored = sessionStorage.getItem(this.STORAGE_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  }
}
```

---

## 5. Phased Delivery

### Phase 1 — Skeleton (3-4 days)
- Sidebar shell component (collapsible, animated, fixed 360px overlay)
- SidebarStateService with localStorage persistence
- PageContextService with signals + sessionStorage
- Add context registration to one page (Trading Dashboard) as proof of concept

### Phase 2 — Agent Wiring (3-4 days)
- SidebarChatService with SSE streaming
- ChatMessageList, UserMessage, AssistantMessage components
- ChatInput component
- Wire to backend sidebar agent endpoint (backend delivers the endpoint)
- Quick action chips for Trading Dashboard

### Phase 3 — All Pages + Charts (3-4 days)
- Add context payloads to Market Analysis, KB Editor, Strategy Results pages
- Quick action chips for all page types
- ECharts rendering inside sidebar (responsive 360px config)
- Hand-off indicator component

### Phase 4 — Persistence & Escalation (2-3 days)
- Firestore session creation and message writes (via @angular/fire)
- Session loading on sidebar open (show recent conversation for current page)
- "Open in full chat" escalation with session hand-off
- Session cleanup / TTL strategy

### Phase 5 — Polish & QA (2-3 days)
- Mobile responsive layout (full-width overlay or bottom sheet)
- Keyboard shortcuts (e.g. Cmd+K to toggle sidebar)
- Error states (agent offline, streaming failure, Firestore write failure)
- Loading skeletons for messages
- E2E tests for critical flows
- Accessibility (focus trapping, ARIA labels, screen reader support)

---

*Total estimated effort: 14-18 working days for one developer handling the full frontend scope.*
