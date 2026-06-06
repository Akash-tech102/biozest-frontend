import { Component, OnInit } from '@angular/core';
import { UserService } from '../../../core/services/user.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-user-home',
  template: `
    <div class="p-4 md:p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-700 min-h-[calc(100vh-80px)] md:min-h-screen">
      <div class="flex items-center justify-between">
        <h2 class="text-3xl font-bold text-slate-800 tracking-tight">Dashboard Overview</h2>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div class="bg-white rounded-[2rem] p-8 border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] relative overflow-hidden group hover:shadow-[0_8px_30px_rgb(16,185,129,0.1)] transition-shadow duration-300">
          <div class="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-6">
            <svg class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
          </div>
          <div class="text-5xl font-extrabold text-slate-800 mb-2 tracking-tight">
            {{ isLoading ? '—' : activeMemberships }}
          </div>
          <div class="text-slate-500 font-medium">Active Memberships</div>
        </div>

        <div class="bg-white rounded-[2rem] p-8 border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] relative overflow-hidden group hover:shadow-[0_8px_30px_rgb(16,185,129,0.1)] transition-shadow duration-300">
          <div class="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-6">
            <svg class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path></svg>
          </div>
          <div class="text-5xl font-extrabold text-slate-800 mb-2 tracking-tight">
            {{ isLoading ? '—' : dietPlanCount }}
          </div>
          <div class="text-slate-500 font-medium">Diet Plans Received</div>
        </div>

        <div class="bg-white rounded-[2rem] p-8 border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] relative overflow-hidden group hover:shadow-[0_8px_30px_rgb(16,185,129,0.1)] transition-shadow duration-300">
          <div class="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-6">
            <svg class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
          </div>
          <div class="text-5xl font-extrabold text-slate-800 mb-2 tracking-tight">
            {{ isLoading ? '—' : availableDietitians }}
          </div>
          <div class="text-slate-500 font-medium">Available Dietitians</div>
        </div>
      </div>

      <div class="bg-white rounded-[2rem] p-8 border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
        <h3 class="text-2xl font-bold text-slate-800 mb-6">Quick Actions</h3>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
          <a routerLink="/user/dietitians" class="flex flex-col items-center justify-center p-6 bg-slate-50 rounded-3xl border border-transparent hover:border-emerald-200 hover:bg-emerald-50 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 text-center group cursor-pointer">
            <div class="w-16 h-16 rounded-full bg-white text-emerald-600 flex items-center justify-center mb-4 shadow-sm group-hover:scale-110 transition-transform duration-300">
              <svg class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
            </div>
            <span class="font-bold text-slate-700 group-hover:text-emerald-700 transition-colors">Find Dietitian</span>
          </a>

          <a routerLink="/user/diet-plans" class="flex flex-col items-center justify-center p-6 bg-slate-50 rounded-3xl border border-transparent hover:border-emerald-200 hover:bg-emerald-50 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 text-center group cursor-pointer">
            <div class="w-16 h-16 rounded-full bg-white text-emerald-600 flex items-center justify-center mb-4 shadow-sm group-hover:scale-110 transition-transform duration-300">
              <svg class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
            </div>
            <span class="font-bold text-slate-700 group-hover:text-emerald-700 transition-colors">View Plans</span>
          </a>

          <a routerLink="/user/chat" class="flex flex-col items-center justify-center p-6 bg-slate-50 rounded-3xl border border-transparent hover:border-emerald-200 hover:bg-emerald-50 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 text-center group cursor-pointer">
            <div class="w-16 h-16 rounded-full bg-white text-emerald-600 flex items-center justify-center mb-4 shadow-sm group-hover:scale-110 transition-transform duration-300">
              <svg class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"></path></svg>
            </div>
            <span class="font-bold text-slate-700 group-hover:text-emerald-700 transition-colors">Messages</span>
          </a>

          <a routerLink="/user/my-dietitians" class="flex flex-col items-center justify-center p-6 bg-slate-50 rounded-3xl border border-transparent hover:border-emerald-200 hover:bg-emerald-50 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 text-center group cursor-pointer">
            <div class="w-16 h-16 rounded-full bg-white text-emerald-600 flex items-center justify-center mb-4 shadow-sm group-hover:scale-110 transition-transform duration-300">
              <svg class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
            </div>
            <span class="font-bold text-slate-700 group-hover:text-emerald-700 transition-colors">My Dietitians</span>
          </a>
        </div>
      </div>
    </div>
  `
})
export class UserHomeComponent implements OnInit {
  activeMemberships = 0;
  dietPlanCount = 0;
  availableDietitians = 0;
  isLoading = true;

  constructor(
    private userService: UserService,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.userService.getMyDietitians().subscribe({
      next: data => this.activeMemberships = data.length,
      error: () => {}
    });

    this.userService.getDietPlans().subscribe({
      next: data => this.dietPlanCount = data.length,
      error: () => {}
    });

    this.userService.getDietitians().subscribe({
      next: data => {
        this.availableDietitians = data.length;
        this.isLoading = false;
      },
      error: () => { this.isLoading = false; }
    });
  }
}