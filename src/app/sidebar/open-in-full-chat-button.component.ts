import { Component, inject } from '@angular/core';
import { ChatEscalationService } from '../core/services/chat-escalation.service';
import { SidebarChatService } from '../core/services/sidebar-chat.service';

@Component({
  selector: 'app-open-in-full-chat-button',
  standalone: true,
  template: `
    @if (chatService.messages().length) {
      <button class="escalate-btn" (click)="escalate()" aria-label="Open conversation in full chat">
        Open in full chat
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>
        </svg>
      </button>
    }
  `,
  styles: [`
    .escalate-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      width: 100%;
      padding: 11px;
      border: none;
      border-top: 1px solid var(--color-border-light);
      background: var(--color-surface);
      color: var(--color-primary);
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      letter-spacing: -0.01em;
      transition: all var(--duration-fast) ease;
    }

    .escalate-btn:hover {
      background: var(--color-primary-light);
    }

    .escalate-btn:active {
      background: var(--color-primary-subtle);
    }

    .escalate-btn svg {
      transition: transform var(--duration-normal) var(--ease-out);
    }

    .escalate-btn:hover svg {
      transform: translate(2px, -2px);
    }

    .escalate-btn:focus-visible {
      outline: 2px solid var(--color-primary);
      outline-offset: -2px;
    }
  `],
})
export class OpenInFullChatButtonComponent {
  readonly chatService = inject(SidebarChatService);
  private readonly escalationService = inject(ChatEscalationService);

  escalate(): void {
    this.escalationService.escalateToFullChat();
  }
}
