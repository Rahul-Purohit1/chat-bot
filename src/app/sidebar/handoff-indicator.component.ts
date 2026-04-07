import { Component, input } from '@angular/core';

@Component({
  selector: 'app-handoff-indicator',
  standalone: true,
  template: `
    @if (visible()) {
      <div class="handoff-indicator">
        <span class="handoff-indicator__icon">🔄</span>
        <span class="handoff-indicator__text">{{ agentName() }}</span>
      </div>
    }
  `,
  styles: [`
    .handoff-indicator {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 16px;
      background: #fef3c7;
      border-radius: 8px;
      font-size: 13px;
      color: #92400e;
      margin: 4px 16px;
    }
  `],
})
export class HandoffIndicatorComponent {
  readonly visible = input(false);
  readonly agentName = input('Consulting agent...');
}
