import { Component, inject, ElementRef, viewChild, effect } from '@angular/core';
import { SidebarChatService } from '../core/services/sidebar-chat.service';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-chat-message-list',
  standalone: true,
  imports: [DatePipe],
  template: `
    <div class="message-list" #scrollContainer>
      @for (msg of chatService.messages(); track msg.id) {
        <div class="message" [class]="'message--' + msg.role">
          <div class="message__bubble">
            <div class="message__content">{{ msg.content }}</div>
            <span class="message__time">{{ msg.timestamp | date:'shortTime' }}</span>
          </div>
        </div>
      }
      @if (chatService.isStreaming()) {
        <div class="message message--assistant">
          <div class="message__bubble message__bubble--typing">
            <span class="typing-dot"></span>
            <span class="typing-dot"></span>
            <span class="typing-dot"></span>
          </div>
        </div>
      }
      @if (!chatService.messages().length && !chatService.isStreaming()) {
        <div class="message-list__empty">
          <p>Ask me anything about this page.</p>
        </div>
      }
    </div>
  `,
  styles: [`
    .message-list {
      flex: 1;
      overflow-y: auto;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .message-list__empty {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #9ca3af;
      font-size: 14px;
    }
    .message {
      display: flex;
    }
    .message--user {
      justify-content: flex-end;
    }
    .message--assistant {
      justify-content: flex-start;
    }
    .message__bubble {
      max-width: 85%;
      padding: 10px 14px;
      border-radius: 12px;
      font-size: 14px;
      line-height: 1.5;
      white-space: pre-wrap;
      word-break: break-word;
    }
    .message--user .message__bubble {
      background: #4f46e5;
      color: white;
      border-bottom-right-radius: 4px;
    }
    .message--assistant .message__bubble {
      background: #f3f4f6;
      color: #111827;
      border-bottom-left-radius: 4px;
    }
    .message__time {
      display: block;
      font-size: 11px;
      margin-top: 4px;
      opacity: 0.6;
    }
    .message__bubble--typing {
      display: flex;
      gap: 4px;
      align-items: center;
      padding: 14px 18px;
    }
    .typing-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #9ca3af;
      animation: typingBounce 1.4s infinite ease-in-out;
    }
    .typing-dot:nth-child(2) { animation-delay: 0.2s; }
    .typing-dot:nth-child(3) { animation-delay: 0.4s; }
    @keyframes typingBounce {
      0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; }
      40% { transform: scale(1); opacity: 1; }
    }
  `],
})
export class ChatMessageListComponent {
  readonly chatService = inject(SidebarChatService);
  private readonly scrollContainer = viewChild<ElementRef>('scrollContainer');

  constructor() {
    effect(() => {
      this.chatService.messages();
      this.chatService.isStreaming();
      // Auto-scroll to bottom when messages change
      setTimeout(() => {
        const el = this.scrollContainer()?.nativeElement;
        if (el) {
          el.scrollTop = el.scrollHeight;
        }
      });
    });
  }
}
