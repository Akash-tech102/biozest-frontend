import { Component, OnInit, OnDestroy, AfterViewChecked } from '@angular/core';
import { AdminService } from '../../../core/services/admin.service';
import { ToastrService } from 'ngx-toastr';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-admin-dashboard',
  template: `
    <div class="p-6 max-w-7xl mx-auto space-y-8 min-h-screen text-slate-100">
      
      <!-- Header -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 class="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-fuchsia-500 tracking-tight">
            Admin Dashboard
          </h2>
          <p class="text-slate-400 text-sm mt-1">Platform-wide overview, revenue analytics, and performance metrics.</p>
        </div>
        <div class="flex items-center gap-3">
          <span class="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <span class="w-2 h-2 rounded-full bg-emerald-400 animate-ping mr-2"></span>
            System Live
          </span>
          <button (click)="loadDashboardData()" class="p-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl transition-colors cursor-pointer" title="Refresh Data">
            <svg class="w-5 h-5 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 1121.21 8H17"></path>
            </svg>
          </button>
        </div>
      </div>

      <!-- Loading State -->
      <div *ngIf="isLoading" class="flex justify-center items-center py-40">
        <div class="relative flex items-center justify-center">
          <div class="w-16 h-16 border-4 border-violet-500/20 border-t-violet-500 rounded-full animate-spin"></div>
          <div class="absolute w-8 h-8 border-4 border-fuchsia-500/20 border-t-fuchsia-500 rounded-full animate-spin animate-duration-1000"></div>
        </div>
      </div>

      <ng-container *ngIf="!isLoading && stats">
        
        <!-- Premium KPI Cards -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          
          <!-- Card 1: Revenue -->
          <div class="bg-slate-900/60 backdrop-blur-md rounded-2xl p-6 border border-white/5 shadow-xl relative overflow-hidden group">
            <div class="absolute inset-0 bg-gradient-to-br from-violet-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div class="flex items-center justify-between">
              <div>
                <h3 class="text-slate-400 font-medium text-sm mb-1">Total Revenue</h3>
                <div class="text-3xl font-extrabold text-white mb-2">₹{{ stats.totalRevenue | number:'1.2-2' }}</div>
                <div class="text-violet-400 text-xs font-semibold flex items-center">
                  <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path></svg>
                  ₹{{ stats.thisMonthRevenue | number:'1.2-2' }} this month
                </div>
              </div>
              <div class="w-12 h-12 rounded-xl bg-violet-500/10 text-violet-400 flex items-center justify-center">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
              </div>
            </div>
          </div>

          <!-- Card 2: Users -->
          <div class="bg-slate-900/60 backdrop-blur-md rounded-2xl p-6 border border-white/5 shadow-xl relative overflow-hidden group">
            <div class="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div class="flex items-center justify-between">
              <div>
                <h3 class="text-slate-400 font-medium text-sm mb-1">Active Users</h3>
                <div class="text-3xl font-extrabold text-white mb-2">{{ stats.totalUsers }}</div>
                <div class="text-emerald-400 text-xs font-semibold flex items-center">
                  <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
                  Client Base
                </div>
              </div>
              <div class="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
              </div>
            </div>
          </div>

          <!-- Card 3: Dietitians -->
          <div class="bg-slate-900/60 backdrop-blur-md rounded-2xl p-6 border border-white/5 shadow-xl relative overflow-hidden group">
            <div class="absolute inset-0 bg-gradient-to-br from-amber-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div class="flex items-center justify-between">
              <div>
                <h3 class="text-slate-400 font-medium text-sm mb-1">Approved Dietitians</h3>
                <div class="text-3xl font-extrabold text-white mb-2">{{ stats.totalDietitians }}</div>
                <div class="text-amber-400 text-xs font-semibold flex items-center" *ngIf="stats.pendingDietitians > 0">
                  <span class="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping mr-1.5"></span>
                  {{ stats.pendingDietitians }} pending approval
                </div>
                <div class="text-slate-500 text-xs font-semibold" *ngIf="stats.pendingDietitians === 0">
                  All reviews completed
                </div>
              </div>
              <div class="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path></svg>
              </div>
            </div>
          </div>

          <!-- Card 4: Memberships -->
          <div class="bg-slate-900/60 backdrop-blur-md rounded-2xl p-6 border border-white/5 shadow-xl relative overflow-hidden group">
            <div class="absolute inset-0 bg-gradient-to-br from-fuchsia-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div class="flex items-center justify-between">
              <div>
                <h3 class="text-slate-400 font-medium text-sm mb-1">Active Memberships</h3>
                <div class="text-3xl font-extrabold text-white mb-2">{{ stats.activeMemberships }}</div>
                <div class="text-fuchsia-400 text-xs font-semibold">
                  Out of {{ stats.totalMemberships }} subscriptions
                </div>
              </div>
              <div class="w-12 h-12 rounded-xl bg-fuchsia-500/10 text-fuchsia-400 flex items-center justify-center">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"></path></svg>
              </div>
            </div>
          </div>

        </div>

        <!-- Line Chart and Doughnut Chart Row -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          <!-- Monthly Revenue Line Chart (2/3 width) -->
          <div class="bg-slate-900/40 backdrop-blur-md rounded-2xl p-6 border border-white/5 shadow-2xl lg:col-span-2">
            <div class="flex items-center justify-between mb-6">
              <div>
                <h3 class="text-lg font-bold text-white">Monthly Revenue Graph</h3>
                <p class="text-xs text-slate-400">Past 12 months subscription earnings trends.</p>
              </div>
              <span class="text-xs font-semibold px-2.5 py-1 bg-violet-500/10 text-violet-400 rounded-lg">Line Graph</span>
            </div>
            <div class="relative h-[240px] md:h-[320px]">
              <canvas id="revenueChart"></canvas>
            </div>
          </div>

          <!-- Membership Doughnut Chart (1/3 width) -->
          <div class="bg-slate-900/40 backdrop-blur-md rounded-2xl p-6 border border-white/5 shadow-2xl">
            <div class="flex items-center justify-between mb-6">
              <div>
                <h3 class="text-lg font-bold text-white">Membership Status</h3>
                <p class="text-xs text-slate-400">Ratio of active vs inactive accounts.</p>
              </div>
              <span class="text-xs font-semibold px-2.5 py-1 bg-fuchsia-500/10 text-fuchsia-400 rounded-lg">Doughnut</span>
            </div>
            <div class="relative h-[220px] md:h-[250px] flex items-center justify-center">
              <canvas id="membershipDoughnutChart"></canvas>
            </div>
            <div class="flex items-center justify-around mt-4 text-xs font-medium text-slate-400">
              <div class="flex items-center">
                <span class="w-3.5 h-3.5 bg-fuchsia-500 rounded-full mr-2 shadow-lg shadow-fuchsia-500/30"></span>
                Active ({{ stats.activeMemberships }})
              </div>
              <div class="flex items-center">
                <span class="w-3.5 h-3.5 bg-slate-700 rounded-full mr-2"></span>
                Inactive ({{ stats.totalMemberships - stats.activeMemberships < 0 ? 0 : stats.totalMemberships - stats.activeMemberships }})
              </div>
            </div>
          </div>

        </div>

        <!-- Bar Charts Row -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          <!-- New Users Bar Chart -->
          <div class="bg-slate-900/40 backdrop-blur-md rounded-2xl p-6 border border-white/5 shadow-2xl">
            <div class="flex items-center justify-between mb-6">
              <div>
                <h3 class="text-lg font-bold text-white">New Users Growth</h3>
                <p class="text-xs text-slate-400">Monthly new registered clients.</p>
              </div>
              <span class="text-xs font-semibold px-2.5 py-1 bg-teal-500/10 text-teal-400 rounded-lg">Bar Chart</span>
            </div>
            <div class="relative h-[230px] md:h-[280px]">
              <canvas id="newUsersChart"></canvas>
            </div>
          </div>

          <!-- New Memberships Bar Chart -->
          <div class="bg-slate-900/40 backdrop-blur-md rounded-2xl p-6 border border-white/5 shadow-2xl">
            <div class="flex items-center justify-between mb-6">
              <div>
                <h3 class="text-lg font-bold text-white">New Memberships</h3>
                <p class="text-xs text-slate-400">Monthly new premium memberships purchased.</p>
              </div>
              <span class="text-xs font-semibold px-2.5 py-1 bg-cyan-500/10 text-cyan-400 rounded-lg">Bar Chart</span>
            </div>
            <div class="relative h-[230px] md:h-[280px]">
              <canvas id="newMembershipsChart"></canvas>
            </div>
          </div>

        </div>

        <!-- Top Dietitians Table -->
        <div class="bg-slate-900/40 backdrop-blur-md rounded-3xl border border-white/5 shadow-2xl overflow-hidden">
          <div class="p-6 border-b border-white/5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h3 class="text-xl font-bold text-white flex items-center">
                <svg class="w-5.5 h-5.5 text-amber-400 mr-2.5" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path></svg>
                Leaderboard: Top Dietitians
              </h3>
              <p class="text-xs text-slate-400 mt-1">Dietitians ranked by active subscribers and aggregate earnings.</p>
            </div>
            <span class="self-start sm:self-center px-4 py-1.5 bg-amber-500/10 text-amber-400 border border-amber-500/20 text-xs font-semibold rounded-full">
              Platform Top 5
            </span>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="bg-slate-950/20 text-slate-400 text-xs font-bold uppercase tracking-wider border-b border-white/5">
                  <th class="py-4 px-6">Dietitian Name</th>
                  <th class="py-4 px-6">Email Address</th>
                  <th class="py-4 px-6 text-center">Active Subscribers</th>
                  <th class="py-4 px-6 text-right">Total Earnings</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-white/5 text-sm">
                <tr *ngFor="let d of stats.topDietitians; let index = index" class="hover:bg-white/5 transition-colors group">
                  
                  <!-- Name & Badge -->
                  <td class="py-4 px-6 flex items-center gap-3">
                    <div class="w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shadow-md border"
                         [ngClass]="{
                           'bg-gradient-to-br from-amber-400 to-amber-600 text-slate-900 border-amber-400/30': index === 0,
                           'bg-gradient-to-br from-slate-300 to-slate-500 text-slate-900 border-slate-300/30': index === 1,
                           'bg-gradient-to-br from-amber-600 to-amber-800 text-white border-amber-600/30': index === 2,
                           'bg-slate-800 text-slate-300 border-white/10': index > 2
                         }">
                      {{ index + 1 }}
                    </div>
                    <div>
                      <div class="font-semibold text-white group-hover:text-violet-300 transition-colors">{{ d.fullName }}</div>
                    </div>
                  </td>

                  <!-- Email -->
                  <td class="py-4 px-6 text-slate-400 font-mono text-xs">
                    {{ d.email }}
                  </td>

                  <!-- Subscribers Count -->
                  <td class="py-4 px-6 text-center">
                    <span class="inline-flex items-center px-2.5 py-1 bg-violet-500/10 text-violet-400 border border-violet-500/10 rounded-lg text-xs font-bold">
                      {{ d.activeSubscribers }} subs
                    </span>
                  </td>

                  <!-- Total Earnings -->
                  <td class="py-4 px-6 text-right font-bold text-white pr-8">
                    ₹{{ d.totalEarnings | number:'1.2-2' }}
                  </td>

                </tr>
                <tr *ngIf="stats.topDietitians.length === 0">
                  <td colspan="4" class="py-10 text-center text-slate-500 italic">No dietitian subscriptions generated yet.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

      </ng-container>
    </div>
  `
})
export class AdminDashboardComponent implements OnInit, OnDestroy, AfterViewChecked {
  stats: any = null;
  isLoading = true;
  chartInstances: any[] = [];
  shouldInitCharts = false;

  constructor(
    private adminService: AdminService,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.loadDashboardData();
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

  loadDashboardData(): void {
    this.isLoading = true;
    this.destroyAllCharts();
    this.adminService.getStats().subscribe({
      next: (data) => {
        this.stats = data;
        this.isLoading = false;
        // Trigger chart rendering in the next lifecycle frame after HTML render
        this.shouldInitCharts = true;
      },
      error: (err) => {
        this.toastr.error('Failed to load dashboard metrics.', 'Error');
        this.isLoading = false;
      }
    });
  }

  private destroyAllCharts(): void {
    this.chartInstances.forEach(c => {
      if (c) c.destroy();
    });
    this.chartInstances = [];
  }

  private initCharts(): void {
    if (!this.stats) return;

    try {
      this.initRevenueChart();
      this.initMembershipDoughnutChart();
      this.initNewUsersChart();
      this.initNewMembershipsChart();
    } catch (e) {
      console.error('Error rendering dashboard charts:', e);
    }
  }

  private initRevenueChart(): void {
    const ctx = document.getElementById('revenueChart') as HTMLCanvasElement;
    if (!ctx) return;

    const months = this.stats.monthlyRevenue.map((m: any) => m.month);
    const values = this.stats.monthlyRevenue.map((m: any) => m.value);

    // Create a beautiful linear gradient for line fill
    const canvasContext = ctx.getContext('2d');
    let gradient: any = null;
    if (canvasContext) {
      gradient = canvasContext.createLinearGradient(0, 0, 0, 300);
      gradient.addColorStop(0, 'rgba(20, 184, 166, 0.34)');
      gradient.addColorStop(1, 'rgba(20, 184, 166, 0.0)');
    }

    const chartInstance = new Chart(ctx, {
      type: 'line',
      data: {
        labels: months,
        datasets: [{
          label: 'Revenue (₹)',
          data: values,
          borderColor: '#0f766e',
          borderWidth: 3.5,
          backgroundColor: gradient || 'rgba(139, 92, 246, 0.1)',
          fill: true,
          tension: 0.4,
          pointBackgroundColor: '#14b8a6',
          pointBorderColor: '#ffffff',
          pointHoverRadius: 7,
          pointRadius: 4,
          pointBorderWidth: 1.5
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            padding: 12,
            backgroundColor: '#0f172a',
            titleColor: '#94a3b8',
            bodyColor: '#ffffff',
            bodyFont: { weight: 'bold', size: 13 },
            borderColor: 'rgba(255,255,255,0.08)',
            borderWidth: 1,
            displayColors: false
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: '#94a3b8', font: { size: 11 } }
          },
          y: {
            grid: { color: 'rgba(15, 118, 110, 0.1)' },
            ticks: {
              color: '#94a3b8',
              font: { size: 11 },
              callback: (val) => '₹' + Number(val).toLocaleString()
            }
          }
        }
      }
    });

    this.chartInstances.push(chartInstance);
  }

  private initMembershipDoughnutChart(): void {
    const ctx = document.getElementById('membershipDoughnutChart') as HTMLCanvasElement;
    if (!ctx) return;

    const active = this.stats.activeMemberships;
    const total = this.stats.totalMemberships;
    const inactive = total - active < 0 ? 0 : total - active;

    const chartInstance = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['Active Memberships', 'Inactive Memberships'],
        datasets: [{
          data: [active, inactive],
          backgroundColor: ['#0f766e', '#f97316'],
          borderWidth: 0,
          hoverOffset: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '75%',
        plugins: {
          legend: { display: false },
          tooltip: {
            padding: 10,
            backgroundColor: '#0f172a',
            bodyColor: '#ffffff',
            bodyFont: { weight: 'bold' },
            borderColor: 'rgba(255,255,255,0.08)',
            borderWidth: 1
          }
        }
      }
    });

    this.chartInstances.push(chartInstance);
  }

  private initNewUsersChart(): void {
    const ctx = document.getElementById('newUsersChart') as HTMLCanvasElement;
    if (!ctx) return;

    const months = this.stats.monthlyNewUsers.map((m: any) => m.month);
    const values = this.stats.monthlyNewUsers.map((m: any) => m.value);

    const canvasContext = ctx.getContext('2d');
    let gradient: any = null;
    if (canvasContext) {
      gradient = canvasContext.createLinearGradient(0, 0, 0, 250);
      gradient.addColorStop(0, '#14b8a6'); // Teal 500
      gradient.addColorStop(1, '#0d9488'); // Teal 600
    }

    const chartInstance = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: months,
        datasets: [{
          label: 'New Users',
          data: values,
          backgroundColor: gradient || '#14b8a6',
          borderRadius: 8,
          maxBarThickness: 24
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
            bodyFont: { weight: 'bold' }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: '#94a3b8', font: { size: 10 } }
          },
          y: {
            grid: { color: 'rgba(15, 118, 110, 0.1)' },
            ticks: { color: '#94a3b8', font: { size: 10 } }
          }
        }
      }
    });

    this.chartInstances.push(chartInstance);
  }

  private initNewMembershipsChart(): void {
    const ctx = document.getElementById('newMembershipsChart') as HTMLCanvasElement;
    if (!ctx) return;

    const months = this.stats.monthlyNewMemberships.map((m: any) => m.month);
    const values = this.stats.monthlyNewMemberships.map((m: any) => m.value);

    const canvasContext = ctx.getContext('2d');
    let gradient: any = null;
    if (canvasContext) {
      gradient = canvasContext.createLinearGradient(0, 0, 0, 250);
      gradient.addColorStop(0, '#f97316');
      gradient.addColorStop(1, '#ea580c');
    }

    const chartInstance = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: months,
        datasets: [{
          label: 'New Memberships',
          data: values,
          backgroundColor: gradient || '#f97316',
          borderRadius: 8,
          maxBarThickness: 24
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
            bodyFont: { weight: 'bold' }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: '#94a3b8', font: { size: 10 } }
          },
          y: {
            grid: { color: 'rgba(15, 118, 110, 0.1)' },
            ticks: { color: '#94a3b8', font: { size: 10 } }
          }
        }
      }
    });

    this.chartInstances.push(chartInstance);
  }
}
