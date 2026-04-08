import { Component, inject } from '@angular/core';
import { SidebarStateService } from '../core/services/sidebar-state.service';

@Component({
  selector: 'app-sidebar-toggle-button',
  standalone: true,
  template: `
    @if (!sidebarState.isOpen()) {
      <button
        class="sidebar-toggle-fab"
        (click)="sidebarState.open()"
        aria-label="Open sidebar assistant"
        aria-expanded="false"
      >
        <div class="sidebar-toggle-fab__icon">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
          </svg>
        </div>
        <span class="sidebar-toggle-fab__pulse"></span>
      </button>
    }
  `,
  styles: [`
    .sidebar-toggle-fab {
      position: fixed;
      bottom: 24px;
      right: 24px;
      z-index: 1001;
      width: 56px;
      height: 56px;
      border-radius: var(--radius-xl);
      border: none;
      background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
      color: white;
      cursor: pointer;
      box-shadow:
        0 4px 12px rgba(99, 102, 241, 0.35),
        0 1px 3px rgba(0, 0, 0, 0.08),
        inset 0 1px 0 rgba(255, 255, 255, 0.15);
      display: flex;
      align-items: center;
      justify-content: center;
      transition:
        transform 300ms var(--ease-out),
        box-shadow 300ms var(--ease-out);
      overflow: visible;
    }

    .sidebar-toggle-fab__icon {
      display: flex;
      align-items: center;
      justify-content: center;
      transition: transform 300ms var(--ease-out);
    }

    .sidebar-toggle-fab:hover {
      transform: translateY(-2px) scale(1.04);
      box-shadow:
        0 8px 24px rgba(99, 102, 241, 0.4),
        0 2px 6px rgba(0, 0, 0, 0.08),
        inset 0 1px 0 rgba(255, 255, 255, 0.2);
    }

    .sidebar-toggle-fab:hover .sidebar-toggle-fab__icon {
      transform: scale(1.08);
    }

    .sidebar-toggle-fab:active {
      transform: translateY(0) scale(0.97);
      box-shadow:
        0 2px 8px rgba(99, 102, 241, 0.3),
        0 1px 2px rgba(0, 0, 0, 0.06);
    }

    .sidebar-toggle-fab:focus-visible {
      outline: 2px solid var(--color-primary);
      outline-offset: 4px;
    }

    .sidebar-toggle-fab__pulse {
      position: absolute;
      inset: -3px;
      border-radius: inherit;
      border: 2px solid rgba(99, 102, 241, 0.3);
      animation: fabPulse 3s ease-in-out infinite;
      pointer-events: none;
    }

    @keyframes fabPulse {
      0%, 100% { transform: scale(1); opacity: 0.6; }
      50% { transform: scale(1.08); opacity: 0; }
    }

    @media (max-width: 768px) {
      .sidebar-toggle-fab {
        bottom: 16px;
        right: 16px;
        width: 52px;
        height: 52px;
      }
    }
  `],
})
export class SidebarToggleButtonComponent {
  readonly sidebarState = inject(SidebarStateService);
}
