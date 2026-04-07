# Phase 1 — Sidebar Assistant: Foundation

## What Was Built

This phase delivers the **core foundation** of the sidebar assistant: a context-aware service layer, a functional sidebar UI, and three demo pages that inject page-level context into the sidebar automatically.

### Demo Flow

1. Run `npm start` and open the app
2. Navigate between the three pages using the top nav bar
3. Click the floating chat button (bottom-right) to open the sidebar
4. Notice: the sidebar header updates with the current page name, and the quick-action chips change per page
5. Click a chip or type a message — the mock agent responds with page-contextual answers
6. Press `Escape` or click the overlay to close the sidebar
7. Sidebar open/closed state persists across page refreshes (localStorage)

---

## Architecture Decisions

### Signal-based State Management (no NgRx/external store)

All services use Angular 19 **signals** for reactive state. This keeps the dependency footprint minimal and leverages Angular's built-in fine-grained change detection. Services are `providedIn: 'root'` singletons — no need for a module hierarchy.

### Overlay Layout (not Push)

The sidebar renders as a **fixed overlay** (380px wide, full viewport on mobile). This avoids forcing main content to reflow when the sidebar opens/closes. The overlay approach was chosen because:
- No existing pages need to handle width changes
- Simpler responsive behavior
- Faster to build for the initial phase

### Mock Agent (no backend dependency)

`SidebarChatService` includes a built-in mock agent that returns contextual responses per page type. This allows end-to-end demonstration without a backend. The mock will be replaced by an SSE streaming endpoint in Phase 2.

### Lazy-Loaded Pages

All three stub pages use `loadComponent` in routes for code splitting. Each page chunk is ~1-3KB.

### sessionStorage for Context, localStorage for Sidebar State

- **Page context** uses `sessionStorage` — it's tab-scoped and clears when the tab closes, which matches the lifecycle of page context data
- **Sidebar collapsed state** uses `localStorage` — it's a user preference that should persist across sessions

---

## Files Created

### Models (`src/app/core/models/`)

| File | Purpose |
|---|---|
| `page-context.model.ts` | `PageContext` interface (page name + arbitrary data), `QuickAction` interface |
| `chat-message.model.ts` | `ChatMessage` with role, content, timestamp, type, metadata |
| `sidebar-session.model.ts` | `SidebarSession` Firestore schema (for Phase 4) |
| `index.ts` | Barrel export |

### Services (`src/app/core/services/`)

| File | Purpose |
|---|---|
| `page-context.service.ts` | **Core context manager.** Holds current page context as a signal. Supports `setContext()`, `patchContext()`, `clearContext()`, and `toPromptPayload()`. Persists to sessionStorage for refresh resilience. |
| `sidebar-state.service.ts` | Manages sidebar open/closed state. Persists collapsed preference in localStorage. |
| `quick-action.service.ts` | Returns page-specific quick-action chips from a static config map. Easily extensible to a backend config endpoint. |
| `sidebar-chat.service.ts` | Manages the chat message list (signal-based). Sends messages, handles mock streaming responses, supports `resetForNewPage()` and `restoreMessages()`. |

### Sidebar Components (`src/app/sidebar/`)

| File | Purpose |
|---|---|
| `sidebar-shell.component.ts` | Root container — orchestrates overlay, toggle, header, chips, messages, and input. Handles Escape key. |
| `sidebar-toggle-button.component.ts` | Floating action button (bottom-right) to open/close the sidebar |
| `sidebar-header.component.ts` | Shows "Assistant" title + current page name from context. Close button. |
| `quick-action-chips.component.ts` | Renders page-specific prompt shortcuts. Emits selected prompt on click. |
| `chat-message-list.component.ts` | Scrollable message list with auto-scroll. Shows typing indicator during streaming. Empty state when no messages. |
| `chat-input.component.ts` | Textarea + send button. Enter to send, Shift+Enter for newline. |
| `handoff-indicator.component.ts` | Inline "consulting agent..." indicator (wired up, ready for Phase 2) |

### Stub Pages (`src/app/pages/`)

| Page | Route | Context Injected |
|---|---|---|
| `trading-dashboard/` | `/trading/:projectId` | `project_id`, `project_name`, `active_strategies`, `status` |
| `market-analysis/` | `/market-analysis` | `active_markets`, `date_range`, `country` |
| `knowledge-base/` | `/kb/:documentId` | `document_id`, `document_title`, `status` |

Each page calls `pageContext.setContext()` in `ngOnInit` and `clearContext()` in `ngOnDestroy`. Chat messages reset on page navigation.

## Files Modified

| File | Change |
|---|---|
| `app.routes.ts` | Added 3 lazy-loaded routes + default redirect to `/trading/alpha-7` |
| `app.config.ts` | Added `provideHttpClient()` for future API calls |
| `app.component.ts` | Imported `RouterLink`, `RouterLinkActive`, and `SidebarShellComponent` |
| `app.component.html` | Replaced default Angular scaffold with nav bar + router-outlet + sidebar shell |
| `app.component.scss` | App layout styles (nav bar, flex layout) |
| `styles.scss` | Global reset, typography, box-sizing |

---

## How the Context Manager Works

```
Page Component (ngOnInit)
    │
    ▼
PageContextService.setContext({ page: 'trading-dashboard', project_id: 'alpha-7', ... })
    │
    ├── Updates signal → sidebar header & chips react immediately
    ├── Writes to sessionStorage → survives page refresh
    └── toPromptPayload() → JSON string ready for backend agent API
```

The `patchContext()` method allows sub-page updates (e.g., user selects a different strategy) without replacing the entire context object.

---

## What's Next (Phase 2)

- **Real SSE streaming**: Replace mock agent with `fetch` + `ReadableStream` against the backend endpoint
- **Chat escalation**: "Open in full chat" button that hands off the session
- **Firestore persistence**: Session and message storage
- **ECharts widget**: Render charts inline in assistant responses
