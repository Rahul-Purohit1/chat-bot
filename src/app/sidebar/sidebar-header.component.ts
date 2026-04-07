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
      <div class="sidebar-header__info">
        <h3 class="sidebar-header__title">Assistant</h3>
        <span class="sidebar-header__context">{{ pageContext.pageName() | titlecase }}</span>
      </div>
      <div class="sidebar-header__actions">
        @if (chatService.messages().length) {
          <button
            class="sidebar-header__btn"
            (click)="chatService.resetForNewPage()"
            aria-label="Clear conversation"
            title="Clear conversation"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>
            </svg>
          </button>
        }
        <button
          class="sidebar-header__btn"
          (click)="sidebarState.close()"
          aria-label="Close sidebar"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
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
      padding: 14px 16px;
      border-bottom: 1px solid #e5e7eb;
      flex-shrink: 0;
    }
    .sidebar-header__title {
      margin: 0;
      font-size: 16px;
      font-weight: 600;
      color: #111827;
    }
    .sidebar-header__context {
      font-size: 12px;
      color: #6b7280;
    }
    .sidebar-header__actions {
      display: flex;
      gap: 4px;
    }
    .sidebar-header__btn {
      background: none;
      border: none;
      cursor: pointer;
      color: #6b7280;
      padding: 6px;
      border-radius: 6px;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: background 0.15s, color 0.15s;
    }
    .sidebar-header__btn:hover {
      background: #f3f4f6;
      color: #111827;
    }
    .sidebar-header__btn:focus-visible {
      outline: 2px solid #4f46e5;
      outline-offset: 1px;
    }
  `],
})
export class SidebarHeaderComponent {
  readonly pageContext = inject(PageContextService);
  readonly sidebarState = inject(SidebarStateService);
  readonly chatService = inject(SidebarChatService);
}
