import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-full-chat',
  standalone: true,
  template: `
    <div class="page">
      <div class="page__header">
        <h1 class="page__title">Full Chat</h1>
        @if (escalatedSessionId) {
          <p class="page__subtitle">Continued from sidebar session</p>
        }
      </div>

      <div class="chat-container">
        <div class="chat-empty">
          <div class="chat-empty__visual">
            <div class="chat-empty__orb"></div>
            <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="url(#chatGrad)" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
              <defs>
                <linearGradient id="chatGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#6366f1"/>
                  <stop offset="100%" stop-color="#a78bfa"/>
                </linearGradient>
              </defs>
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
            </svg>
          </div>
          <h2 class="chat-empty__title">Full Chat Interface</h2>
          <p class="chat-empty__desc">
            This page receives escalated sidebar conversations for a full-screen chat experience.
            Session handoff is seamless via query parameters.
          </p>
          @if (escalatedSessionId) {
            <div class="session-info">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="15 10 20 15 15 20"/><path d="M4 4v7a4 4 0 0 0 4 4h12"/>
              </svg>
              Session: {{ escalatedSessionId }}
            </div>
          }
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page {
      padding: 32px;
      max-width: 900px;
      margin: 0 auto;
      min-height: calc(100vh - 56px);
      display: flex;
      flex-direction: column;
    }

    .page__header { margin-bottom: 24px; }

    .page__title {
      font-size: 24px;
      font-weight: 700;
      letter-spacing: -0.03em;
      color: var(--color-text-primary);
    }

    .page__subtitle {
      color: var(--color-text-tertiary);
      margin-top: 4px;
      font-size: 14px;
    }

    .chat-container {
      flex: 1;
      background: var(--color-surface);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-lg);
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 400px;
    }

    .chat-empty {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      padding: 48px 32px;
      gap: 16px;
    }

    .chat-empty__visual {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 8px;
    }

    .chat-empty__orb {
      position: absolute;
      width: 100px;
      height: 100px;
      border-radius: var(--radius-full);
      background: radial-gradient(circle, rgba(99, 102, 241, 0.12) 0%, transparent 70%);
      animation: orbFloat 5s ease-in-out infinite;
    }

    @keyframes orbFloat {
      0%, 100% { transform: scale(1); opacity: 0.6; }
      50% { transform: scale(1.15); opacity: 1; }
    }

    .chat-empty__title {
      font-size: 20px;
      font-weight: 600;
      color: var(--color-text-primary);
      letter-spacing: -0.02em;
    }

    .chat-empty__desc {
      font-size: 14px;
      color: var(--color-text-tertiary);
      max-width: 400px;
      line-height: 1.6;
    }

    .session-info {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      margin-top: 8px;
      padding: 8px 16px;
      background: var(--color-primary-light);
      border-radius: var(--radius-md);
      font-size: 13px;
      font-weight: 500;
      color: var(--color-primary);
      font-family: var(--font-mono);
    }

    @media (max-width: 768px) {
      .page { padding: 20px; }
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
