import { Component, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-chat-input',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="chat-input">
      <textarea
        class="chat-input__textarea"
        [(ngModel)]="inputText"
        (keydown.enter)="onEnter($event)"
        placeholder="Ask about this page..."
        rows="1"
      ></textarea>
      <button
        class="chat-input__send"
        (click)="send()"
        [disabled]="!inputText().trim()"
        aria-label="Send message"
      >
        ➤
      </button>
    </div>
  `,
  styles: [`
    .chat-input {
      display: flex;
      align-items: flex-end;
      gap: 8px;
      padding: 12px 16px;
      border-top: 1px solid #e5e7eb;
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
    }
    .chat-input__textarea:focus {
      border-color: #4f46e5;
    }
    .chat-input__send {
      width: 40px;
      height: 40px;
      border-radius: 8px;
      border: none;
      background: #4f46e5;
      color: white;
      font-size: 16px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .chat-input__send:disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }
    .chat-input__send:not(:disabled):hover {
      background: #4338ca;
    }
  `],
})
export class ChatInputComponent {
  readonly inputText = signal('');
  readonly messageSent = output<string>();

  onEnter(event: Event): void {
    const keyEvent = event as KeyboardEvent;
    if (!keyEvent.shiftKey) {
      keyEvent.preventDefault();
      this.send();
    }
  }

  send(): void {
    const text = this.inputText().trim();
    if (text) {
      this.messageSent.emit(text);
      this.inputText.set('');
    }
  }
}
