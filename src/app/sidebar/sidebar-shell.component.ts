import { Component, inject, HostListener, OnInit, DestroyRef } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';
import { SidebarStateService } from '../core/services/sidebar-state.service';
import { SidebarChatService } from '../core/services/sidebar-chat.service';
import { SidebarToggleButtonComponent } from './sidebar-toggle-button.component';
import { SidebarHeaderComponent } from './sidebar-header.component';
import { QuickActionChipsComponent } from './quick-action-chips.component';
import { ChatMessageListComponent } from './chat-message-list.component';
import { ChatInputComponent } from './chat-input.component';
import { OpenInFullChatButtonComponent } from './open-in-full-chat-button.component';
import { sidebarSlide, overlayFade } from './sidebar.animations';

@Component({
  selector: 'app-sidebar-shell',
  standalone: true,
  imports: [
    SidebarToggleButtonComponent,
    SidebarHeaderComponent,
    QuickActionChipsComponent,
    ChatMessageListComponent,
    ChatInputComponent,
    OpenInFullChatButtonComponent,
  ],
  animations: [sidebarSlide, overlayFade],
  template: `
    <app-sidebar-toggle-button />

    @if (sidebarState.isOpen()) {
      <div
        class="sidebar-overlay"
        @overlayFade
        (click)="sidebarState.close()"
        aria-hidden="true"
      ></div>
      <aside
        class="sidebar-panel"
        @sidebarSlide
        role="complementary"
        aria-label="AI Assistant sidebar"
        #sidebarPanel
      >
        <div class="sidebar-panel__inner">
          <app-sidebar-header />
          <app-quick-action-chips (chipSelected)="onChipSelected($event)" />
          <app-chat-message-list />
          <app-chat-input
            (messageSent)="onMessageSent($event)"
            #chatInputRef
          />
          <app-open-in-full-chat-button />
        </div>
      </aside>
    }
  `,
  styles: [`
    .sidebar-overlay {
      position: fixed;
      inset: 0;
      background: rgba(15, 23, 42, 0.2);
      backdrop-filter: blur(4px);
      -webkit-backdrop-filter: blur(4px);
      z-index: 999;
    }

    .sidebar-panel {
      position: fixed;
      top: 0;
      right: 0;
      bottom: 0;
      width: 400px;
      max-width: 100vw;
      z-index: 1000;
      display: flex;
      flex-direction: column;
    }

    .sidebar-panel__inner {
      display: flex;
      flex-direction: column;
      height: 100%;
      background: var(--color-surface);
      border-left: 1px solid var(--color-border-light);
      box-shadow: var(--shadow-sidebar);
    }

    @media (max-width: 768px) {
      .sidebar-panel {
        width: 100vw;
      }
      .sidebar-panel__inner {
        border-left: none;
      }
    }

    @media (min-width: 769px) and (max-width: 1024px) {
      .sidebar-panel {
        width: 380px;
      }
    }
  `],
})
export class SidebarShellComponent implements OnInit {
  readonly sidebarState = inject(SidebarStateService);
  private readonly chatService = inject(SidebarChatService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    this.router.events.pipe(
      filter(e => e instanceof NavigationEnd),
      takeUntilDestroyed(this.destroyRef),
    ).subscribe(() => {
      this.chatService.resetForNewPage();
    });
  }

  @HostListener('document:keydown', ['$event'])
  onKeydown(event: KeyboardEvent): void {
    // Escape closes sidebar
    if (event.key === 'Escape' && this.sidebarState.isOpen()) {
      this.sidebarState.close();
      return;
    }

    // Ctrl+. toggles sidebar
    if (event.ctrlKey && event.key === '.') {
      event.preventDefault();
      this.sidebarState.toggle();
      return;
    }

    // Ctrl+Shift+. focuses input
    if (event.ctrlKey && event.shiftKey && event.key === '>') {
      event.preventDefault();
      if (!this.sidebarState.isOpen()) {
        this.sidebarState.open();
      }
    }
  }

  onChipSelected(prompt: string): void {
    this.chatService.sendMessage(prompt);
  }

  onMessageSent(message: string): void {
    this.chatService.sendMessage(message);
  }
}
