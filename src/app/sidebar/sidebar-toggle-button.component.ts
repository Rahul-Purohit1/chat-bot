import { Component, inject } from '@angular/core';
import { SidebarStateService } from '../core/services/sidebar-state.service';

@Component({
  selector: 'app-sidebar-toggle-button',
  standalone: true,
  template: `
    <button
      class="sidebar-toggle-fab"
      (click)="sidebarState.toggle()"
      [attr.aria-label]="sidebarState.isOpen() ? 'Close sidebar assistant' : 'Open sidebar assistant'"
      [attr.aria-expanded]="sidebarState.isOpen()"
    >
      @if (sidebarState.isOpen()) {
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
          <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
        </svg>
      } @else {
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
        </svg>
      }
    </button>
  `,
  styles: [`
    .sidebar-toggle-fab {
      position: fixed;
      bottom: 24px;
      right: 24px;
      z-index: 1001;
      width: 52px;
      height: 52px;
      border-radius: 50%;
      border: none;
      background: #4f46e5;
      color: white;
      cursor: pointer;
      box-shadow: 0 4px 14px rgba(79, 70, 229, 0.4);
      display: flex;
      align-items: center;
      justify-content: center;
      transition: background 0.2s, transform 0.2s, box-shadow 0.2s;
    }
    .sidebar-toggle-fab:hover {
      background: #4338ca;
      transform: scale(1.05);
      box-shadow: 0 6px 20px rgba(79, 70, 229, 0.5);
    }
    .sidebar-toggle-fab:active {
      transform: scale(0.95);
    }
    .sidebar-toggle-fab:focus-visible {
      outline: 2px solid #4f46e5;
      outline-offset: 3px;
    }
  `],
})
export class SidebarToggleButtonComponent {
  readonly sidebarState = inject(SidebarStateService);
}
