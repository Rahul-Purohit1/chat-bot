import { Injectable, signal, computed } from '@angular/core';
import { PageContext } from '../models';

@Injectable({ providedIn: 'root' })
export class PageContextService {
  private readonly STORAGE_KEY = 'sidebar_page_context';
  private readonly _context = signal<PageContext | null>(this.loadFromStorage());
  private readonly _confirmed = signal<boolean>(false);

  readonly context = this._context.asReadonly();
  readonly isConfirmed = this._confirmed.asReadonly();
  readonly pageName = computed(() => this._context()?.page ?? 'Unknown');

  setContext(ctx: PageContext): void {
    this._context.set(ctx);
    this._confirmed.set(true);
    this.saveToStorage(ctx);
  }

  patchContext(partial: Partial<PageContext>): void {
    const current = this._context();
    if (current) {
      const updated = { ...current, ...partial };
      this._context.set(updated);
      this.saveToStorage(updated);
    }
  }

  clearContext(): void {
    this._context.set(null);
    this._confirmed.set(false);
    sessionStorage.removeItem(this.STORAGE_KEY);
  }

  toPromptPayload(): string {
    const ctx = this._context();
    if (!ctx) return '';
    return JSON.stringify(ctx);
  }

  private loadFromStorage(): PageContext | null {
    try {
      const raw = sessionStorage.getItem(this.STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  private saveToStorage(ctx: PageContext): void {
    try {
      sessionStorage.setItem(this.STORAGE_KEY, JSON.stringify(ctx));
    } catch {
      // Storage full or unavailable — silently degrade 
    }
  }
}
