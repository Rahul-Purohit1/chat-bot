import { Component, inject } from '@angular/core';
import { ChatEscalationService } from '../core/services/chat-escalation.service';
import { SidebarChatService } from '../core/services/sidebar-chat.service';

@Component({
  selector: 'app-open-in-full-chat-button',
  standalone: true,
  template: `
    @if (chatService.messages().length) {
      <button class="escalate-btn" (click)="escalate()" aria-label="Open conversation in full chat">
        <span class="escalate-btn__icon">↗</span>
        Open in full chat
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
      padding: 10px;
      border: none;
      border-top: 1px solid #e5e7eb;
      background: #f9fafb;
      color: #4f46e5;
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
      transition: background 0.15s;
    }
    .escalate-btn:hover {
      background: #eef2ff;
    }
    .escalate-btn__icon {
      font-size: 15px;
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
