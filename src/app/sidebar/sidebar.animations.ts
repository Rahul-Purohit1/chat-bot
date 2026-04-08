import { trigger, style, transition, animate } from '@angular/animations';

export const sidebarSlide = trigger('sidebarSlide', [
  transition(':enter', [
    style({ transform: 'translateX(100%)', opacity: 0.5 }),
    animate('300ms cubic-bezier(0.16, 1, 0.3, 1)', style({ transform: 'translateX(0)', opacity: 1 })),
  ]),
  transition(':leave', [
    animate('220ms cubic-bezier(0.45, 0, 0.55, 1)', style({ transform: 'translateX(100%)', opacity: 0.5 })),
  ]),
]);

export const overlayFade = trigger('overlayFade', [
  transition(':enter', [
    style({ opacity: 0 }),
    animate('250ms ease-out', style({ opacity: 1 })),
  ]),
  transition(':leave', [
    animate('180ms ease-in', style({ opacity: 0 })),
  ]),
]);

export const messageSlide = trigger('messageSlide', [
  transition(':enter', [
    style({ opacity: 0, transform: 'translateY(10px) scale(0.97)' }),
    animate('280ms cubic-bezier(0.16, 1, 0.3, 1)', style({ opacity: 1, transform: 'translateY(0) scale(1)' })),
  ]),
]);
