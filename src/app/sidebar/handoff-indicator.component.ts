import { Component, input } from '@angular/core';

@Component({
  selector: 'app-handoff-indicator',
  standalone: true,
  template: `
    @if (visible()) {
      <div class="handoff-indicator" role="status">
        <div class="handoff-indicator__spinner"></div>
        <span class="handoff-indicator__text">{{ agentName() }}</span>
      </div>
    }
  `,
  styles: [`
    .handoff-indicator {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 14px;
      background: var(--color-warning-bg);
      border: 1px solid #fde68a;
      border-radius: var(--radius-md);
      font-size: 13px;
      font-weight: 500;
      color: #92400e;
    }

    .handoff-indicator__spinner {
      width: 16px;
      height: 16px;
      border: 2px solid #fde68a;
      border-top-color: #f59e0b;
      border-radius: var(--radius-full);
      animation: handoffSpin 0.8s linear infinite;
      flex-shrink: 0;
    }

    @keyframes handoffSpin {
      to { transform: rotate(360deg); }
    }
  `],
})
export class HandoffIndicatorComponent {
  readonly visible = input(false);
  readonly agentName = input('Consulting agent...');
}
