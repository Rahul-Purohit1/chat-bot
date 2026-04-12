import { Injectable, signal, computed } from '@angular/core';
import { PageContext, PAGE_REGISTRY } from '../context';

@Injectable({ providedIn: 'root' })
export class PageContextService {
  private readonly _context = signal<PageContext | null>(null);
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
  }

  patchContext(partial: Partial<PageContext>): void {
    const current = this._context();
    if (current) {
      this._context.set({ ...current, ...partial } as PageContext);
    }
  }

  clearContext(): void {
    this._context.set(null);
    this._confirmed.set(false);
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
}
