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
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <rect x="6" y="6" width="12" height="12" rx="2"/>
          </svg>
          Stop generating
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
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>
          </svg>
        </button>
      </div>
      <div class="chat-input__hint">
        <kbd>Enter</kbd> send · <kbd>Shift+Enter</kbd> new line · <kbd>Ctrl+.</kbd> toggle
      </div>
    </div>
  `,
  styles: [`
    .chat-input {
      padding: 16px 20px;
      border-top: 1px solid var(--color-border-light);
      flex-shrink: 0;
      background: var(--color-surface);
    }

    .chat-input__cancel {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      width: 100%;
      padding: 8px;
      margin-bottom: 10px;
      border: 1px solid var(--color-border);
      border-radius: var(--radius-md);
      background: var(--color-surface);
      color: var(--color-text-secondary);
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
      transition: all var(--duration-fast) ease;
    }

    .chat-input__cancel:hover {
      background: var(--color-error-bg);
      color: var(--color-error);
      border-color: #fca5a5;
    }

    .chat-input__cancel:active {
      transform: scale(0.98);
    }

    .chat-input__row {
      display: flex;
      align-items: flex-end;
      gap: 8px;
      background: var(--color-surface-sunken);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-lg);
      padding: 4px 4px 4px 14px;
      transition:
        border-color var(--duration-fast) ease,
        box-shadow var(--duration-fast) ease;
    }

    .chat-input__row:focus-within {
      border-color: var(--color-primary);
      box-shadow: 0 0 0 3px var(--color-primary-ghost);
    }

    .chat-input__textarea {
      flex: 1;
      resize: none;
      border: none;
      background: transparent;
      padding: 8px 0;
      font-size: 14px;
      font-family: inherit;
      line-height: 1.5;
      max-height: 120px;
      outline: none;
      color: var(--color-text-primary);
    }

    .chat-input__textarea::placeholder {
      color: var(--color-text-tertiary);
    }

    .chat-input__textarea:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .chat-input__send {
      width: 36px;
      height: 36px;
      border-radius: var(--radius-md);
      border: none;
      background: linear-gradient(135deg, #6366f1 0%, #7c3aed 100%);
      color: white;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      transition:
        opacity var(--duration-fast) ease,
        transform var(--duration-fast) ease,
        box-shadow var(--duration-fast) ease;
    }

    .chat-input__send:disabled {
      opacity: 0.3;
      cursor: not-allowed;
      background: var(--color-text-muted);
    }

    .chat-input__send:not(:disabled):hover {
      box-shadow: 0 2px 8px rgba(99, 102, 241, 0.35);
      transform: scale(1.05);
    }

    .chat-input__send:not(:disabled):active {
      transform: scale(0.93);
    }

    .chat-input__send:focus-visible {
      outline: 2px solid var(--color-primary);
      outline-offset: 2px;
    }

    .chat-input__hint {
      margin-top: 8px;
      font-size: 11px;
      color: var(--color-text-muted);
      text-align: center;
      font-weight: 500;
    }

    kbd {
      padding: 1px 5px;
      border: 1px solid var(--color-border);
      border-radius: 4px;
      background: var(--color-surface);
      font-size: 10px;
      font-family: var(--font-mono);
      font-weight: 500;
      color: var(--color-text-tertiary);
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
