import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-alert-bell',
  template: `
    <div class="fixed right-4 bottom-[5.75rem] z-50 pointer-events-none sm:top-5 sm:right-5 sm:bottom-auto">
      <button type="button"
              (click)="bellClick.emit()"
              class="pointer-events-auto relative h-11 w-11 sm:h-12 sm:w-12 rounded-full bg-white text-slate-700 border border-slate-200 shadow-lg shadow-slate-900/10 flex items-center justify-center transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl focus:outline-none focus:ring-4 focus:ring-red-200"
              [class.text-red-600]="hasUnread"
              [class.border-red-200]="hasUnread"
              aria-label="Open chat alerts">
        <span *ngIf="hasUnread"
              class="absolute inset-0 rounded-full bg-red-400/20 animate-ping"></span>
        <svg class="relative h-5 w-5 sm:h-6 sm:w-6"
             [class.alert-bell-vibrate]="hasUnread"
             viewBox="0 0 448 512"
             fill="currentColor"
             aria-hidden="true">
          <path d="M224 512a64 64 0 0 0 64-64H160a64 64 0 0 0 64 64zm215.4-149.7c-19.3-20.8-55.5-52.7-55.5-154.3 0-77.7-54.5-139.9-127.9-155.2V32a32 32 0 1 0-64 0v20.8C118.6 68.1 64.1 130.3 64.1 208c0 101.6-36.2 133.5-55.5 154.3A31.8 31.8 0 0 0 0 384c.1 16.4 13 32 32.1 32h383.8c19.1 0 32-15.6 32.1-32a31.8 31.8 0 0 0-8.6-21.7z"/>
        </svg>
        <span *ngIf="hasUnread"
              class="absolute top-1.5 right-1.5 h-3 w-3 rounded-full bg-red-500 border-2 border-white shadow-sm"></span>
        <span *ngIf="count > 0"
              class="absolute -bottom-1 -right-1 min-w-[1.15rem] h-[1.15rem] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center border-2 border-white">
          {{ count > 9 ? '9+' : count }}
        </span>
      </button>
    </div>
  `,
  styles: [`
    @keyframes alertBellVibrate {
      0%, 100% { transform: rotate(0deg); }
      10% { transform: rotate(14deg); }
      20% { transform: rotate(-12deg); }
      30% { transform: rotate(10deg); }
      40% { transform: rotate(-8deg); }
      50% { transform: rotate(6deg); }
      60% { transform: rotate(-4deg); }
      70% { transform: rotate(2deg); }
    }

    .alert-bell-vibrate {
      transform-origin: 50% 12%;
      animation: alertBellVibrate 0.82s ease-in-out infinite;
    }
  `]
})
export class AlertBellComponent {
  @Input() count = 0;
  @Input() hasUnread = false;
  @Output() bellClick = new EventEmitter<void>();
}
