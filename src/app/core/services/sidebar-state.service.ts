import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class SidebarStateService {
  private readonly STORAGE_KEY = 'sidebar_collapsed';

  readonly isOpen = signal<boolean>(!this.readCollapsedState());

  toggle(): void {
    this.isOpen.set(!this.isOpen());
    this.persistState();
  }

  open(): void {
    this.isOpen.set(true);
    this.persistState();
  }

  close(): void {
    this.isOpen.set(false);
    this.persistState();
  }

  private readCollapsedState(): boolean {
    try {
      return localStorage.getItem(this.STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  }

  private persistState(): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, String(!this.isOpen()));
    } catch {
      // Storage unavailable — silently degrade
    }
  }
}
