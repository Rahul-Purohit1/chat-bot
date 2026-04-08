import { Injectable } from '@angular/core';
import { QuickAction, PageId, PAGE_REGISTRY } from '../context';

@Injectable({ providedIn: 'root' })
export class QuickActionService {
  getActions(page: string): QuickAction[] {
    return PAGE_REGISTRY[page as PageId]?.quickActions ?? [];
  }
}
