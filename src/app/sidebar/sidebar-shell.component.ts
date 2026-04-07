import { Component, inject, HostListener } from '@angular/core';
import { SidebarStateService } from '../core/services/sidebar-state.service';
import { SidebarChatService } from '../core/services/sidebar-chat.service';
import { SidebarToggleButtonComponent } from './sidebar-toggle-button.component';
import { SidebarHeaderComponent } from './sidebar-header.component';
import { QuickActionChipsComponent } from './quick-action-chips.component';
import { ChatMessageListComponent } from './chat-message-list.component';
import { ChatInputComponent } from './chat-input.component';

@Component({
  selector: 'app-sidebar-shell',
  standalone: true,
  imports: [
    SidebarToggleButtonComponent,
    SidebarHeaderComponent,
    QuickActionChipsComponent,
    ChatMessageListComponent,
    ChatInputComponent,
  ],
  template: `
    <app-sidebar-toggle-button />

    @if (sidebarState.isOpen()) {
      <div class="sidebar-overlay" (click)="sidebarState.close()"></div>
      <aside class="sidebar-panel">
        <app-sidebar-header />
        <app-quick-action-chips (chipSelected)="onChipSelected($event)" />
        <app-chat-message-list />
        <app-chat-input (messageSent)="onMessageSent($event)" />
      </aside>
    }
  `,
  styles: [`
    .sidebar-overlay {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.2);
      z-index: 999;
    }
    .sidebar-panel {
      position: fixed;
      top: 0;
      right: 0;
      bottom: 0;
      width: 380px;
      max-width: 100vw;
      background: white;
      z-index: 1000;
      display: flex;
      flex-direction: column;
      box-shadow: -4px 0 24px rgba(0, 0, 0, 0.1);
    }
    @media (max-width: 480px) {
      .sidebar-panel {
        width: 100vw;
      }
    }
  `],
})
export class SidebarShellComponent {
  readonly sidebarState = inject(SidebarStateService);
  private readonly chatService = inject(SidebarChatService);

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (this.sidebarState.isOpen()) {
      this.sidebarState.close();
    }
  }

  onChipSelected(prompt: string): void {
    this.chatService.sendMessage(prompt);
  }

  onMessageSent(message: string): void {
    this.chatService.sendMessage(message);
  }
}
