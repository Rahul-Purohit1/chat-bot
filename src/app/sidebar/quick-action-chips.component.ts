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
        <span class="quick-actions__label">Suggestions</span>
        <div class="quick-actions__list">
          @for (action of actions(); track action.label) {
            <button
              class="chip"
              (click)="chipSelected.emit(action.prompt)"
              [attr.aria-label]="action.prompt"
            >
              <svg class="chip__icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
              </svg>
              {{ action.label }}
            </button>
          }
        </div>
      </div>
    }
  `,
  styles: [`
    .quick-actions {
      display: flex;
      flex-direction: column;
      gap: 10px;
      padding: 16px 20px;
      border-bottom: 1px solid var(--color-border-light);
      flex-shrink: 0;
    }

    .quick-actions__label {
      font-size: 11px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--color-text-tertiary);
    }

    .quick-actions__list {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }

    .chip {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 7px 14px;
      border-radius: var(--radius-full);
      border: 1px solid var(--color-border);
      background: var(--color-surface);
      font-size: 13px;
      font-weight: 500;
      color: var(--color-text-secondary);
      cursor: pointer;
      white-space: nowrap;
      transition:
        all var(--duration-fast) ease;
    }

    .chip__icon {
      opacity: 0.5;
      transition: opacity var(--duration-fast) ease;
    }

    .chip:hover {
      background: var(--color-primary-light);
      border-color: rgba(99, 102, 241, 0.3);
      color: var(--color-primary);
      transform: translateY(-1px);
      box-shadow: 0 2px 8px rgba(99, 102, 241, 0.1);
    }

    .chip:hover .chip__icon {
      opacity: 1;
    }

    .chip:active {
      transform: translateY(0);
      box-shadow: none;
    }

    .chip:focus-visible {
      outline: 2px solid var(--color-primary);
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
