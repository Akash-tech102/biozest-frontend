import { Component, OnInit, OnDestroy, AfterViewChecked } from '@angular/core';
import { DietitianService, DietitianProfile } from '../../../core/services/dietitian.service';
import { ToastrService } from 'ngx-toastr';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-dietitian-dashboard',
  template: `
    <div class="p-6 max-w-7xl mx-auto space-y-8 min-h-screen text-slate-100">

      <!-- Loading Spinner -->
      <div *ngIf="isLoading" class="flex justify-center items-center py-40">
        <div class="relative flex items-center justify-center">
          <div class="w-16 h-16 border-4 border-violet-500/20 border-t-violet-500 rounded-full animate-spin"></div>
          <div class="absolute w-8 h-8 border-4 border-fuchsia-500/20 border-t-fuchsia-500 rounded-full animate-spin animate-duration-1000"></div>
        </div>
      </div>

      <ng-container *ngIf="!isLoading && profile">

        <!-- Profile Card -->
        <div class="bg-[#1a1a22] rounded-3xl p-8 border border-white/5 shadow-2xl flex flex-col md:flex-row items-center text-center md:text-left gap-6">
          <div class="relative flex-shrink-0">
            <img *ngIf="profile.realtimePhotoUrl"
                 [src]="profile.realtimePhotoUrl"
                 class="w-24 h-24 rounded-full object-cover border-2 border-violet-500/30 shadow-lg" alt="photo">
            <div *ngIf="!profile.realtimePhotoUrl"
                 class="w-24 h-24 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center font-bold text-3xl shadow-lg shadow-violet-500/30 text-white">
              {{ initials }}
            </div>
            <div class="absolute bottom-0 right-0 w-6 h-6 bg-emerald-500 rounded-full border-2 border-[#1a1a22] flex items-center justify-center text-white">
              <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"></path>
              </svg>
            </div>
          </div>

          <div class="flex-1">
            <div class="flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div>
                <h2 class="text-3xl font-bold text-white tracking-tight">{{ profile.fullName }}</h2>
                <p class="text-violet-400 mt-1 font-medium">{{ profile.specialization }}</p>
                <p class="text-white/50 mt-2 text-sm">{{ profile.email }}</p>
              </div>
              <div class="flex flex-col gap-2">
                <div class="px-4 py-2 bg-white/5 rounded-xl border border-white/10 text-sm text-white/70">
                  Member since: <span class="text-white font-medium">{{ formatDate(profile.createdAt) }}</span>
                </div>
                <div class="px-4 py-2 bg-violet-500/10 rounded-xl border border-violet-500/20 text-sm text-center">
                  Weekly fee: <span class="text-violet-300 font-bold">₹{{ profile.weeklyPrice }}/week</span>
                </div>
              </div>
            </div>
            <p *ngIf="profile.bio" class="mt-4 text-white/60 text-sm leading-relaxed max-w-xl">{{ profile.bio }}</p>
            <p *ngIf="!profile.bio" class="mt-4 text-white/30 text-sm italic">No bio yet. Go to My Profile to add one.</p>
          </div>
        </div>

        <!-- Warning if weeklyPrice is 0 -->
        <div *ngIf="profile.weeklyPrice === 0"
             class="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-5 flex items-center gap-4">
          <svg class="w-8 h-8 text-amber-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
          </svg>
          <div class="flex-1">
            <p class="text-amber-300 font-semibold">Weekly fee is ₹0</p>
            <p class="text-amber-200/60 text-sm mt-0.5">Users cannot subscribe until you set a fee.</p>
          </div>
          <a routerLink="/dietitian/profile"
             class="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-sm font-semibold transition-colors flex-shrink-0">
            Set Fee
          </a>
        </div>

        <!-- Analytics and Performance Charts Section -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6" *ngIf="stats && stats.clientCompliance && stats.clientCompliance.length > 0">
          
          <!-- Compliance Bar Chart (2/3 width) -->
          <div class="bg-slate-900/40 backdrop-blur-md rounded-2xl p-6 border border-white/5 shadow-2xl lg:col-span-2">
            <div class="flex items-center justify-between mb-6">
              <div>
                <h3 class="text-lg font-bold text-white">Client Compliance %</h3>
                <p class="text-xs text-slate-400">Comparing meal plan following rate across all active clients.</p>
              </div>
              <span class="text-xs font-semibold px-2.5 py-1 bg-violet-500/10 text-violet-400 rounded-lg">Bar Chart</span>
            </div>
            <div class="relative h-[300px]">
              <canvas id="complianceChart"></canvas>
            </div>
          </div>

          <!-- Doughnut Chart per client (1/3 width) -->
          <div class="bg-slate-900/40 backdrop-blur-md rounded-2xl p-6 border border-white/5 shadow-2xl flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between mb-4">
                <div>
                  <h3 class="text-lg font-bold text-white">Client Meal Status</h3>
                  <p class="text-xs text-slate-400">Done vs Skipped vs Pending tracker.</p>
                </div>
                <span class="text-xs font-semibold px-2.5 py-1 bg-fuchsia-500/10 text-fuchsia-400 rounded-lg">Doughnut</span>
              </div>

              <!-- Interactive Client Selector -->
              <div class="mb-6">
                <label for="clientSelect" class="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Select Active Client</label>
                <div class="relative">
                  <select id="clientSelect" 
                          [(ngModel)]="selectedClientUserId" 
                          (change)="onClientChange()"
                          class="w-full bg-[#1e1e28] text-white px-4 py-3 rounded-xl border border-white/10 focus:outline-none focus:border-violet-500 transition-colors text-sm font-medium cursor-pointer appearance-none">
                    <option *ngFor="let client of stats.clientCompliance" [value]="client.userId">
                      {{ client.fullName }}
                    </option>
                  </select>
                  <div class="absolute inset-y-0 right-0 flex items-center px-4 pointer-events-none text-slate-400">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path></svg>
                  </div>
                </div>
              </div>
            </div>

            <!-- Meal Status Doughnut Chart Canvas -->
            <div class="relative h-[200px] flex items-center justify-center">
              <canvas id="mealPieChart"></canvas>
            </div>

            <!-- Dynamic Legend details -->
            <div class="grid grid-cols-3 gap-2 text-center text-[10px] font-bold tracking-wide uppercase mt-4 text-slate-400">
              <div class="px-2 py-1.5 bg-emerald-500/5 border border-emerald-500/15 rounded-lg">
                <div class="text-emerald-400 font-extrabold text-sm">{{ activeClientStats?.doneMeals || 0 }}</div>
                Done
              </div>
              <div class="px-2 py-1.5 bg-rose-500/5 border border-rose-500/15 rounded-lg">
                <div class="text-rose-400 font-extrabold text-sm">{{ activeClientStats?.skippedMeals || 0 }}</div>
                Skipped
              </div>
              <div class="px-2 py-1.5 bg-amber-500/5 border border-amber-500/15 rounded-lg">
                <div class="text-amber-400 font-extrabold text-sm">{{ activeClientStats?.pendingMeals || 0 }}</div>
                Pending
              </div>
            </div>
          </div>

        </div>

        <!-- Fallback if no active clients yet to show graphs -->
        <div class="bg-slate-900/40 rounded-2xl p-8 border border-white/5 shadow-xl text-center flex flex-col items-center justify-center" 
             *ngIf="!stats || !stats.clientCompliance || stats.clientCompliance.length === 0">
          <div class="w-16 h-16 rounded-full bg-white/5 text-slate-400 flex items-center justify-center mb-4">
            <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path></svg>
          </div>
          <h4 class="text-lg font-bold text-white mb-2">No Subscription Performance Data Yet</h4>
          <p class="text-sm text-slate-400 max-w-md">Once clients subscribe to your weekly premium packages, their daily plan compliance charts and statistics will display here automatically.</p>
        </div>

        <!-- Cards Layout -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">

          <!-- My Profile link -->
          <a routerLink="/dietitian/profile"
             class="bg-[#1a1a22] rounded-2xl p-6 border border-white/5 shadow-xl flex flex-col items-center justify-center text-center min-h-[200px] hover:border-violet-500/30 transition-colors cursor-pointer group">
            <div class="w-12 h-12 rounded-full bg-violet-500/10 group-hover:bg-violet-500/20 flex items-center justify-center mb-4 text-violet-400 transition-colors">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
              </svg>
            </div>
            <h3 class="text-xl font-semibold text-white mb-2">My Profile</h3>
            <p class="text-white/50 text-sm">Update bio, specialization & fees</p>
          </a>

          <!-- Send Diet Plan -->
          <a routerLink="/dietitian/create-diet"
             class="bg-[#1a1a22] rounded-2xl p-6 border border-white/5 shadow-xl flex flex-col items-center justify-center text-center min-h-[200px] hover:border-violet-500/30 transition-colors cursor-pointer group">
            <div class="w-12 h-12 rounded-full bg-violet-500/10 group-hover:bg-violet-500/20 flex items-center justify-center mb-4 text-violet-400 transition-colors">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
              </svg>
            </div>
            <h3 class="text-xl font-semibold text-white mb-2">Send Diet Plan</h3>
            <p class="text-white/50 text-sm">Create and assign meals</p>
          </a>

          <!-- Chat -->
          <a routerLink="/dietitian/chat"
             class="bg-[#1a1a22] rounded-2xl p-6 border border-white/5 shadow-xl flex flex-col items-center justify-center text-center min-h-[200px] hover:border-[#10b981]/30 transition-colors cursor-pointer group">
            <div class="w-12 h-12 rounded-full bg-[#10b981]/10 group-hover:bg-[#10b981]/20 flex items-center justify-center mb-4 text-[#10b981] transition-colors">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                      d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"/>
              </svg>
            </div>
            <h3 class="text-xl font-semibold text-white mb-2">Chat</h3>
            <p class="text-white/50 text-sm">Message your clients</p>
          </a>

        </div>

      </ng-container>
    </div>
  `
})
export class DietitianDashboardComponent implements OnInit, OnDestroy, AfterViewChecked {
  profile: DietitianProfile | null = null;
  stats: any = null;
  isLoading = true;
  initials = '';
  chartInstances: any[] = [];
  shouldInitCharts = false;

  // Selected client for doughnut chart
  selectedClientUserId = '';
  activeClientStats: any = null;

  constructor(
    private dietitianService: DietitianService,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.loadAllData();
  }

  ngOnDestroy(): void {
    this.destroyAllCharts();
  }

  ngAfterViewChecked(): void {
    if (this.shouldInitCharts) {
      this.shouldInitCharts = false;
      this.initCharts();
    }
  }

  loadAllData(): void {
    this.isLoading = true;
    this.destroyAllCharts();

    // 1. Fetch Profile
    this.dietitianService.getProfile().subscribe({
      next: (profileData) => {
        this.profile = profileData;
        this.initials = profileData.fullName
          .split(' ')
          .map((w: string) => w[0])
          .join('')
          .substring(0, 2)
          .toUpperCase();

        // 2. Fetch Stats
        this.dietitianService.getStats().subscribe({
          next: (statsData) => {
            this.stats = statsData;
            
            // Set initial client selection
            if (this.stats && this.stats.clientCompliance && this.stats.clientCompliance.length > 0) {
              this.selectedClientUserId = this.stats.clientCompliance[0].userId;
              this.activeClientStats = this.stats.clientCompliance[0];
            }

            this.isLoading = false;
            this.shouldInitCharts = true;
          },
          error: () => {
            // Stats failing should not break profile view, fallback empty
            this.stats = { clientCompliance: [] };
            this.isLoading = false;
          }
        });
      },
      error: () => {
        this.toastr.error('Failed to load dietitian profile.', 'Error');
        this.isLoading = false;
      }
    });
  }

  onClientChange(): void {
    if (!this.stats) return;
    this.activeClientStats = this.stats.clientCompliance.find(
      (c: any) => c.userId === this.selectedClientUserId
    );
    this.renderPieChart();
  }

  private destroyAllCharts(): void {
    this.chartInstances.forEach(c => {
      if (c) c.destroy();
    });
    this.chartInstances = [];
  }

  private initCharts(): void {
    if (!this.stats || !this.stats.clientCompliance || this.stats.clientCompliance.length === 0) return;

    try {
      this.renderComplianceChart();
      this.renderPieChart();
    } catch (e) {
      console.error('Error rendering dietitian charts:', e);
    }
  }

  private renderComplianceChart(): void {
    const ctx = document.getElementById('complianceChart') as HTMLCanvasElement;
    if (!ctx) return;

    // Destroy existing bar chart if it exists in instances
    const existing = this.chartInstances.find(c => c.canvas && c.canvas.id === 'complianceChart');
    if (existing) {
      existing.destroy();
      this.chartInstances = this.chartInstances.filter(c => c !== existing);
    }

    const clientNames = this.stats.clientCompliance.map((c: any) => c.fullName);
    const complianceValues = this.stats.clientCompliance.map((c: any) => c.compliancePercent);

    const canvasContext = ctx.getContext('2d');
    let gradient: any = null;
    if (canvasContext) {
      gradient = canvasContext.createLinearGradient(0, 0, 0, 300);
      gradient.addColorStop(0, '#a78bfa'); // Violet 400
      gradient.addColorStop(1, '#6366f1'); // Indigo 500
    }

    const chartInstance = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: clientNames,
        datasets: [{
          label: 'Compliance %',
          data: complianceValues,
          backgroundColor: gradient || '#8b5cf6',
          borderRadius: 8,
          maxBarThickness: 32
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            padding: 10,
            backgroundColor: '#0f172a',
            bodyColor: '#ffffff',
            bodyFont: { weight: 'bold' },
            callbacks: {
              label: (item) => `Compliance: ${item.parsed.y}%`
            }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: '#94a3b8', font: { size: 11 } }
          },
          y: {
            min: 0,
            max: 100,
            grid: { color: 'rgba(255, 255, 255, 0.05)' },
            ticks: { 
              color: '#94a3b8', 
              font: { size: 11 },
              callback: (val) => `${val}%`
            }
          }
        }
      }
    });

    this.chartInstances.push(chartInstance);
  }

  private renderPieChart(): void {
    const ctx = document.getElementById('mealPieChart') as HTMLCanvasElement;
    if (!ctx) return;

    // Destroy existing doughnut chart if it exists in instances
    const existing = this.chartInstances.find(c => c.canvas && c.canvas.id === 'mealPieChart');
    if (existing) {
      existing.destroy();
      this.chartInstances = this.chartInstances.filter(c => c !== existing);
    }

    if (!this.activeClientStats) return;

    const done = this.activeClientStats.doneMeals;
    const skipped = this.activeClientStats.skippedMeals;
    const pending = this.activeClientStats.pendingMeals;

    // Fallback in case the user has 0 meals
    const hasMeals = (done + skipped + pending) > 0;
    const dataSet = hasMeals ? [done, skipped, pending] : [0, 0, 1];
    const bgColors = hasMeals ? ['#10b981', '#f43f5e', '#f59e0b'] : ['#334155', '#334155', '#334155'];
    const labels = hasMeals ? ['Done', 'Skipped', 'Pending'] : ['No plans assigned yet'];

    const chartInstance = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: labels,
        datasets: [{
          data: dataSet,
          backgroundColor: bgColors,
          borderWidth: 0,
          hoverOffset: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '62%',
        plugins: {
          legend: { display: false },
          tooltip: {
            padding: 10,
            backgroundColor: '#0f172a',
            bodyColor: '#ffffff',
            bodyFont: { weight: 'bold' }
          }
        }
      }
    });

    this.chartInstances.push(chartInstance);
  }

  formatDate(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  }
}
