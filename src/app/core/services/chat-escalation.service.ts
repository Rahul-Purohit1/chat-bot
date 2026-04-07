import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { SidebarChatService } from './sidebar-chat.service';
import { PageContextService } from './page-context.service';
import { SidebarStateService } from './sidebar-state.service';

@Injectable({ providedIn: 'root' })
export class ChatEscalationService {
  private readonly router = inject(Router);
  private readonly chatService = inject(SidebarChatService);
  private readonly pageContext = inject(PageContextService);
  private readonly sidebarState = inject(SidebarStateService);

  escalateToFullChat(): void {
    const sessionId = this.chatService.currentSessionId;
    const context = this.pageContext.context();

    this.sidebarState.close();

    this.router.navigate(['/chat'], {
      queryParams: {
        escalatedFrom: sessionId,
        sourcePage: context?.page ?? '',
      },
    });
  }
}
