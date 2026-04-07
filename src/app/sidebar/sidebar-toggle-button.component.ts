import { Component, inject } from '@angular/core';
import { SidebarStateService } from '../core/services/sidebar-state.service';

@Component({
  selector: 'app-sidebar-toggle-button',
  standalone: true,
  template: `
    <button class="sidebar-toggle-fab" (click)="sidebarState.toggle()" aria-label="Toggle sidebar assistant">
      @if (sidebarState.isOpen()) {
        <span>✕</span>
      } @else {
        <span>💬</span>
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
      font-size: 22px;
      cursor: pointer;
      box-shadow: 0 4px 12px rgba(0,0,0,0.2);
      display: flex;
      align-items: center;
      justify-content: center;
      transition: background 0.2s;
    }
    .sidebar-toggle-fab:hover {
      background: #4338ca;
    }
  `],
})
export class SidebarToggleButtonComponent {
  readonly sidebarState = inject(SidebarStateService);
}
