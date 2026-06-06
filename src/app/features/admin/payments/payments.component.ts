import { Component, OnInit } from '@angular/core';
import { AdminService } from '../../../core/services/admin.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-admin-payments',
  template: `
    <div class="p-6 max-w-7xl mx-auto space-y-8 min-h-screen text-slate-100">
      
      <!-- Header -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 class="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-fuchsia-500 tracking-tight">
            Payments & Fees
          </h2>
          <p class="text-slate-400 text-sm mt-1">Manage platform fee and track payments to dietitians.</p>
        </div>
      </div>

      <!-- Platform Fee Settings -->
      <div class="bg-slate-900/60 backdrop-blur-md rounded-2xl p-6 border border-white/5 shadow-xl">
        <h3 class="text-xl font-bold text-white mb-4">Platform Settings</h3>
        <div class="flex items-end gap-4 max-w-sm">
          <div class="flex-1 space-y-2">
            <label class="block text-sm font-medium text-white/50">Platform Fee (%)</label>
            <div class="relative">
              <input [(ngModel)]="platformFeePercentage"
                     type="number"
                     min="0"
                     max="100"
                     placeholder="10"
                     class="w-full bg-[#0d0d0f] border border-white/10 rounded-xl pl-4 pr-10 py-3 text-white text-sm outline-none focus:border-violet-500 transition-colors"/>
              <span class="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 font-bold">%</span>
            </div>
          </div>
          <button (click)="saveSettings()"
                  [disabled]="isSavingSettings"
                  class="h-[46px] px-6 bg-violet-600 hover:bg-violet-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-colors">
            {{ isSavingSettings ? 'Saving...' : 'Save' }}
          </button>
        </div>
        <p class="text-white/30 text-xs mt-3">This fee is deducted from the total membership amount before the dietitian is paid.</p>
        
        <!-- Example split -->
        <div class="mt-4 p-4 bg-violet-500/10 border border-violet-500/20 rounded-xl" *ngIf="platformFeePercentage != null">
           <h4 class="text-sm font-semibold text-violet-300 mb-2">Example (₹1000 Membership)</h4>
           <div class="flex flex-col sm:flex-row gap-6 text-sm">
              <div><span class="text-white/50 block">User Pays:</span><span class="font-bold text-white">₹1000</span></div>
              <div><span class="text-white/50 block">Platform Gets ({{platformFeePercentage}}%):</span><span class="font-bold text-fuchsia-400">₹{{ 1000 * (platformFeePercentage / 100) }}</span></div>
              <div><span class="text-white/50 block">Dietitian Gets:</span><span class="font-bold text-emerald-400">₹{{ 1000 - (1000 * (platformFeePercentage / 100)) }}</span></div>
           </div>
        </div>
      </div>

      <!-- Memberships List -->
      <div class="bg-slate-900/60 backdrop-blur-md rounded-2xl border border-white/5 shadow-xl overflow-hidden mt-8">
        <div class="p-6 border-b border-white/5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <h3 class="text-xl font-bold text-white">Membership Payments</h3>
          <button (click)="loadMemberships()" class="text-xs px-3 py-1.5 border border-white/10 rounded-lg hover:bg-white/5 transition-colors">Refresh</button>
        </div>
        
        <div *ngIf="isLoading" class="flex justify-center py-10">
          <div class="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin"></div>
        </div>

        <div class="overflow-x-auto" *ngIf="!isLoading">
          <table class="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr class="bg-slate-950/20 text-slate-400 text-xs font-bold uppercase tracking-wider border-b border-white/5">
                <th class="py-4 px-4">Transaction / User</th>
                <th class="py-4 px-4">Dietitian (To Pay)</th>
                <th class="py-4 px-4 text-right">Total Received</th>
                <th class="py-4 px-4 text-right">Fee Split</th>
                <th class="py-4 px-4 text-center">Status</th>
                <th class="py-4 px-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-white/5 text-sm">
              <tr *ngFor="let m of memberships" class="hover:bg-white/5 transition-colors">
                
                <td class="py-4 px-4">
                  <div class="font-semibold text-white">{{ m.userName }}</div>
                  <div class="text-xs text-slate-400 font-mono mt-1" title="Razorpay ID">{{ m.razorpayPaymentId }}</div>
                  <div class="text-xs text-slate-500">{{ m.paidAt | date:'MMM d, y, h:mm a' }}</div>
                </td>
                
                <td class="py-4 px-4">
                  <div class="font-semibold text-white">{{ m.dietitianName }}</div>
                  <div class="text-xs mt-1">
                    <span class="text-slate-400">UPI: </span>
                    <span class="font-mono" [ngClass]="m.dietitianUpiId ? 'text-amber-400' : 'text-red-400'">
                      {{ m.dietitianUpiId || 'Not provided' }}
                    </span>
                  </div>
                </td>
                
                <td class="py-4 px-4 text-right font-bold text-white">
                  ₹{{ m.totalAmount }}
                </td>

                <td class="py-4 px-4 text-right">
                  <div class="text-xs"><span class="text-slate-400">Platform:</span> <span class="text-fuchsia-400 font-bold">₹{{ m.platformFeeAmount }}</span></div>
                  <div class="text-xs mt-1"><span class="text-slate-400">Dietitian:</span> <span class="text-emerald-400 font-bold">₹{{ m.dietitianFeeAmount }}</span></div>
                </td>

                <td class="py-4 px-4 text-center">
                  <span *ngIf="m.isDietitianPaid" class="inline-flex px-2 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-lg text-xs font-semibold">
                    Paid
                  </span>
                  <span *ngIf="!m.isDietitianPaid" class="inline-flex px-2 py-1 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-lg text-xs font-semibold">
                    Pending
                  </span>
                  <div *ngIf="m.isDietitianPaid" class="text-[10px] text-slate-500 mt-1">{{ m.dietitianPaidAt | date:'MMM d, y' }}</div>
                </td>
                
                <td class="py-4 px-4 text-center">
                  <button *ngIf="!m.isDietitianPaid" 
                          (click)="markPaid(m.id)"
                          [disabled]="!m.dietitianUpiId"
                          [title]="!m.dietitianUpiId ? 'Dietitian must provide UPI ID first' : 'Mark as paid after you send money'"
                          class="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold rounded-lg transition-colors">
                    Mark Paid
                  </button>
                </td>

              </tr>
              <tr *ngIf="memberships.length === 0">
                <td colspan="6" class="py-10 text-center text-slate-500 italic">No membership payments found.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class AdminPaymentsComponent implements OnInit {
  platformFeePercentage: number | null = null;
  isSavingSettings = false;
  isLoading = true;
  memberships: any[] = [];

  constructor(
    private adminService: AdminService,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.loadSettings();
    this.loadMemberships();
  }

  loadSettings(): void {
    this.adminService.getSystemSettings().subscribe({
      next: (data) => {
        this.platformFeePercentage = data.platformFeePercentage;
      },
      error: () => this.toastr.error('Failed to load settings')
    });
  }

  saveSettings(): void {
    if (this.platformFeePercentage == null || this.platformFeePercentage < 0 || this.platformFeePercentage > 100) {
      this.toastr.warning('Please enter a valid percentage between 0 and 100');
      return;
    }
    this.isSavingSettings = true;
    this.adminService.updateSystemSettings(this.platformFeePercentage).subscribe({
      next: () => {
        this.isSavingSettings = false;
        this.toastr.success('Settings updated');
      },
      error: () => {
        this.isSavingSettings = false;
        this.toastr.error('Failed to save settings');
      }
    });
  }

  loadMemberships(): void {
    this.isLoading = true;
    this.adminService.getAllMemberships().subscribe({
      next: (data) => {
        this.memberships = data;
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        this.toastr.error('Failed to load memberships');
      }
    });
  }

  markPaid(id: string): void {
    if (confirm('Are you sure you have paid the dietitian for this membership? This cannot be undone.')) {
      this.adminService.markMembershipPaid(id).subscribe({
        next: () => {
          this.toastr.success('Marked as paid');
          this.loadMemberships();
        },
        error: (err) => {
          this.toastr.error(err?.error?.message || 'Failed to mark as paid');
        }
      });
    }
  }
}
