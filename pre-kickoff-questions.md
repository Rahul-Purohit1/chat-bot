# Sidebar Assistant — Pre-Kickoff Questions, Enhancements & Alternatives

---

## 1. Questions to Ask Your Manager

### A. Layout & UX Decisions

**Q1. Overlay or Push layout?**
The doc says "overlay or push — to be decided with design." Which one are we going with? This is a day-one decision because it changes the entire CSS architecture. Overlay is faster to build but hides content underneath. Push reflows the entire app layout and every page needs to be tested for 360px less space.

**Q2. What happens on mobile / tablet?**
The doc doesn't mention responsive behaviour at all. Should the sidebar become a full-screen overlay on mobile? A bottom sheet? Or do we disable it entirely below a certain breakpoint? This affects component architecture — a bottom sheet is a fundamentally different component from a side panel.

**Q3. Should the sidebar remain open across route changes or auto-collapse?**
The doc says "collapsed state persists in localStorage" — but if I'm on Trading Dashboard with the sidebar open and I navigate to Market Analysis, does the sidebar stay open with a fresh context? Or does it collapse and wait for the user to re-open? This changes the UX flow significantly.

**Q4. Is there a design file (Figma/Sketch) or are we building from scratch?**
The doc gives constraints (360px, collapsible, chips) but no visual spec. Are we expected to design the UI ourselves, or is a design handoff coming? If we're designing, do we have a component library or design system to follow?

**Q5. Should quick action chips be hardcoded per page type, or configurable from the backend?**
Right now the doc lists specific chips per page. If a product manager wants to add or reorder chips later, should that require a frontend deploy, or should chips come from a config endpoint / Firestore collection?

---

### B. Chat Escalation — "Open in Full Chat"

**Q6. When the user clicks "Open in full chat," how does the data transfer work?**

There are three approaches and I need to know which one backend prefers:

| Approach | How it works | Trade-off |
|---|---|---|
| **ID-only transfer** | Frontend passes only the `sessionId` as a query param to `/chat?escalatedFrom=xyz`. The full chat page fetches the conversation from Firestore using that ID. | Clean, no data duplication. But adds a loading state while fetching. |
| **Browser state transfer** | Frontend passes the full conversation array via Angular Router's `state` or a shared in-memory service. No Firestore read needed. | Instant load, but state is lost on page refresh. If the user refreshes the full chat page, the escalated conversation disappears. |
| **Backend-driven transfer** | Frontend calls a backend endpoint like `POST /api/sidebar/escalate` with the session ID. Backend creates a new full-chat session, copies messages, and returns the new session ID. Frontend navigates to `/chat/{newSessionId}`. | Most robust — backend owns the migration. But requires a new endpoint. |

**My recommendation to discuss:** Use the ID-only approach with a Firestore read. It's the simplest, the data is already persisted, and the full chat page just needs a resolver or `ngOnInit` fetch. But the manager and backend engineer should confirm whether the full chat agent needs the sidebar session's system prompt history (which Firestore may not store — the backend might need to reconstruct it).

**Follow-up sub-questions:**
- Does the full chat agent continue the same OpenAI Agents SDK session, or does it start a new session with the history injected?
- Should the sidebar conversation remain readable after escalation, or does it get archived/locked?
- Can the user escalate multiple times from the same sidebar session?

---

### C. Context Payload — Shallow vs Full

**Q7. How do we define the boundary between "shallow context" and "full data dump"?**

The doc says "shallow context only — no full data dumps." But the line isn't obvious. For example, on the Trading Dashboard:

| Data point | Shallow? | Full dump? |
|---|---|---|
| `project_id: "XYZ"` | ✅ Yes — identifier | |
| `project_name: "Berlin Q3"` | ✅ Yes — label | |
| `active_strategies: ["S1", "S2"]` | ✅ Yes — list of IDs | |
| `strategy_details: [{ id, name, pnl, trades, ... }]` | | ❌ This is a dump |
| `revenue_timeseries: [{ date, value }, ...]` | | ❌ Definitely a dump |
| `status: "deployed"` | ✅ Yes — single enum | |
| `last_30_days_revenue: 142000` | ⚠️ Grey area | |

**The question for the manager:** Do we have a written rule like "only IDs, names, and status enums" or is it judgment-based per page? Should we document a context schema per page and get it reviewed before implementation?

**My take on "should we send complete data instead":** No, and here's why:

1. **Token cost.** The context goes into the agent's system prompt on every single message. A full strategy object with 50 fields × 10 strategies = thousands of tokens burned per message, most of which the agent won't use.

2. **The agent can fetch what it needs.** If the user asks "what's the revenue for strategy S1?", the agent receives `project_id: XYZ, active_strategies: [S1, S2]` in the context, then calls the VT sub-agent's tool with those IDs to fetch the actual data. The shallow context tells the agent *what to look up*, not *the answer itself*.

3. **Staleness.** If we dump full data into the context at session start, and the underlying data changes (e.g. a new trade executes), the agent's context is stale. With shallow context + tool calls, the agent always fetches fresh data.

4. **Security.** Fewer fields in the context = smaller surface area for accidental data exposure in logs or error reports.

**Rule of thumb to propose:** Context payload should contain only what you'd put in a URL or a page breadcrumb — identifiers, names, statuses, date ranges. Anything that requires a database query to produce should NOT be in the context; the agent should fetch it via tools.

---

### D. Firestore & Session Management

**Q8. What's the session lifecycle?**
When does a sidebar session start and end? Options:
- One session per page visit (navigate to Trading → new session, navigate away → session ends)
- One session per page type per day (revisiting Trading the same day resumes the session)
- Persistent until manually cleared

This affects Firestore document count and costs.

**Q9. Should we show conversation history when the user returns to a page?**
If I was on Trading Dashboard, had a conversation, navigated to Market Analysis, and came back to Trading — should the sidebar show my previous Trading conversation? If yes, how far back? Last session only, or all sessions for that page?

**Q10. What Firestore collection structure does the backend prefer?**
The doc says "same store as main chat" but also "separate collection/subcollection for sidebar sessions." These contradict. Which is it:
- Same `chats` collection with a `type: 'sidebar'` flag?
- Separate `sidebar_sessions` top-level collection?
- Subcollection under the user document?

This is a backend-driven decision but the frontend needs to know to write the correct Firestore paths.

**Q11. Who writes the assistant messages to Firestore — frontend or backend?**
If the frontend handles SSE streaming and accumulates the response, the frontend could write the final assistant message to Firestore. But if the backend writes it, we avoid duplication and the backend is the single source of truth. Need alignment.

---

### E. Agent & Backend Boundaries

**Q12. What is the sidebar agent endpoint contract?**
I need the API spec before I start building `SidebarChatService`. At minimum:
- Endpoint URL and method
- Request body shape (does it expect `page_context` as a flat object or nested?)
- Response format (SSE event names and data shapes)
- How are chart/graph responses structured? (JSON with ECharts options? A special event type?)
- How are sub-agent hand-offs communicated in the stream?

**Q13. Does the sidebar agent share the same OpenAI session as the main chat, or is it fully independent?**
This matters for context window management and billing.

**Q14. Is there a rate limit or concurrent session limit for sidebar agents?**
Since the sidebar is on every page, users might rapid-fire messages as they navigate. Should we debounce, queue, or let the backend handle throttling?

---

### F. Scope & Priority

**Q15. What's the MVP scope for the first demo?**
The "Definition of Done" says:
- Sidebar renders on all pages ✅
- Includes page context on route change ✅
- Answers page-specific questions using correct sub-agent ✅
- Quick action chips on at least 3 pages ✅

**But it doesn't mention:** Firestore persistence, escalation to full chat, or ECharts in sidebar. Are those part of the MVP or fast-follows?

**Q16. Which page is the primary demo target?**
If I need to show "ask about current strategy revenue" working end-to-end, I should start with the Trading Dashboard and make sure the VT sub-agent integration is solid there first.

**Q17. Is there a deadline or sprint boundary for this milestone?**
The task list has 9 items across 3 people. What's the expected delivery timeline?

---

## 2. Optional Enhancements

### Enhancement 1: Contextual Awareness Beyond Route Change

**Problem:** The current design only updates context on route change. But within a single page, users interact with data — selecting a strategy, changing a date range, clicking a chart point. The sidebar doesn't know about any of this.

**Enhancement:** Allow pages to push *partial context updates* without a full reset.

```typescript
// In the Trading Dashboard component
onStrategySelected(strategyId: string) {
  this.pageContext.patchContext({
    selected_strategy: strategyId,
    selected_strategy_name: this.getStrategyName(strategyId)
  });
}

// PageContextService
patchContext(partial: Partial<PageContext>): void {
  this._context.update(ctx => ctx ? { ...ctx, ...partial } : null);
  this.persistToStorage();
}
```

The sidebar conversation continues, but the agent now knows the user is focused on a specific strategy. This makes questions like "how is this performing?" work without the user specifying which strategy.

---

### Enhancement 2: Proactive Sidebar Suggestions

**Problem:** The sidebar is reactive — it only responds when the user types something.

**Enhancement:** On route change or significant context change, the sidebar proactively shows 1-2 contextual suggestions based on the page state. Not just static chips, but dynamic insights.

Example: User navigates to Trading Dashboard where `status: 'underperforming'`. Sidebar shows:

```
💡 This project's revenue is 12% below target. Want me to analyse which 
   strategies are underperforming?
```

This requires the backend to run a lightweight "suggest" call on context change — the frontend just renders the result.

---

### Enhancement 3: Conversation Memory Across Pages

**Problem:** The doc says "on route change, sidebar resets its short-term context window but preserves conversation history." But the current design clears the message array on navigation.

**Enhancement:** Keep a conversation thread per page and restore it when the user returns.

```typescript
// SidebarSessionService
private sessionsByPage = new Map<string, { sessionId: string; messages: ChatMessage[] }>();

onRouteChange(newPage: string): void {
  // Save current
  if (this.currentPage) {
    this.sessionsByPage.set(this.currentPage, {
      sessionId: this.currentSessionId,
      messages: this.chatService.messages()
    });
  }
  
  // Restore or create new
  const existing = this.sessionsByPage.get(newPage);
  if (existing) {
    this.chatService.restoreMessages(existing.messages);
    this.currentSessionId = existing.sessionId;
  } else {
    this.chatService.resetForNewPage();
    this.currentSessionId = this.createNewSession(newPage);
  }
  
  this.currentPage = newPage;
}
```

This gives the user the feeling that each page has its own "chat thread" that persists during the session.

---

### Enhancement 4: Slash Commands

**Enhancement:** Support `/` commands in the sidebar input for power users:

- `/escalate` — open in full chat
- `/clear` — clear current conversation
- `/context` — show current page context (debug mode)
- `/switch vt` — manually switch to VT sub-agent
- `/chart revenue` — quick chart command

Cheap to implement, high utility for power users and internal testing.

---

### Enhancement 5: Sidebar Resize

**Enhancement:** Allow the user to drag-resize the sidebar width between 320px and 520px. Store the preferred width in localStorage. Useful for users who want more room for charts or longer responses.

---

### Enhancement 6: Keyboard Shortcuts

- `Ctrl/Cmd + .` — Toggle sidebar open/close
- `Ctrl/Cmd + Shift + .` — Focus sidebar input
- `Escape` — Close sidebar (when focused)

---

### Enhancement 7: Message Actions

Add hover actions to each assistant message:
- **Copy** — copy response text
- **Regenerate** — re-send the last user message
- **Pin** — pin important responses to the top of the sidebar
- **Share** — copy a link to this specific message/session

---

## 3. Alternate Architectural Approaches

### Alt 1: Web Component Sidebar (Framework-Agnostic)

Instead of building the sidebar as an Angular component, build it as a standalone Web Component (using Lit, Stencil, or vanilla).

**How:** The sidebar is a `<sidebar-assistant>` custom element. It communicates with the Angular app via Custom Events and attributes.

```html
<!-- In AppComponent template -->
<sidebar-assistant
  [attr.page-context]="pageContextJson"
  (escalate)="onEscalate($event)">
</sidebar-assistant>
```

**Pros:**
- Can be reused in non-Angular apps (if the company has other frontends)
- Isolated from Angular's change detection — won't accidentally cause performance issues
- Can be developed and deployed independently

**Cons:**
- Loses Angular DI — can't inject services directly
- Communication between Angular and the Web Component is string-based (attributes) or event-based — more friction
- Two build systems to maintain
- Can't easily reuse Angular components (ECharts wrapper, chat components)

**Verdict:** Only worth considering if there's a concrete plan to embed the sidebar in multiple apps. For a single Angular app, this adds complexity without benefit.

---

### Alt 2: Micro-Frontend Sidebar (Module Federation)

Use Webpack Module Federation (or Angular's native federation support) to build the sidebar as an independently deployable micro-frontend.

**Pros:**
- Independent deployment — sidebar team can ship without touching the main app
- Own CI/CD pipeline
- Can use a different Angular version (in theory)

**Cons:**
- Massive infrastructure overhead for a single component
- Shared state between host and remote is painful
- Version mismatches cause runtime errors
- Way too heavy for a sidebar

**Verdict:** Overkill. This approach makes sense for entire app sections (e.g., a separate "Analytics" module), not for a persistent UI element.

---

### Alt 3: iframe-Based Sidebar

Render the sidebar in an iframe pointing to a separate route or even a separate lightweight app.

**Pros:**
- Complete isolation — CSS, JS, and state don't leak
- Can be a separate app with its own tech stack
- Easy to embed anywhere

**Cons:**
- Communication via `postMessage` only — slow, untyped, hard to debug
- No shared auth context without extra work (though Firebase handles this via cookies)
- Can't reuse the host app's components (ECharts, design system)
- iframes have performance overhead and accessibility challenges
- Feels like a hack, not an architecture

**Verdict:** Avoid. The isolation benefits don't outweigh the communication overhead for something that needs tight integration with the host app.

---

### Alt 4: CDK Overlay-Based Sidebar

Instead of a structurally placed component, use Angular CDK's `Overlay` API to create the sidebar as a portal.

```typescript
const overlayRef = this.overlay.create({
  positionStrategy: this.overlay.position()
    .global()
    .right('0')
    .top('0')
    .bottom('0'),
  width: '360px',
  hasBackdrop: false
});

overlayRef.attach(new ComponentPortal(SidebarComponent));
```

**Pros:**
- Sidebar is fully detached from the DOM hierarchy — no layout interference guaranteed
- CDK handles z-index stacking, focus trapping, and keyboard events
- Easy to add backdrop on mobile
- Can position relative to any element, not just the viewport

**Cons:**
- Slightly more complex setup than a plain component
- Overlay lifecycle is managed imperatively, not declaratively in a template
- Harder for junior devs to understand

**Verdict:** A solid alternative if the overlay approach is chosen. Gives you CDK's battle-tested positioning and focus management. Worth considering over a raw `position: fixed` sidebar, especially for accessibility.

---

### Alt 5: Service Worker + Background Sync for Offline Sidebar

**Enhancement-level alternate:** Use a Service Worker to cache sidebar conversations and allow offline message composition. Messages queue up and sync when the connection returns.

**Verdict:** Nice-to-have for mobile users with flaky connections, but way out of scope for v1. Mention it as a future possibility.

---

### Summary: What I'd Recommend

| Decision | Recommendation |
|---|---|
| Primary architecture | Angular component with CDK Overlay (Alt 4) for the sidebar shell |
| Context persistence | Signals service + sessionStorage cache (from the original plan) |
| Chat escalation | ID-only transfer + Firestore read (Question Q6, Approach 1) |
| Context granularity | Shallow identifiers only, agent fetches data via tools |
| First enhancement to build | Enhancement 1 (partial context updates) — high impact, low effort |
| First enhancement to skip | Enhancement 5 (resize) — cosmetic, can add anytime |
