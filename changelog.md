# Sidebar Assistant — Complete Implementation Changelog

## Overview

Production-grade, context-aware AI sidebar assistant built on Angular 19 (standalone components, signals, new control flow). The sidebar is persistent across all pages, knows which page the user is on, supports SSE-streamed agent communication, page-specific quick actions, inline ECharts rendering, Firestore session persistence, and escalation to a full chat view.

---

## Architecture

```
AppComponent
├── <router-outlet> (Trading Dashboard | Market Analysis | Knowledge Base | Full Chat)
└── SidebarShellComponent (fixed overlay, position: right)
    ├── SidebarToggleButtonComponent (floating FAB)
    ├── SidebarHeaderComponent (page label, clear, close)
    ├── QuickActionChipsComponent (page-specific prompts)
    ├── ChatMessageListComponent (scrollable, animated)
    │   ├── EchartsWidgetComponent (inline charts)
    │   └── HandoffIndicatorComponent (sub-agent status)
    ├── ChatInputComponent (textarea + send/cancel)
    └── OpenInFullChatButtonComponent (escalation)
```

### Key Design Decisions

| Decision | Rationale |
|---|---|
| **Signal-based state** (no NgRx) | Angular 19 signals provide fine-grained reactivity with zero dependencies |
| **Overlay layout** (not push) | No main content reflow, simpler responsive, full-width on mobile |
| **sessionStorage for context** | Tab-scoped, clears on close — matches page context lifecycle |
| **localStorage for sidebar state** | User preference that persists across sessions |
| **Conditional Firebase** | Firestore providers only load if `environment.firebase.projectId` is set |
| **Route-driven chat reset** | Sidebar shell listens to `NavigationEnd` — pages don't manage chat lifecycle |
| **SSE via `fetch` + `ReadableStream`** | Native streaming, no library dependency, supports abort/cancel |

---

## File Inventory

### Models (`src/app/core/models/`)

| File | Contents |
|---|---|
| `page-context.model.ts` | `PageContext` (page name + arbitrary data), `QuickAction` (label, prompt, icon) |
| `chat-message.model.ts` | `ChatMessage` (id, role, content, timestamp, type, metadata), `MessageRole`, `MessageType` |
| `sidebar-session.model.ts` | `SidebarSession` (Firestore document shape) |
| `index.ts` | Barrel export |

### Services (`src/app/core/services/`)

| Service | Responsibility |
|---|---|
| **`PageContextService`** | Core context manager. Signal-based. `setContext()`, `patchContext()`, `clearContext()`, `toPromptPayload()`. Persists to sessionStorage. |
| **`SidebarStateService`** | Open/closed state signal. Persists to localStorage. |
| **`QuickActionService`** | Static config map of page → quick-action chips. Extensible to a backend endpoint. |
| **`SidebarChatService`** | SSE streaming chat. `sendMessage()` → POST to backend → stream tokens. Supports `cancelStream()`, `retryLastMessage()`, `resetForNewPage()`. Tracks streaming content, active agent, and errors via signals. |
| **`ChatEscalationService`** | Packages session ID + page context, navigates to `/chat?escalatedFrom={sessionId}`. |
| **`SidebarSessionService`** | Firestore CRUD for `sidebar_sessions` collection. Creates sessions, writes messages, marks escalated, restores session history. Gracefully no-ops if Firebase is not configured. |
| `index.ts` | Barrel export |

### Sidebar Components (`src/app/sidebar/`)

| Component | Purpose |
|---|---|
| **`SidebarShellComponent`** | Root container. Animated slide-in/out. Route-change listener resets chat. Keyboard shortcuts: `Escape` close, `Ctrl+.` toggle, `Ctrl+Shift+.` focus input. ARIA roles. |
| **`SidebarToggleButtonComponent`** | FAB with SVG icons. `aria-expanded`, `focus-visible` ring. |
| **`SidebarHeaderComponent`** | Page label from context signal. Clear conversation + close buttons with SVG icons. |
| **`QuickActionChipsComponent`** | Rendered only when no messages exist (clean empty state). Derives chips from page context via `computed()`. |
| **`ChatMessageListComponent`** | Scrollable message log with `@messageSlide` animation. Renders streaming content in real-time. Shows typing dots, handoff indicator, error state with retry button, and empty state. Integrates `EchartsWidgetComponent` for chart messages. |
| **`ChatInputComponent`** | Auto-resizing textarea. Cancel/stop button during streaming. Keyboard hint bar. Disables input during streaming. |
| **`OpenInFullChatButtonComponent`** | Appears after first message. Triggers `ChatEscalationService`. |
| **`HandoffIndicatorComponent`** | Shows active sub-agent name (e.g., "Consulting Trading Agent..."). |
| **`EchartsWidgetComponent`** | Thin wrapper around `ngx-echarts`. Tree-shakes ECharts to Bar/Line/Pie + Grid/Tooltip/Legend. 200px height, responsive width. |
| `sidebar.animations.ts` | `sidebarSlide` (enter/leave), `overlayFade`, `messageSlide` animation triggers. |

### Pages (`src/app/pages/`)

| Page | Route | Context Shape |
|---|---|---|
| **Trading Dashboard** | `/trading/:projectId` | `{ page, project_id, project_name, active_strategies, status }` |
| **Market Analysis** | `/market-analysis` | `{ page, active_markets, date_range, country }` |
| **Knowledge Base** | `/kb/:documentId` | `{ page, document_id, document_title, status }` |
| **Full Chat** | `/chat?escalatedFrom=` | Receives escalated session ID from sidebar |

Pages are decoupled from sidebar — they only call `pageContext.setContext()` / `clearContext()`. Chat lifecycle is managed by the sidebar shell's route listener.

### Configuration

| File | Purpose |
|---|---|
| `src/environments/environment.ts` | Dev config: API base URL, Firebase credentials (empty = disabled) |
| `src/environments/environment.prod.ts` | Prod config: relative API path, Firebase credentials |
| `app.config.ts` | Providers: router, HTTP, animations (async), Firebase (conditional) |
| `angular.json` | File replacement for prod environment, updated budgets for Firebase SDK |

---

## Data Flow

### Page Context Flow
```
Route change → Page mounts → setContext(payload) → signal updates
                                                       ↓
                                    Sidebar header label updates
                                    Quick action chips recalculate
                                    Chat service reads context for API payload
                                    sessionStorage backup written
```

### Chat Message Flow
```
User types message → ChatInputComponent emits → SidebarShell calls sendMessage()
    ↓
SidebarChatService:
    1. Creates user ChatMessage, appends to signal
    2. POST to /api/sidebar/message with { message, session_id, page_context }
    3. Reads SSE stream via fetch + ReadableStream
    4. Parses "data: " lines → StreamEvent { type, data, agent, metadata }
    5. Updates streamingContent signal in real-time (partial tokens)
    6. On handoff event → sets activeAgent signal → HandoffIndicator shows
    7. On done → finalizes assistant ChatMessage, appends to signal
    8. On error → sets error signal → retry button appears
```

### Escalation Flow
```
User clicks "Open in full chat" → ChatEscalationService:
    1. Reads current session ID
    2. Closes sidebar
    3. Navigates to /chat?escalatedFrom={sessionId}&sourcePage={page}
    4. Full chat component reads query param, restores session from Firestore
```

---

## Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl + .` | Toggle sidebar open/close |
| `Ctrl + Shift + .` | Open sidebar and focus input |
| `Escape` | Close sidebar |
| `Enter` | Send message |
| `Shift + Enter` | New line in input |

---

## Accessibility

- Sidebar panel: `role="complementary"`, `aria-label="AI Assistant sidebar"` 
- Message list: `role="log"`, `aria-live="polite"`
- Toggle button: `aria-expanded` state, `aria-label` changes with state
- All buttons: `focus-visible` outline rings
- Quick action chips: `role="group"` with `aria-label`
- All interactive elements have `aria-label` attributes

---

## Responsive Behavior

| Breakpoint | Behavior |
|---|---|
| > 768px | Sidebar: 380px fixed overlay from right |
| <= 768px | Sidebar: 100vw full-width overlay |
| Overlay | Semi-transparent backdrop, click-to-close |

---

## Dependencies Added

| Package | Version | Purpose |
|---|---|---|
| `@angular/fire` | 19.x | Firebase/Firestore integration |
| `firebase` | latest | Firebase SDK |
| `@angular/animations` | 19.x | Sidebar slide/fade animations |
| `@angular/cdk` | 19.x | Utility library (focus trapping, a11y) |
| `echarts` | latest | Charting library (tree-shaken) |
| `ngx-echarts` | 19.x | Angular ECharts directive |

---

## Mock Streaming Mode

The `SidebarChatService` includes a built-in mock streaming engine for showcasing all features without a backend. Controlled by a single flag at the top of `src/app/core/services/sidebar-chat.service.ts`:

```ts
// Toggle mock mode — comment/uncomment ONE line:
const USE_MOCK = true;   // ← Mock mode (showcase)
// const USE_MOCK = false; // ← Real API mode (production)
```

### Mock Scenarios (cycles automatically per message)

| # | Scenario | What It Demonstrates |
|---|---|---|
| 1 | **Text streaming** | Token-by-token text delivery with realistic timing, page-contextual responses |
| 2 | **Agent handoff** | Handoff indicator appears ("Consulting Trading Analysis Agent...") for 2 seconds, then streams the specialist response |
| 3 | **Chart response** | Streams intro text, then renders an ECharts graph inline (different chart per page — line, bar, horizontal bar) |
| 4 | **Error + retry** | Simulates a timeout error with retryable state — shows the error banner and retry button |

Each page (Trading, Market Analysis, Knowledge Base) has unique responses tailored to its context. The cycle resets when navigating to a different page.

### To switch to production API:
1. Comment out `const USE_MOCK = true;`
2. Uncomment `const USE_MOCK = false;`
3. Configure the API endpoint in `src/environments/environment.ts`

No other code changes required — the mock uses the same signals, abort controller, and finalization logic as the real SSE streaming path.

---

## Configuration Required Before Deployment

### 1. Backend API Endpoint
Set the API URL in `src/environments/environment.prod.ts`:
```ts
sidebarApi: {
  baseUrl: 'https://your-api.example.com/api',
  messageEndpoint: '/sidebar/message',
  timeout: 30000,
}
```

The endpoint must accept:
```json
POST /api/sidebar/message
Content-Type: application/json

{
  "message": "user input",
  "session_id": "uuid",
  "page_context": { "page": "trading-dashboard", ... }
}
```

And respond with SSE stream:
```
data: {"type": "text", "data": "token"}
data: {"type": "handoff", "agent": "Trading Agent"}
data: {"type": "chart", "data": "{echarts options JSON}"}
data: {"type": "done", "data": ""}
data: [DONE]
```

### 2. Firebase (Optional)
If Firestore persistence is needed, fill in `environment.firebase`:
```ts
firebase: {
  apiKey: 'AIza...',
  authDomain: 'project.firebaseapp.com',
  projectId: 'your-project-id',
  storageBucket: 'project.appspot.com',
  messagingSenderId: '...',
  appId: '...',
}
```

If `projectId` is empty, Firebase providers are not loaded and `SidebarSessionService` gracefully no-ops.

---

## Build

```bash
npm run build          # Production build → dist/dummy-test/
npm start              # Dev server → http://localhost:4200
```

Production bundle: ~1.12MB raw / ~315KB transfer (includes Firebase SDK). Transfer size is within standard thresholds for a production SPA with Firebase.
