# Context Registry System — What Changed and Why

## The Problem (Before)

Adding a new page to the sidebar assistant meant editing **3+ files**:

1. The page component — to call `setContext({ page: 'some-string', ... })`
2. `quick-action.service.ts` — to add chips for that page in a separate hardcoded map
3. Any consumer that checks page names — all using raw strings like `'trading-dashboard'`

There was no control over what data went to the AI prompt vs what got stored in sessionStorage. A large chart config object and a small `project_id` string were treated the same — both dumped into storage and sent to the AI.

## The Solution (After)

One **registry file** where each page declares everything in one block — its display name, context fields with data tier flags, and quick-action chips.

```
src/app/core/context/
  page-id.enum.ts            — All page IDs (no more raw strings)
  context.types.ts            — TypeScript interfaces
  page-context.registry.ts    — THE registry (one block per page)
  index.ts                    — Barrel export
```

---

## How It Works — Step by Step

### 1. PageId Enum (replaces raw strings)

**File:** `src/app/core/context/page-id.enum.ts`

```ts
export enum PageId {
  TradingDashboard = 'trading-dashboard',
  MarketAnalysis   = 'market-analysis',
  KnowledgeBase    = 'knowledge-base',
}
```

**Before:** `page: 'trading-dashboard'` — a typo like `'trading-dashbord'` compiles fine, breaks silently.

**After:** `page: PageId.TradingDashboard` — a typo gives a compile error immediately.

**Angular concept — TypeScript enums:**
Enums create a named set of constants. When you write `PageId.TradingDashboard`, TypeScript checks at compile time that this value exists. At runtime, it evaluates to the string `'trading-dashboard'`. This gives you autocomplete in the IDE and catches mistakes before the code ever runs.

---

### 2. The Registry (single source of truth)

**File:** `src/app/core/context/page-context.registry.ts`

Each page is one block:

```ts
[PageId.TradingDashboard]: {
  displayName: 'Trading Dashboard',
  contextSchema: {
    project_id:    { type: 'string',  sendToPrompt: true,  persist: true  },
    project_name:  { type: 'string',  sendToPrompt: true,  persist: true  },
    chart_config:  { type: 'object',  sendToPrompt: false, persist: false },
  },
  quickActions: [
    { label: 'Summarize P&L', prompt: 'Summarize the current P&L for this project' },
  ],
}
```

**`sendToPrompt`** — Should this field be sent to the AI assistant? Yes for `project_id`, no for a 50KB chart object.

**`persist`** — Should this field survive a page refresh (sessionStorage)? Yes for small identifiers, no for large runtime data.

**Angular concept — `Record<K, V>` type:**
The registry is typed as `Record<PageId, PageRegistryEntry>`. This means TypeScript enforces that every value in the `PageId` enum has a corresponding entry. If you add a new `PageId` but forget to add its registry block, the compiler tells you.

---

### 3. Data Tiers (what goes where)

Every context field falls into one of three tiers based on its flags:

| Tier | sendToPrompt | persist | Where it lives | Use for |
|------|-------------|---------|----------------|---------|
| **1** | true | true | Signal + sessionStorage + AI payload | Small identifiers: `project_id`, `status` |
| **2** | false | true | Signal + sessionStorage | UI state: `selected_tab`, `scroll_position` |
| **3** | false | false | Signal only (in-memory) | Large objects: `chart_config`, `trade_history` |

**Why this matters:**
- sessionStorage has a 5MB limit per tab. Without tiers, a page storing chart data could fill it up.
- The AI prompt has a token limit. Sending a 50KB chart config wastes tokens on data the AI can't meaningfully use.
- Tier 3 data still lives in the signal — any component can read it via `pageContext.context()`. It just doesn't get serialized.

---

### 4. PageContextService (the filtering engine)

**File:** `src/app/core/services/page-context.service.ts`

Two methods changed:

**`toPromptPayload()`** — Loops through the registry schema, includes only fields where `sendToPrompt: true`:

```ts
toPromptPayload(): string {
  const ctx = this._context();
  const entry = PAGE_REGISTRY[ctx.page];

  const filtered = { page: ctx.page };
  for (const [key, desc] of Object.entries(entry.contextSchema)) {
    if (desc.sendToPrompt && ctx[key] !== undefined) {
      filtered[key] = ctx[key];
    }
  }
  return JSON.stringify(filtered);
}
```

**`saveToStorage()`** — Same loop but checks `persist: true` instead.

**Angular concept — Signals (`signal`, `computed`):**
A signal is a reactive value container. When you call `signal.set(newValue)`, Angular automatically knows which templates and computed values depend on it and updates only those parts of the UI. No manual subscriptions, no `ngOnChanges`.

The `pageName` computed signal reads the context and looks up `displayName` from the registry:

```ts
readonly pageName = computed(() => {
  const ctx = this._context();
  return PAGE_REGISTRY[ctx.page]?.displayName ?? ctx.page;
});
```

When the context signal changes, `pageName` recalculates automatically. The sidebar header template reads `pageName()` and re-renders just that text.

---

### 5. QuickActionService (simplified)

**Before:** Had its own hardcoded map of page name strings to chip arrays (30 lines).

**After:** One-line lookup into the registry:

```ts
getActions(page: string): QuickAction[] {
  return PAGE_REGISTRY[page as PageId]?.quickActions ?? [];
}
```

Quick actions are now co-located with context schema in the registry. One place to see everything about a page.

**Angular concept — `providedIn: 'root'` singleton:**
This service is decorated with `@Injectable({ providedIn: 'root' })`. Angular creates exactly one instance for the entire app. Every component that injects `QuickActionService` gets the same instance. No module registration needed — Angular's tree-shaking removes it from the bundle if nothing injects it.

---

### 6. Page Components (minimal change)

Each page's `ngOnInit` just swaps the string for the enum:

```ts
// Before
this.pageContext.setContext({ page: 'trading-dashboard', project_id: '...' });

// After
this.pageContext.setContext({ page: PageId.TradingDashboard, project_id: '...' });
```

**Angular concept — `OnInit` lifecycle hook:**
`ngOnInit` runs once after Angular creates the component and sets its inputs. This is where page components register their context with `PageContextService`. The companion `ngOnDestroy` runs when the component is removed (user navigates away) and calls `clearContext()`.

---

### 7. Barrel Exports (the `index.ts` files)

**File:** `src/app/core/context/index.ts`

```ts
export { PageId } from './page-id.enum';
export type { ContextFieldDescriptor, QuickAction, PageRegistryEntry, PageContext } from './context.types';
export { PAGE_REGISTRY } from './page-context.registry';
```

This lets consumers write:
```ts
import { PageId, PAGE_REGISTRY } from '../../core/context';
```

Instead of importing from 3 separate files.

**Angular/TypeScript concept — `export type`:**
When `isolatedModules` is enabled in `tsconfig.json` (which Angular enables by default), re-exporting a pure type (interface) requires `export type`. This tells the bundler "this export is types-only, don't look for runtime code." Without it, the build fails.

---

## How to Add a New Page (for non-developers)

**Step 1** — Add to the enum in `page-id.enum.ts`:
```ts
RiskMonitor = 'risk-monitor',
```

**Step 2** — Add a block in `page-context.registry.ts` (copy an existing one):
```ts
[PageId.RiskMonitor]: {
  displayName: 'Risk Monitor',
  contextSchema: {
    portfolio_id: { type: 'string', sendToPrompt: true,  persist: true  },
    heatmap_data: { type: 'object', sendToPrompt: false, persist: false },
  },
  quickActions: [
    { label: 'Risk summary', prompt: 'Summarize the current risk profile' },
  ],
},
```

**Step 3** — In the page component's `ngOnInit`:
```ts
this.pageContext.setContext({
  page: PageId.RiskMonitor,
  portfolio_id: this.portfolioId,
  heatmap_data: this.bigHeatmapConfig,  // won't be stored or sent to AI
});
```

That's it. No other files need to change. Quick actions appear automatically. The AI gets only what it needs. Storage stays small.
