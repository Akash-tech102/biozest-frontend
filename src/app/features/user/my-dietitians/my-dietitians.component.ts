import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { UserService, MyDietitian } from '../../../core/services/user.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-user-my-dietitians',
  template: `
    <div class="p-6 max-w-7xl mx-auto space-y-6 animate-in fade-in duration-700 bg-gray-50 min-h-screen">
      <h2 class="text-3xl font-bold text-gray-800 tracking-tight">My Dietitians</h2>
      <p class="text-gray-500 text-lg">Manage your active subscriptions and connect with your experts.</p>

      <div *ngIf="isLoading" class="flex justify-center py-20">
        <app-loader></app-loader>
      </div>

      <div *ngIf="!isLoading && dietitians.length === 0"
           class="bg-white rounded-2xl p-12 border border-violet-100 shadow-md flex flex-col items-center justify-center text-center">
        <div class="w-16 h-16 rounded-full bg-violet-50 text-violet-600 flex items-center justify-center mb-4 shadow-inner">
          <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
        </div>
        <p class="text-xl font-bold text-gray-800 mb-2">No active memberships</p>
        <p class="text-gray-500 text-sm">Browse dietitians and purchase a membership to get started.</p>
        <a routerLink="/user/dietitians"
           class="mt-6 px-6 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl font-bold transition-all duration-200 hover:scale-[1.02] hover:shadow-md active:scale-95">
          Browse Dietitians
        </a>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
           *ngIf="!isLoading && dietitians.length > 0">
        <div *ngFor="let d of dietitians"
             class="bg-white rounded-2xl p-6 border border-violet-100 shadow-md hover:-translate-y-1 hover:shadow-lg transition-all duration-200 flex flex-col">

          <div class="flex items-center space-x-4 mb-4">
            <img *ngIf="d.photoUrl" [src]="d.photoUrl"
                 class="w-16 h-16 rounded-full object-cover border-2 border-violet-200 shadow-sm shrink-0"
                 [alt]="d.fullName"/>
            <div *ngIf="!d.photoUrl" class="w-16 h-16 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center font-bold text-white text-lg border-2 border-violet-200 shadow-sm shrink-0 uppercase">
              {{ d.fullName.substring(0, 1) }}
            </div>
            <div>
              <h3 class="text-lg font-bold text-gray-800">{{ d.fullName }}</h3>
              <div class="text-gray-500 text-sm">{{ d.specialization }}</div>
            </div>
          </div>

          <div class="flex items-center justify-between bg-violet-50/50 p-3 rounded-lg mb-6 border border-violet-100">
            <span class="text-gray-500 text-sm">Valid until</span>
            <span class="px-2 py-1 text-xs font-semibold rounded-lg"
                  [ngClass]="isExpired(d) ? 'bg-rose-50 border border-rose-200 text-rose-700' : 'bg-emerald-50 border border-emerald-200 text-emerald-700'">
              {{ d.expiresAt | date:'mediumDate' }}
            </span>
          </div>

          <div class="mt-auto">
            <button (click)="chat(d)"
                    [disabled]="isExpired(d)"
                    class="w-full py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-bold transition-all duration-200 hover:scale-[1.02] hover:shadow-md active:scale-95 flex justify-center items-center disabled:bg-gray-200 disabled:text-gray-500 disabled:hover:scale-100 disabled:hover:shadow-none disabled:cursor-not-allowed">
              <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                      d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"/>
              </svg>
              {{ isExpired(d) ? 'Membership Expired' : 'Chat Now' }}
            </button>
            <a *ngIf="isExpired(d)"
               routerLink="/user/dietitians"
               class="mt-3 w-full py-2.5 rounded-xl border border-violet-200 text-violet-700 font-bold transition-all duration-200 hover:bg-violet-50 flex justify-center items-center">
              Renew Membership
            </a>
          </div>
        </div>
      </div>
    </div>
  `
})
export class UserMyDietitiansComponent implements OnInit {
  dietitians: MyDietitian[] = [];
  isLoading = false;

  constructor(
    private userService: UserService,
    private router: Router,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.isLoading = true;
    this.userService.getMyDietitians().subscribe({
      next: data => {
        this.dietitians = data;
        this.isLoading = false;
      },
      error: () => {
        this.toastr.error('Failed to load your dietitians.', 'Error');
        this.isLoading = false;
      }
    });
  }

  chat(d: MyDietitian): void {
    if (this.isExpired(d)) {
      this.toastr.warning('Renew this membership to chat with this dietitian.', 'Membership expired');
      return;
    }
    this.router.navigate(['/user/chat'], { state: { dietitian: d } });
  }

  isExpired(d: MyDietitian): boolean {
    const expiresAt = new Date(d.expiresAt).getTime();
    return Number.isFinite(expiresAt) && expiresAt <= Date.now();
  }
}
