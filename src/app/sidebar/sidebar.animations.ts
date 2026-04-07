import { trigger, state, style, transition, animate, query, animateChild, group } from '@angular/animations';

export const sidebarSlide = trigger('sidebarSlide', [
  transition(':enter', [
    style({ transform: 'translateX(100%)' }),
    animate('250ms ease-out', style({ transform: 'translateX(0)' })),
  ]),
  transition(':leave', [
    animate('200ms ease-in', style({ transform: 'translateX(100%)' })),
  ]),
]);

export const overlayFade = trigger('overlayFade', [
  transition(':enter', [
    style({ opacity: 0 }),
    animate('200ms ease-out', style({ opacity: 1 })),
  ]),
  transition(':leave', [
    animate('150ms ease-in', style({ opacity: 0 })),
  ]),
]);

export const messageSlide = trigger('messageSlide', [
  transition(':enter', [
    style({ opacity: 0, transform: 'translateY(8px)' }),
    animate('200ms ease-out', style({ opacity: 1, transform: 'translateY(0)' })),
  ]),
]);
