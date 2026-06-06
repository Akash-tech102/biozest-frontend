import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-blocked',
  template: `
    <div class="min-h-screen bg-[#0d0d0f] flex items-center justify-center p-6">
      <div class="max-w-md w-full text-center">

        <!-- Icon -->
        <div class="w-24 h-24 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto mb-8">
          <svg class="w-12 h-12 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
                  d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"/>
          </svg>
        </div>

        <!-- Title -->
        <h1 class="text-3xl font-bold text-white mb-3">Account Blocked</h1>
        <p class="text-white/50 text-lg mb-6 leading-relaxed">{{ message }}</p>

        <!-- Reason box -->
        <div *ngIf="reason" class="bg-red-500/10 border border-red-500/20 rounded-2xl p-4 mb-8 text-left">
          <p class="text-xs text-red-400 font-semibold uppercase tracking-wider mb-1">Reason</p>
          <p class="text-white/70 text-sm">{{ reason }}</p>
        </div>

        <!-- Contact info -->
        <p class="text-white/30 text-sm mb-8">
          If you believe this is a mistake, please contact support at
          <a href="mailto:support@biozest.com" class="text-violet-400 hover:text-violet-300">support@biozest.com</a>
        </p>

        <!-- Logout button -->
        <button (click)="logout()"
                class="w-full py-3 bg-[#1a1a22] hover:bg-white/10 border border-white/10 rounded-2xl text-white font-medium transition-all">
          Sign out
        </button>
      </div>
    </div>
  `
})
export class BlockedComponent implements OnInit {
  message = 'Your account has been suspended by the administrator.';
  reason: string | null = null;

  constructor(private authService: AuthService) {}

  ngOnInit(): void {
    this.reason = this.authService.blockReason;
    if (this.reason) {
      // Extract just the reason part if message contains "Reason: ..."
      const match = this.reason.match(/Reason:\s*(.+)/);
      if (match) {
        this.message = 'Your account has been suspended by the administrator.';
        this.reason = match[1];
      } else {
        this.message = this.reason;
        this.reason = null;
      }
    }
  }

  logout(): void {
    this.authService.forceLogout();
  }
}