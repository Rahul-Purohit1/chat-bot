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
          @if (msg.role === 'assistant') {
            <div class="message__avatar">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 8V4H8"/>
                <rect width="16" height="12" x="4" y="8" rx="2"/>
                <path d="M2 14h2"/><path d="M20 14h2"/>
                <path d="M15 13v2"/><path d="M9 13v2"/>
              </svg>
            </div>
          }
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
          <div class="message__avatar">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 8V4H8"/>
              <rect width="16" height="12" x="4" y="8" rx="2"/>
              <path d="M2 14h2"/><path d="M20 14h2"/>
              <path d="M15 13v2"/><path d="M9 13v2"/>
            </svg>
          </div>
          @if (chatService.streamingContent()) {
            <div class="message__bubble">
              <div class="message__content">{{ chatService.streamingContent() }}</div>
            </div>
          } @else {
            <div class="message__bubble message__bubble--typing">
              <div class="typing-indicator">
                <span class="typing-dot"></span>
                <span class="typing-dot"></span>
                <span class="typing-dot"></span>
              </div>
            </div>
          }
        </div>
      }

      @if (chatService.error(); as err) {
        <div class="message-error">
          <div class="message-error__content">
            <svg class="message-error__icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            <span class="message-error__text">{{ err.message }}</span>
          </div>
          @if (err.retryable) {
            <button class="message-error__retry" (click)="chatService.retryLastMessage()">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                <polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>
              </svg>
              Retry
            </button>
          }
        </div>
      }

      @if (!chatService.messages().length && !chatService.isStreaming() && !chatService.error()) {
        <div class="message-list__empty">
          <div class="message-list__empty-visual">
            <div class="message-list__empty-orb"></div>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="url(#emptyGradient)" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
              <defs>
                <linearGradient id="emptyGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#6366f1"/>
                  <stop offset="100%" stop-color="#a78bfa"/>
                </linearGradient>
              </defs>
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
            </svg>
          </div>
          <p class="message-list__empty-title">How can I help?</p>
          <p class="message-list__empty-sub">Ask me anything about this page, or pick a quick action above to get started.</p>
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
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    /* ─── Empty State ─── */
    .message-list__empty {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 12px;
      text-align: center;
      padding: 40px 24px;
    }

    .message-list__empty-visual {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 8px;
    }

    .message-list__empty-orb {
      position: absolute;
      width: 80px;
      height: 80px;
      border-radius: var(--radius-full);
      background: radial-gradient(circle, rgba(99, 102, 241, 0.1) 0%, transparent 70%);
      animation: orbPulse 4s ease-in-out infinite;
    }

    @keyframes orbPulse {
      0%, 100% { transform: scale(1); opacity: 0.6; }
      50% { transform: scale(1.2); opacity: 1; }
    }

    .message-list__empty-title {
      font-size: 18px;
      font-weight: 600;
      color: var(--color-text-primary);
      letter-spacing: -0.02em;
    }

    .message-list__empty-sub {
      font-size: 13px;
      color: var(--color-text-tertiary);
      max-width: 240px;
      line-height: 1.5;
    }

    /* ─── Messages ─── */
    .message {
      display: flex;
      gap: 10px;
      align-items: flex-end;
    }

    .message--user {
      justify-content: flex-end;
    }

    .message--assistant {
      justify-content: flex-start;
    }

    .message__avatar {
      width: 28px;
      height: 28px;
      border-radius: var(--radius-md);
      background: var(--color-primary-light);
      color: var(--color-primary);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .message__bubble {
      max-width: 80%;
      padding: 10px 14px;
      border-radius: var(--radius-lg);
      font-size: 14px;
      line-height: 1.6;
      white-space: pre-wrap;
      word-break: break-word;
    }

    .message--user .message__bubble {
      background: linear-gradient(135deg, #6366f1 0%, #7c3aed 100%);
      color: white;
      border-bottom-right-radius: var(--radius-sm);
      box-shadow: 0 2px 8px rgba(99, 102, 241, 0.2);
    }

    .message--assistant .message__bubble {
      background: var(--color-surface-sunken);
      color: var(--color-text-primary);
      border-bottom-left-radius: var(--radius-sm);
      border: 1px solid var(--color-border-light);
    }

    .message__time {
      display: block;
      font-size: 10px;
      margin-top: 4px;
      opacity: 0.45;
      font-weight: 500;
    }

    .message--user .message__time {
      text-align: right;
    }

    /* ─── Typing Indicator ─── */
    .message__bubble--typing {
      padding: 14px 18px;
    }

    .typing-indicator {
      display: flex;
      gap: 4px;
      align-items: center;
    }

    .typing-dot {
      width: 6px;
      height: 6px;
      border-radius: var(--radius-full);
      background: var(--color-primary);
      opacity: 0.4;
      animation: typingBounce 1.4s infinite ease-in-out;
    }

    .typing-dot:nth-child(2) { animation-delay: 0.15s; }
    .typing-dot:nth-child(3) { animation-delay: 0.3s; }

    @keyframes typingBounce {
      0%, 80%, 100% { transform: scale(0.7); opacity: 0.3; }
      40% { transform: scale(1); opacity: 0.9; }
    }

    /* ─── Error ─── */
    .message-error {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 12px 14px;
      background: var(--color-error-bg);
      border: 1px solid #fecaca;
      border-radius: var(--radius-md);
      font-size: 13px;
      color: #991b1b;
    }

    .message-error__content {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .message-error__icon {
      flex-shrink: 0;
      opacity: 0.7;
    }

    .message-error__retry {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 6px 14px;
      border: 1px solid #fca5a5;
      border-radius: var(--radius-sm);
      background: white;
      color: var(--color-error);
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
      transition: all var(--duration-fast) ease;
    }

    .message-error__retry:hover {
      background: var(--color-error-bg);
      border-color: var(--color-error);
    }

    .message-error__retry:active {
      transform: scale(0.97);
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
