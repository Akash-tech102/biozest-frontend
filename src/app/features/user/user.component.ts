import { Component, OnDestroy, OnInit } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { forkJoin, of, Subscription } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { filter } from 'rxjs/operators';
import { ChatService, IncomingAlert } from '../../core/services/chat.service';
import { AuthService } from '../../core/services/auth.service';
import { UserService } from '../../core/services/user.service';

@Component({
  selector: 'app-user',
  template: `
    <div class="user-module-theme">
      <app-alert-bell
        *ngIf="isOverviewRoute"
        [hasUnread]="hasUnreadMessages"
        [count]="unreadMessageCount"
        (bellClick)="openAlertsModal()">
      </app-alert-bell>

      <div *ngIf="isAlertsModalOpen"
           class="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/40 px-4 backdrop-blur-sm"
           (click)="closeAlertsModal()"
           (keydown.escape)="closeAlertsModal()"
           tabindex="-1"
           role="dialog"
           aria-modal="true"
           aria-labelledby="alerts-modal-title">
        <div class="w-full max-w-sm rounded-2xl border border-slate-100 bg-white p-6 shadow-2xl"
             (click)="$event.stopPropagation()">
          <div class="mb-5 flex items-start justify-between gap-4">
            <div>
              <h2 id="alerts-modal-title" class="text-xl font-bold text-slate-800">Alerts</h2>
              <p class="mt-1 text-sm text-slate-500">Latest message and diet notifications are shown here.</p>
            </div>
            <button type="button"
                    class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition hover:bg-slate-50 hover:text-slate-800 focus:outline-none focus:ring-4 focus:ring-violet-100"
                    (click)="closeAlertsModal()"
                    aria-label="Close alerts">
              <span class="text-2xl leading-none">&times;</span>
            </button>
          </div>

          <div class="max-h-[350px] overflow-y-auto pr-1 space-y-3">
            <div *ngIf="recentAlerts.length === 0" class="rounded-xl border border-slate-100 bg-slate-50 p-4 text-center">
              <div class="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-500">
                <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <p class="mt-2 font-semibold text-slate-800 text-sm">All caught up!</p>
              <p class="text-xs text-slate-400 mt-0.5">No new notifications from your dietitian.</p>
            </div>

            <div *ngFor="let alert of recentAlerts" class="flex gap-3 p-3 rounded-xl border border-slate-100 hover:bg-slate-50 transition duration-200" [ngClass]="alert.type === 'chat' ? 'bg-indigo-50/20' : 'bg-violet-50/20'">
              <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full" [ngClass]="alert.type === 'chat' ? 'bg-indigo-100 text-indigo-600' : 'bg-violet-100 text-violet-600'">
                <!-- Chat SVG -->
                <svg *ngIf="alert.type === 'chat'" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
                <!-- Diet SVG -->
                <svg *ngIf="alert.type !== 'chat'" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <div class="flex-1 min-w-0">
                <div class="flex justify-between items-start gap-1">
                  <h4 class="text-sm font-semibold text-slate-800 truncate">{{ alert.title || (alert.type === 'chat' ? 'New Message' : 'New Diet Plan') }}</h4>
                  <span class="text-[10px] text-slate-400 whitespace-nowrap">{{ formatAlertTime(alert.sentAt) }}</span>
                </div>
                <p class="text-xs text-slate-600 mt-0.5 break-words">{{ alert.message }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <app-shell [navLinks]="links">
        <router-outlet></router-outlet>
      </app-shell>
    </div>
  `
})
export class UserComponent implements OnInit, OnDestroy {
  hasUnreadMessages = false;
  unreadMessageCount = 0;
  modalAlertCount = 0;
  latestAlertMessage = '';
  isAlertsModalOpen = false;
  isOverviewRoute = false;
  currentUserId = '';
  recentAlerts: IncomingAlert[] = [];
  private myDietitianIds = new Set<string>();
  private alertSub?: Subscription;
  private routerSub?: Subscription;

  constructor(
    private chatService: ChatService,
    private router: Router,
    private authService: AuthService,
    private userService: UserService
  ) {}

  links = [
    { label: 'Overview', path: '/user/home', icon: '', iconName: 'overview', mobileLabel: 'Overview' },
    { label: 'Browse Dietitians', path: '/user/dietitians', icon: '', iconName: 'search', mobileLabel: 'Browse' },
    { label: 'My Dietitians', path: '/user/my-dietitians', icon: '', iconName: 'dietitians', mobileLabel: 'Mine' },
    { label: 'Diet Plans', path: '/user/diet-plans', icon: '', iconName: 'plans', mobileLabel: 'Plans' },
    { label: 'Chat', path: '/user/chat', icon: '', iconName: 'chat', mobileLabel: 'Chat' }
  ];

  ngOnInit(): void {
    this.updateOverviewRouteState();
    this.routerSub = this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe(() => this.updateOverviewRouteState());

    this.authService.getProfile().subscribe({
      next: (p: any) => {
        this.currentUserId = (p?.id || '').toString().toLowerCase();
        this.loadDietitianIdsAndMissedAlerts();
      },
      error: () => {
        this.loadDietitianIdsAndMissedAlerts();
      }
    });

    this.chatService.startConnection().catch(() => {});
    this.alertSub = this.chatService.alerts$.subscribe((alert: IncomingAlert) => {
      if (this.router.url.includes('/user/chat') && alert.type === 'chat') return;
      if (!this.isAlertForCurrentUser(alert)) return;
      this.hasUnreadMessages = true;
      this.unreadMessageCount = Math.min(this.unreadMessageCount + 1, 99);
      
      if (alert.type === 'diet') {
        alert.title = 'Diet Plan';
        alert.message = 'Dietitian created new diet';
      } else if (alert.type === 'meal') {
        alert.title = 'Meal Plan';
        alert.message = 'New meal added to your plan!';
      } else {
        alert.title = 'New Message';
        alert.message = alert.message || 'Message by dietitian';
      }

      this.latestAlertMessage = alert.message;
      this.recentAlerts.unshift({ ...alert });
      if (this.recentAlerts.length > 20) {
        this.recentAlerts.pop();
      }
      this.vibrateForAlert();
    });
  }

  ngOnDestroy(): void {
    this.alertSub?.unsubscribe();
    this.routerSub?.unsubscribe();
  }

  openAlertsModal(): void {
    this.modalAlertCount = this.unreadMessageCount;
    this.isAlertsModalOpen = true;
    this.hasUnreadMessages = false;
    this.unreadMessageCount = 0;
  }

  closeAlertsModal(): void {
    this.isAlertsModalOpen = false;
    this.setLastSeenNow();
  }

  private updateOverviewRouteState(): void {
    this.isOverviewRoute = this.router.url.split('?')[0] === '/user/home';
    if (!this.isOverviewRoute) {
      this.closeAlertsModal();
    }
  }

  private vibrateForAlert(): void {
    if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
    navigator.vibrate([120, 80, 120]);
  }

  private isAlertForCurrentUser(alert: IncomingAlert): boolean {
    const receiverId = (alert.receiverId || '').toString().toLowerCase();
    const senderId = (alert.senderId || '').toString().toLowerCase();

    if (receiverId && this.currentUserId && receiverId !== this.currentUserId) {
      return false;
    }

    if (senderId && this.myDietitianIds.size > 0 && !this.myDietitianIds.has(senderId)) {
      return false;
    }

    return true;
  }

  private loadDietitianIdsAndMissedAlerts(): void {
    this.userService.getMyDietitians().pipe(
      catchError(() => of([]))
    ).subscribe((list) => {
      this.myDietitianIds = new Set(
        (list || []).map(d => (d.dietitianId || '').toString().toLowerCase())
      );
      this.syncMissedAlerts();
    });
  }

  private syncMissedAlerts(): void {
    const lastSeenMs = this.getLastSeenMs();

    this.userService.getMyDietitians().pipe(
      catchError(() => of([])),
      map(dietitians => (dietitians || []).filter(d => !!d.dietitianId)),
    ).subscribe((dietitians) => {
      const chatRequests = dietitians.map(d =>
        this.userService.getChatHistory(d.dietitianId).pipe(catchError(() => of([])))
      );

      const plansRequest = this.userService.getDietPlans().pipe(catchError(() => of([])));

      forkJoin({
        chatHistories: chatRequests.length ? forkJoin(chatRequests) : of([]),
        plans: plansRequest
      }).subscribe(({ chatHistories, plans }: any) => {
        let missedChat = 0;
        const tempAlerts: IncomingAlert[] = [];

        for (const history of chatHistories as any[]) {
          for (const msg of (history || [])) {
            const senderId = (msg?.senderId || '').toString().toLowerCase();
            const sentAt = Date.parse(msg?.sentAt || '');
            if (
              Number.isFinite(sentAt) &&
              sentAt > lastSeenMs &&
              this.myDietitianIds.has(senderId)
            ) {
              missedChat++;
              tempAlerts.push({
                type: 'chat',
                title: 'New Message',
                message: msg.content || 'Message by dietitian',
                senderId: msg.senderId,
                receiverId: this.currentUserId,
                sentAt: msg.sentAt || new Date().toISOString()
              });
            }
          }
        }

        let missedDiet = 0;
        for (const plan of (plans || [])) {
          const updatedAt = Date.parse((plan as any)?.updatedAt || (plan as any)?.createdAt || '');
          if (Number.isFinite(updatedAt) && updatedAt > lastSeenMs) {
            missedDiet++;
            tempAlerts.push({
              type: 'diet',
              title: 'Diet Plan',
              message: 'Dietitian created new diet',
              senderId: '',
              receiverId: this.currentUserId,
              sentAt: (plan as any)?.updatedAt || (plan as any)?.createdAt || new Date().toISOString()
            });
          }
        }

        // Sort tempAlerts by sentAt descending
        tempAlerts.sort((a, b) => Date.parse(b.sentAt || '') - Date.parse(a.sentAt || ''));
        this.recentAlerts = tempAlerts.slice(0, 20);

        const totalMissed = Math.min(missedChat + missedDiet, 99);
        if (totalMissed > 0) {
          this.hasUnreadMessages = true;
          this.unreadMessageCount = totalMissed;
          this.latestAlertMessage = missedDiet > 0
            ? 'Dietitian created new diet'
            : 'Message by dietitian';
        }
      });
    });
  }

  formatAlertTime(sentAt: string | undefined): string {
    if (!sentAt) return 'Just now';
    const parsed = Date.parse(sentAt);
    if (!Number.isFinite(parsed)) return 'Just now';
    const diffMs = Date.now() - parsed;
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    return new Date(parsed).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  }

  private getLastSeenKey(): string {
    const user = this.currentUserId || 'anonymous';
    return `biozest_alert_last_seen_${user}`;
  }

  private getLastSeenMs(): number {
    const raw = localStorage.getItem(this.getLastSeenKey());
    const ms = raw ? Number(raw) : 0;
    return Number.isFinite(ms) ? ms : 0;
  }

  private setLastSeenNow(): void {
    localStorage.setItem(this.getLastSeenKey(), Date.now().toString());
  }
}
