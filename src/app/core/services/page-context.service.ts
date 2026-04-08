import { Injectable, signal, computed } from '@angular/core';
import { PageContext, PAGE_REGISTRY } from '../context';

@Injectable({ providedIn: 'root' })
export class PageContextService {
  private readonly STORAGE_KEY = 'sidebar_page_context';
  private readonly _context = signal<PageContext | null>(this.loadFromStorage());
  private readonly _confirmed = signal<boolean>(false);

  readonly context = this._context.asReadonly();
  readonly isConfirmed = this._confirmed.asReadonly();
  readonly pageName = computed(() => {
    const ctx = this._context();
    if (!ctx) return 'Unknown';
    return PAGE_REGISTRY[ctx.page]?.displayName ?? ctx.page;
  });

  setContext(ctx: PageContext): void {
    this._context.set(ctx);
    this._confirmed.set(true);
    this.saveToStorage(ctx);
  }

  patchContext(partial: Partial<PageContext>): void {
    const current = this._context();
    if (current) {
      const updated = { ...current, ...partial } as PageContext;
      this._context.set(updated);
      this.saveToStorage(updated);
    }
  }

  clearContext(): void {
    this._context.set(null);
    this._confirmed.set(false);
    sessionStorage.removeItem(this.STORAGE_KEY);
  }

  /** Returns only sendToPrompt fields as JSON — safe for AI payload */
  toPromptPayload(): string {
    const ctx = this._context();
    if (!ctx) return '';
    const entry = PAGE_REGISTRY[ctx.page];
    if (!entry) return JSON.stringify({ page: ctx.page });

    const filtered: Record<string, unknown> = { page: ctx.page };
    for (const [key, desc] of Object.entries(entry.contextSchema)) {
      if (desc.sendToPrompt && ctx[key] !== undefined) {
        filtered[key] = ctx[key];
      }
    }
    return JSON.stringify(filtered);
  }

  private loadFromStorage(): PageContext | null {
    try {
      const raw = sessionStorage.getItem(this.STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  /** Persists only fields marked persist: true in the registry */
  private saveToStorage(ctx: PageContext): void {
    const entry = PAGE_REGISTRY[ctx.page];
    if (!entry) return;

    const filtered: Record<string, unknown> = { page: ctx.page };
    for (const [key, desc] of Object.entries(entry.contextSchema)) {
      if (desc.persist && ctx[key] !== undefined) {
        filtered[key] = ctx[key];
      }
    }
    try {
      sessionStorage.setItem(this.STORAGE_KEY, JSON.stringify(filtered));
    } catch {
      // Storage full or unavailable
    }
  }
}
