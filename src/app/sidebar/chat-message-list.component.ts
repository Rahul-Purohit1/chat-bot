import { Component, inject, ElementRef, viewChild, effect } from '@angular/core';
import { DatePipe } from '@angular/common';
import { SidebarChatService } from '../core/services/sidebar-chat.service';
import { EchartsWidgetComponent } from './echarts-widget.component';
import { HandoffIndicatorComponent } from './handoff-indicator.component';
import { messageSlide } from './sidebar.animations';

@Component({
  selector: 'app-chat-message-list',
  standalone: true,
  imports: [DatePipe, EchartsWidgetComponent, HandoffIndicatorComponent],
  animations: [messageSlide],
  template: `
    <div class="message-list" #scrollContainer role="log" aria-label="Chat messages" aria-live="polite">
      @for (msg of chatService.messages(); track msg.id) {
        <div class="message" [class]="'message--' + msg.role" @messageSlide>
          <div class="message__bubble" [attr.aria-label]="msg.role + ' message'">
            <div class="message__content">{{ msg.content }}</div>
            @if (msg.type === 'chart' && msg.metadata?.['chartOptions']) {
              <app-echarts-widget [chartOptions]="msg.metadata?.['chartOptions']" />
            }
            <span class="message__time">{{ msg.timestamp | date:'shortTime' }}</span>
          </div>
        </div>
      }

      <app-handoff-indicator
        [visible]="!!chatService.activeAgent()"
        [agentName]="'Consulting ' + (chatService.activeAgent() ?? '') + '...'"
      />

      @if (chatService.isStreaming() && !chatService.activeAgent()) {
        <div class="message message--assistant">
          @if (chatService.streamingContent()) {
            <div class="message__bubble">
              <div class="message__content">{{ chatService.streamingContent() }}</div>
            </div>
          } @else {
            <div class="message__bubble message__bubble--typing">
              <span class="typing-dot"></span>
              <span class="typing-dot"></span>
              <span class="typing-dot"></span>
            </div>
          }
        </div>
      }

      @if (chatService.error(); as err) {
        <div class="message-error">
          <span class="message-error__text">{{ err.message }}</span>
          @if (err.retryable) {
            <button class="message-error__retry" (click)="chatService.retryLastMessage()">Retry</button>
          }
        </div>
      }

      @if (!chatService.messages().length && !chatService.isStreaming() && !chatService.error()) {
        <div class="message-list__empty">
          <div class="message-list__empty-icon">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#d1d5db" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
            </svg>
          </div>
          <p class="message-list__empty-title">How can I help?</p>
          <p class="message-list__empty-sub">Ask me anything about this page, or try a quick action above.</p>
        </div>
      }
    </div>
  `,
  styles: [`
    :host {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
    }
    .message-list {
      flex: 1;
      min-height: 0;
      overflow-y: auto;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .message-list__empty {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 8px;
      text-align: center;
      padding: 32px;
    }
    .message-list__empty-icon { opacity: 0.5; }
    .message-list__empty-title {
      font-size: 16px;
      font-weight: 600;
      color: #6b7280;
    }
    .message-list__empty-sub {
      font-size: 13px;
      color: #9ca3af;
      max-width: 240px;
    }
    .message { display: flex; }
    .message--user { justify-content: flex-end; }
    .message--assistant { justify-content: flex-start; }
    .message__bubble {
      max-width: 85%;
      padding: 10px 14px;
      border-radius: 12px;
      font-size: 14px;
      line-height: 1.55;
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
      opacity: 0.5;
    }
    .message__bubble--typing {
      display: flex;
      gap: 5px;
      align-items: center;
      padding: 14px 18px;
    }
    .typing-dot {
      width: 7px;
      height: 7px;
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
    .message-error {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 10px 14px;
      background: #fef2f2;
      border: 1px solid #fecaca;
      border-radius: 8px;
      font-size: 13px;
      color: #991b1b;
    }
    .message-error__retry {
      padding: 4px 12px;
      border: 1px solid #fca5a5;
      border-radius: 6px;
      background: white;
      color: #dc2626;
      font-size: 12px;
      font-weight: 500;
      cursor: pointer;
      white-space: nowrap;
      transition: background 0.15s;
    }
    .message-error__retry:hover {
      background: #fef2f2;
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
      this.chatService.streamingContent();
      requestAnimationFrame(() => {
        const el = this.scrollContainer()?.nativeElement;
        if (el) {
          el.scrollTop = el.scrollHeight;
        }
      });
    });
  }
}
