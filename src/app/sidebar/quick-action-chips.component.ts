import { Component, inject, computed, output } from '@angular/core';
import { PageContextService } from '../core/services/page-context.service';
import { QuickActionService } from '../core/services/quick-action.service';

@Component({
  selector: 'app-quick-action-chips',
  standalone: true,
  template: `
    @if (actions().length) {
      <div class="quick-actions">
        @for (action of actions(); track action.label) {
          <button class="chip" (click)="chipSelected.emit(action.prompt)">
            {{ action.label }}
          </button>
        }
      </div>
    }
  `,
  styles: [`
    .quick-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      padding: 12px 16px;
      border-bottom: 1px solid #e5e7eb;
    }
    .chip {
      padding: 6px 12px;
      border-radius: 16px;
      border: 1px solid #d1d5db;
      background: white;
      font-size: 13px;
      cursor: pointer;
      white-space: nowrap;
      transition: all 0.15s;
    }
    .chip:hover {
      background: #f3f4f6;
      border-color: #4f46e5;
      color: #4f46e5;
    }
  `],
})
export class QuickActionChipsComponent {
  private readonly pageContext = inject(PageContextService);
  private readonly quickActionService = inject(QuickActionService);

  readonly chipSelected = output<string>();

  readonly actions = computed(() => {
    const page = this.pageContext.context()?.page;
    return page ? this.quickActionService.getActions(page) : [];
  });
}
