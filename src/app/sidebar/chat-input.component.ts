import { Component, output, inject, ElementRef, viewChild } from '@angular/core';
import { SidebarChatService } from '../core/services/sidebar-chat.service';

@Component({
  selector: 'app-chat-input',
  standalone: true,
  template: `
    <div class="chat-input">
      @if (chatService.isStreaming()) {
        <button
          class="chat-input__cancel"
          (click)="chatService.cancelStream()"
          aria-label="Cancel response"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <rect x="6" y="6" width="12" height="12" rx="2"/>
          </svg>
          Stop
        </button>
      }
      <div class="chat-input__row">
        <textarea
          class="chat-input__textarea"
          #textareaRef
          [value]="inputText()"
          (input)="onInputChange(textareaRef.value); autoResize()"
          (keydown.enter)="onEnter($event)"
          placeholder="Ask about this page..."
          rows="1"
          [disabled]="chatService.isStreaming()"
          aria-label="Message input"
        ></textarea>
        <button
          class="chat-input__send"
          (click)="send()"
          [disabled]="!inputText().trim() || chatService.isStreaming()"
          aria-label="Send message"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
          </svg>
        </button>
      </div>
      <div class="chat-input__hint">
        <kbd>Enter</kbd> to send · <kbd>Shift+Enter</kbd> new line · <kbd>Ctrl+.</kbd> toggle sidebar
      </div>
    </div>
  `,
  styles: [`
    .chat-input {
      padding: 12px 16px;
      border-top: 1px solid #e5e7eb;
      flex-shrink: 0;
    }
    .chat-input__cancel {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      width: 100%;
      padding: 8px;
      margin-bottom: 8px;
      border: 1px solid #d1d5db;
      border-radius: 8px;
      background: white;
      color: #6b7280;
      font-size: 13px;
      cursor: pointer;
      transition: all 0.15s;
    }
    .chat-input__cancel:hover {
      background: #f3f4f6;
      color: #dc2626;
      border-color: #fca5a5;
    }
    .chat-input__row {
      display: flex;
      align-items: flex-end;
      gap: 8px;
    }
    .chat-input__textarea {
      flex: 1;
      resize: none;
      border: 1px solid #d1d5db;
      border-radius: 8px;
      padding: 10px 12px;
      font-size: 14px;
      font-family: inherit;
      line-height: 1.4;
      max-height: 120px;
      outline: none;
      transition: border-color 0.15s;
    }
    .chat-input__textarea:focus {
      border-color: #4f46e5;
      box-shadow: 0 0 0 2px rgba(79, 70, 229, 0.1);
    }
    .chat-input__textarea:disabled {
      background: #f9fafb;
      cursor: not-allowed;
    }
    .chat-input__send {
      width: 40px;
      height: 40px;
      border-radius: 8px;
      border: none;
      background: #4f46e5;
      color: white;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      transition: background 0.15s, transform 0.1s;
    }
    .chat-input__send:disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }
    .chat-input__send:not(:disabled):hover {
      background: #4338ca;
    }
    .chat-input__send:not(:disabled):active {
      transform: scale(0.95);
    }
    .chat-input__send:focus-visible {
      outline: 2px solid #4f46e5;
      outline-offset: 2px;
    }
    .chat-input__hint {
      margin-top: 6px;
      font-size: 11px;
      color: #9ca3af;
      text-align: center;
    }
    kbd {
      padding: 1px 4px;
      border: 1px solid #e5e7eb;
      border-radius: 3px;
      background: #f9fafb;
      font-size: 10px;
      font-family: inherit;
    }
  `],
})
export class ChatInputComponent {
  readonly chatService = inject(SidebarChatService);
  readonly inputText = this.chatService.draftText;
  readonly messageSent = output<string>();

  private readonly textareaRef = viewChild<ElementRef>('textareaRef');

  onInputChange(value: string): void {
    this.chatService.saveDraft(value);
  }

  onEnter(event: Event): void {
    const keyEvent = event as KeyboardEvent;
    if (!keyEvent.shiftKey) {
      keyEvent.preventDefault();
      this.send();
    }
  }

  send(): void {
    const text = this.inputText().trim();
    if (text && !this.chatService.isStreaming()) {
      this.messageSent.emit(text);
      this.chatService.saveDraft('');
      this.resetTextareaHeight();
    }
  }

  autoResize(): void {
    const textarea = this.textareaRef()?.nativeElement;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';
    }
  }

  focusInput(): void {
    this.textareaRef()?.nativeElement?.focus();
  }

  private resetTextareaHeight(): void {
    const textarea = this.textareaRef()?.nativeElement;
    if (textarea) {
      textarea.style.height = 'auto';
    }
  }
}
