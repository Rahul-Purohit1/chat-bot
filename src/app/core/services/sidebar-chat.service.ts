import { Injectable, signal, inject, NgZone } from '@angular/core';
import { ChatMessage, MessageType } from '../models';
import { PageContextService } from './page-context.service';
import { environment } from '../../../environments/environment';

export interface StreamEvent {
  type: 'text' | 'chart' | 'handoff' | 'done' | 'error';
  data: string;
  agent?: string;
  metadata?: Record<string, any>;
}

export interface ChatError {
  message: string;
  retryable: boolean;
  timestamp: Date;
}

@Injectable({ providedIn: 'root' })
export class SidebarChatService {
  private readonly pageContext = inject(PageContextService);
  private readonly zone = inject(NgZone);

  private readonly _messages = signal<ChatMessage[]>([]);
  private readonly _isStreaming = signal<boolean>(false);
  private readonly _activeAgent = signal<string | null>(null);
  private readonly _error = signal<ChatError | null>(null);
  private readonly _streamingContent = signal<string>('');
  private readonly _draftText = signal<string>('');

  private abortController: AbortController | null = null;
  private sessionId: string = crypto.randomUUID();

  readonly messages = this._messages.asReadonly();
  readonly isStreaming = this._isStreaming.asReadonly();
  readonly activeAgent = this._activeAgent.asReadonly();
  readonly error = this._error.asReadonly();
  readonly streamingContent = this._streamingContent.asReadonly();
  readonly draftText = this._draftText.asReadonly();

  saveDraft(text: string): void {
    this._draftText.set(text);
  }

  get currentSessionId(): string {
    return this.sessionId;
  }

  async sendMessage(content: string): Promise<void> {
    this._error.set(null);

    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content,
      timestamp: new Date(),
      type: 'text',
    };

    this._messages.update(msgs => [...msgs, userMsg]);
    this._isStreaming.set(true);
    this._streamingContent.set('');

    try {
      await this.streamResponse(content);
    } catch (err: any) {
      if (err.name === 'AbortError') return;

      this._error.set({
        message: err.message || 'Failed to get response from assistant',
        retryable: true,
        timestamp: new Date(),
      });
      this._isStreaming.set(false);
      this._activeAgent.set(null);
    }
  }

  cancelStream(): void {
    this.abortController?.abort();
    this.abortController = null;
    this._isStreaming.set(false);
    this._activeAgent.set(null);

    const partial = this._streamingContent();
    if (partial) {
      this._messages.update(msgs => [
        ...msgs,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: partial + '\n\n_(cancelled)_',
          timestamp: new Date(),
          type: 'text' as MessageType,
        },
      ]);
      this._streamingContent.set('');
    }
  }

  async retryLastMessage(): Promise<void> {
    const msgs = this._messages();
    const lastUserMsg = [...msgs].reverse().find(m => m.role === 'user');
    if (lastUserMsg) {
      // Remove the error and retry
      this._error.set(null);
      this._isStreaming.set(true);
      this._streamingContent.set('');
      try {
        await this.streamResponse(lastUserMsg.content);
      } catch (err: any) {
        if (err.name === 'AbortError') return;
        this._error.set({
          message: err.message || 'Retry failed',
          retryable: true,
          timestamp: new Date(),
        });
        this._isStreaming.set(false);
      }
    }
  }

  resetForNewPage(): void {
    this.cancelStream();
    this._messages.set([]);
    this._isStreaming.set(false);
    this._error.set(null);
    this._activeAgent.set(null);
    this._streamingContent.set('');
    this._draftText.set('');
    this.sessionId = crypto.randomUUID();
  }

  restoreMessages(messages: ChatMessage[]): void {
    this._messages.set(messages);
  }

  private async streamResponse(userMessage: string): Promise<void> {
    this.abortController = new AbortController();
    const { signal } = this.abortController;

    const url = `${environment.sidebarApi.baseUrl}${environment.sidebarApi.messageEndpoint}`;

    const body = {
      message: userMessage,
      session_id: this.sessionId,
      page_context: JSON.parse(this.pageContext.toPromptPayload() || '{}'),
    };

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal,
    });

    if (!response.ok) {
      throw new Error(`Server error: ${response.status} ${response.statusText}`);
    }

    if (!response.body) {
      throw new Error('No response body — SSE streaming not supported');
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let accumulated = '';
    let messageType: MessageType = 'text';
    let metadata: Record<string, any> = {};

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;

          const raw = line.slice(6).trim();
          if (!raw || raw === '[DONE]') continue;

          try {
            const event: StreamEvent = JSON.parse(raw);
            this.zone.run(() => this.handleStreamEvent(event, accumulated, messageType, metadata));

            if (event.type === 'text') {
              accumulated += event.data;
              this._streamingContent.set(accumulated);
            } else if (event.type === 'chart') {
              messageType = 'chart';
              metadata = { ...metadata, chartOptions: event.data };
            } else if (event.type === 'handoff') {
              this._activeAgent.set(event.agent ?? 'Sub-agent');
            } else if (event.type === 'done') {
              this._activeAgent.set(null);
            } else if (event.type === 'error') {
              throw new Error(event.data);
            }
          } catch (parseErr: any) {
            // If it's not JSON, treat raw as plain text token
            if (parseErr instanceof SyntaxError) {
              accumulated += raw;
              this.zone.run(() => this._streamingContent.set(accumulated));
            } else {
              throw parseErr;
            }
          }
        }
      }
    } finally {
      reader.releaseLock();
    }

    // Finalize the assistant message
    this.zone.run(() => {
      if (accumulated) {
        this._messages.update(msgs => [
          ...msgs,
          {
            id: crypto.randomUUID(),
            role: 'assistant' as const,
            content: accumulated,
            timestamp: new Date(),
            type: messageType,
            metadata: Object.keys(metadata).length ? metadata : undefined,
          },
        ]);
      }
      this._isStreaming.set(false);
      this._activeAgent.set(null);
      this._streamingContent.set('');
      this.abortController = null;
    });
  }

  private handleStreamEvent(
    event: StreamEvent,
    _accumulated: string,
    _messageType: MessageType,
    _metadata: Record<string, any>
  ): void {
    // Hook point for future extensions (logging, analytics, session writes)
  }
}
