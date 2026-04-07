import { Component, inject } from '@angular/core';
import { TitleCasePipe } from '@angular/common';
import { PageContextService } from '../core/services/page-context.service';
import { SidebarStateService } from '../core/services/sidebar-state.service';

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
      <button class="sidebar-header__close" (click)="sidebarState.close()" aria-label="Close sidebar">✕</button>
    </div>
  `,
  styles: [`
    .sidebar-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 16px;
      border-bottom: 1px solid #e5e7eb;
    }
    .sidebar-header__title {
      margin: 0;
      font-size: 16px;
      font-weight: 600;
    }
    .sidebar-header__context {
      font-size: 12px;
      color: #6b7280;
    }
    .sidebar-header__close {
      background: none;
      border: none;
      font-size: 18px;
      cursor: pointer;
      color: #6b7280;
      padding: 4px 8px;
      border-radius: 4px;
    }
    .sidebar-header__close:hover {
      background: #f3f4f6;
    }
  `],
})
export class SidebarHeaderComponent {
  readonly pageContext = inject(PageContextService);
  readonly sidebarState = inject(SidebarStateService);
}
