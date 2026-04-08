import { Component, inject } from '@angular/core';
import { TitleCasePipe } from '@angular/common';
import { PageContextService } from '../core/services/page-context.service';
import { SidebarStateService } from '../core/services/sidebar-state.service';
import { SidebarChatService } from '../core/services/sidebar-chat.service';

@Component({
  selector: 'app-sidebar-header',
  standalone: true,
  imports: [TitleCasePipe],
  template: `
    <div class="sidebar-header">
      <div class="sidebar-header__left">
        <div class="sidebar-header__avatar">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 8V4H8"/>
            <rect width="16" height="12" x="4" y="8" rx="2"/>
            <path d="M2 14h2"/><path d="M20 14h2"/>
            <path d="M15 13v2"/><path d="M9 13v2"/>
          </svg>
        </div>
        <div class="sidebar-header__info">
          <h3 class="sidebar-header__title">AI Assistant</h3>
          @if (pageContext.pageName(); as pageName) {
            <span class="sidebar-header__context">
              <span class="sidebar-header__dot"></span>
              {{ pageName | titlecase }}
            </span>
          }
        </div>
      </div>
      <div class="sidebar-header__actions">
        @if (chatService.messages().length) {
          <button
            class="sidebar-header__btn"
            (click)="chatService.resetForNewPage()"
            aria-label="Clear conversation"
            title="Clear conversation"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>
            </svg>
          </button>
        }
        <button
          class="sidebar-header__btn sidebar-header__btn--close"
          (click)="sidebarState.close()"
          aria-label="Close sidebar"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>
    </div>
  `,
  styles: [`
    .sidebar-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 16px 20px;
      border-bottom: 1px solid var(--color-border-light);
      flex-shrink: 0;
      background: var(--color-surface);
    }

    .sidebar-header__left {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .sidebar-header__avatar {
      width: 36px;
      height: 36px;
      border-radius: var(--radius-md);
      background: linear-gradient(135deg, var(--color-primary-light) 0%, var(--color-primary-subtle) 100%);
      color: var(--color-primary);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .sidebar-header__info {
      display: flex;
      flex-direction: column;
      gap: 1px;
    }

    .sidebar-header__title {
      margin: 0;
      font-size: 15px;
      font-weight: 600;
      color: var(--color-text-primary);
      letter-spacing: -0.01em;
    }

    .sidebar-header__context {
      display: flex;
      align-items: center;
      gap: 5px;
      font-size: 12px;
      font-weight: 500;
      color: var(--color-text-tertiary);
    }

    .sidebar-header__dot {
      width: 6px;
      height: 6px;
      border-radius: var(--radius-full);
      background: var(--color-success);
      flex-shrink: 0;
    }

    .sidebar-header__actions {
      display: flex;
      gap: 2px;
    }

    .sidebar-header__btn {
      background: none;
      border: none;
      cursor: pointer;
      color: var(--color-text-tertiary);
      padding: 8px;
      border-radius: var(--radius-md);
      display: flex;
      align-items: center;
      justify-content: center;
      transition:
        background var(--duration-fast) ease,
        color var(--duration-fast) ease,
        transform var(--duration-fast) ease;
    }

    .sidebar-header__btn:hover {
      background: var(--color-surface-sunken);
      color: var(--color-text-secondary);
    }

    .sidebar-header__btn:active {
      transform: scale(0.92);
    }

    .sidebar-header__btn--close:hover {
      background: var(--color-error-bg);
      color: var(--color-error);
    }

    .sidebar-header__btn:focus-visible {
      outline: 2px solid var(--color-primary);
      outline-offset: 1px;
    }
  `],
})
export class SidebarHeaderComponent {
  readonly pageContext = inject(PageContextService);
  readonly sidebarState = inject(SidebarStateService);
  readonly chatService = inject(SidebarChatService);
}
