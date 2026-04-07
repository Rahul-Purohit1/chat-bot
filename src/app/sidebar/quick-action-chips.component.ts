import { Component, inject, computed, output } from '@angular/core';
import { PageContextService } from '../core/services/page-context.service';
import { QuickActionService } from '../core/services/quick-action.service';
import { SidebarChatService } from '../core/services/sidebar-chat.service';

@Component({
  selector: 'app-quick-action-chips',
  standalone: true,
  template: `
    @if (actions().length && !hasMessages()) {
      <div class="quick-actions" role="group" aria-label="Quick actions">
        @for (action of actions(); track action.label) {
          <button
            class="chip"
            (click)="chipSelected.emit(action.prompt)"
            [attr.aria-label]="action.prompt"
          >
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
      flex-shrink: 0;
    }
    .chip {
      padding: 6px 14px;
      border-radius: 16px;
      border: 1px solid #d1d5db;
      background: white;
      font-size: 13px;
      cursor: pointer;
      white-space: nowrap;
      transition: all 0.15s;
    }
    .chip:hover {
      background: #eef2ff;
      border-color: #4f46e5;
      color: #4f46e5;
    }
    .chip:focus-visible {
      outline: 2px solid #4f46e5;
      outline-offset: 1px;
    }
  `],
})
export class QuickActionChipsComponent {
  private readonly pageContext = inject(PageContextService);
  private readonly quickActionService = inject(QuickActionService);
  private readonly chatService = inject(SidebarChatService);

  readonly chipSelected = output<string>();

  readonly actions = computed(() => {
    const page = this.pageContext.context()?.page;
    return page ? this.quickActionService.getActions(page) : [];
  });

  readonly hasMessages = computed(() => this.chatService.messages().length > 0);
}
