import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-full-chat',
  standalone: true,
  template: `
    <div class="page">
      <h1>Full Chat</h1>
      @if (escalatedSessionId) {
        <p class="page__subtitle">Continued from sidebar session: {{ escalatedSessionId }}</p>
      }
      <div class="chat-placeholder">
        <p>Full chat interface — to be integrated with the main chat system.</p>
        <p>This page receives the escalated sidebar session ID via query params, enabling seamless conversation handoff.</p>
      </div>
    </div>
  `,
  styles: [`
    .page { padding: 24px; }
    .page__subtitle { color: #6b7280; margin-top: 4px; font-size: 14px; }
    .chat-placeholder {
      margin-top: 24px;
      padding: 32px;
      background: #f9fafb;
      border: 1px solid #e5e7eb;
      border-radius: 8px;
      color: #6b7280;
      line-height: 1.6;
    }
  `],
})
export class FullChatComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  escalatedSessionId: string | null = null;

  ngOnInit(): void {
    this.escalatedSessionId = this.route.snapshot.queryParamMap.get('escalatedFrom');
  }
}
