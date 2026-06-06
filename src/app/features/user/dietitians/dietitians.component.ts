import { Component, OnInit } from '@angular/core';
import { UserService, ApprovedDietitian, MembershipOrder } from '../../../core/services/user.service';
import { AuthService } from '../../../core/services/auth.service';
import { ToastrService } from 'ngx-toastr';

declare var Razorpay: any;

@Component({
  selector: 'app-user-dietitians',
  template: `
    <div class="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto space-y-6 min-h-screen">
      
      <!-- Header -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 class="text-3xl font-extrabold text-gray-900 tracking-tight">Dietitians</h2>
          <p class="text-gray-500 text-base mt-1">Discover expert guidance for your health goals.</p>
        </div>
      </div>

      <!-- Loading State -->
      <div *ngIf="isLoading" class="flex justify-center py-16">
        <app-loader></app-loader>
      </div>

      <!-- Empty State -->
      <div *ngIf="!isLoading && dietitians.length === 0"
           class="text-center py-16 text-gray-400 bg-white rounded-2xl border border-gray-100 shadow-sm">
         <p class="text-base font-medium">No dietitians available yet.</p>
      </div>

      <!-- Compact Rectangular List Layout -->
      <div class="flex flex-col gap-4" *ngIf="!isLoading">
        <div *ngFor="let d of dietitians"
             class="flex flex-col sm:flex-row items-center sm:items-center bg-white rounded-2xl p-4 sm:p-5 border border-gray-100 shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer group gap-5"
             (click)="openDetails(d)">
          
          <!-- Image Section -->
          <div class="relative shrink-0 flex items-center">
             <img [src]="d.photoUrl || 'https://i.pravatar.cc/150?u=' + d.dietitianId"
                  class="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover shadow-sm ring-1 ring-gray-100 group-hover:ring-violet-200 transition-all duration-300"
                  [alt]="d.fullName"/>
             <!-- Position the tick mark nicely on the top right corner -->
             <div *ngIf="isActiveMembership(d)" class="absolute -top-2 -right-2 bg-emerald-500 text-white p-1 rounded-full border-2 border-white shadow-sm" title="Active Member">
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7"/></svg>
             </div>
          </div>
          
          <!-- Details Section -->
          <div class="flex-1 text-center sm:text-left py-1">
            <h3 class="text-xl font-bold text-gray-900 group-hover:text-violet-600 transition-colors">{{ d.fullName }}</h3>
            <div class="mt-1">
              <span class="inline-flex px-2 py-0.5 bg-violet-50 text-violet-700 text-xs font-semibold rounded-md">{{ d.specialization }}</span>
            </div>
            <p class="text-gray-500 text-sm truncate mt-2 hidden sm:block max-w-lg">
              {{ d.bio || 'Experienced dietitian ready to help you reach your health goals.' }}
            </p>
          </div>
          
          <!-- Pricing & Action Section -->
          <div class="shrink-0 flex flex-row sm:flex-col items-center justify-between sm:justify-center w-full sm:w-auto border-t sm:border-t-0 sm:border-l border-gray-100 pt-3 sm:pt-0 sm:pl-5 gap-3">
            <div class="flex items-baseline gap-1">
               <span class="text-xl sm:text-2xl font-extrabold text-gray-900">₹{{ d.weeklyPrice }}</span>
               <span class="text-xs text-gray-500 font-medium">/wk</span>
            </div>
            <button (click)="$event.stopPropagation(); openDetails(d)" 
                    class="px-5 py-2 bg-gray-50 text-gray-900 group-hover:bg-gray-900 group-hover:text-white rounded-lg font-semibold text-sm transition-colors border border-gray-200 group-hover:border-gray-900 whitespace-nowrap">
              View Profile
            </button>
          </div>
        </div>
      </div>

      <!-- Clean Rectangular Modal Overlay -->
      <div *ngIf="selectedDietitian" class="relative z-[100]" aria-labelledby="modal-title" role="dialog" aria-modal="true">
        <!-- Backdrop with smooth fade -->
        <div class="fixed inset-0 bg-gray-900/60 backdrop-blur-sm transition-opacity animate-in fade-in duration-200" (click)="closeDetails()"></div>
        
        <!-- Modal Container -->
        <div class="fixed inset-0 z-10 overflow-y-auto">
          <div class="flex min-h-full items-center justify-center p-4 text-center sm:p-0">
            
            <!-- Modal Content (Wide Rectangle, Side-by-side, No Banner) -->
            <div class="relative transform overflow-hidden rounded-2xl bg-white text-left shadow-2xl transition-all sm:my-8 w-full sm:max-w-3xl flex flex-col sm:flex-row animate-in zoom-in-95 duration-200">
               
               <!-- Close Button -->
               <button (click)="closeDetails()" class="absolute top-3 right-3 text-gray-400 hover:text-gray-900 bg-gray-100 hover:bg-gray-200 rounded-full p-2 transition-all z-10">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
              </button>

              <!-- Left Side: Image & Basic Info -->
              <div class="sm:w-2/5 bg-gray-50 p-8 flex flex-col items-center justify-center border-b sm:border-b-0 sm:border-r border-gray-100 relative">
                  <div class="relative">
                    <img [src]="selectedDietitian.photoUrl || 'https://i.pravatar.cc/150?u=' + selectedDietitian.dietitianId"
                         class="w-32 h-32 sm:w-48 sm:h-48 rounded-2xl object-cover shadow-sm ring-1 ring-gray-200 bg-white" [alt]="selectedDietitian.fullName"/>
                    <!-- Active Member Tick for Modal -->
                    <div *ngIf="isActiveMembership(selectedDietitian)" class="absolute -top-3 -right-3 bg-emerald-500 text-white p-2 rounded-full border-4 border-gray-50 shadow-md" title="Active Member">
                      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
                    </div>
                  </div>
                  <h3 class="text-2xl font-extrabold text-gray-900 mt-6 text-center leading-tight">{{ selectedDietitian.fullName }}</h3>
                  <div class="mt-2 text-center">
                    <span class="inline-flex items-center px-3 py-1 bg-violet-100 text-violet-700 text-xs font-semibold rounded-md">
                       {{ selectedDietitian.specialization }}
                    </span>
                  </div>
              </div>

              <!-- Right Side: Details & Action -->
              <div class="sm:w-3/5 p-6 sm:p-8 flex flex-col bg-white">
                
                <div class="flex-1">
                  <h4 class="text-base font-bold text-gray-900 mb-3 border-b border-gray-100 pb-2">
                    About
                  </h4>
                  <p class="text-gray-600 text-sm leading-relaxed mb-8 h-24 overflow-y-auto pr-2">
                    {{ selectedDietitian.bio || 'Experienced dietitian ready to help you reach your health goals. Providing customized and comprehensive plans.' }}
                  </p>

                  <div class="bg-gray-50 px-5 py-4 rounded-xl border border-gray-100 flex items-center justify-between mb-8">
                     <div class="text-xs font-bold text-gray-500 uppercase tracking-wider">Weekly Plan</div>
                     <div class="text-2xl font-extrabold text-gray-900">₹{{ selectedDietitian.weeklyPrice }}</div>
                  </div>
                </div>

                <!-- Action Area -->
                <div class="mt-auto">
                  <div *ngIf="isActiveMembership(selectedDietitian)"
                       class="w-full py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold flex justify-center items-center text-sm">
                    <svg class="w-5 h-5 mr-2 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
                    </svg>
                    Active Member
                  </div>

                  <button *ngIf="!isActiveMembership(selectedDietitian)"
                          (click)="buyMembership(selectedDietitian)"
                          [disabled]="purchasingId === selectedDietitian.dietitianId"
                          class="w-full py-3 rounded-xl bg-gray-900 hover:bg-violet-600 text-white font-bold text-sm transition-colors shadow-sm flex justify-center items-center disabled:opacity-70 h-12">
                    <app-loader *ngIf="purchasingId === selectedDietitian.dietitianId"></app-loader>
                    <span *ngIf="purchasingId !== selectedDietitian.dietitianId">{{ getMembershipActionLabel(selectedDietitian) }}</span>
                  </button>

                  <p *ngIf="selectedDietitian.membershipExpiresAt"
                     class="text-xs text-gray-400 text-center mt-3 font-medium">
                    {{ isExpiredDate(selectedDietitian.membershipExpiresAt) ? 'Expired on' : 'Active until' }} {{ selectedDietitian.membershipExpiresAt | date:'mediumDate' }}
                  </p>
                </div>
              </div>

            </div>
            
          </div>
        </div>
      </div>
      
    </div>
  `
})

export class UserDietitiansComponent implements OnInit {
  dietitians: ApprovedDietitian[] = [];
  isLoading = false;
  purchasingId: string | null = null;
  selectedDietitian: ApprovedDietitian | null = null;

  constructor(
    private userService: UserService,
    private authService: AuthService,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.isLoading = true;
    this.userService.getDietitians().subscribe({
      next: data => {
        this.dietitians = data;
        this.isLoading = false;
        if (this.selectedDietitian) {
          const updated = this.dietitians.find(d => d.dietitianId === this.selectedDietitian?.dietitianId);
          if (updated) {
            this.selectedDietitian = updated;
          }
        }
      },
      error: () => {
        this.toastr.error('Failed to load dietitians.', 'Error');
        this.isLoading = false;
      }
    });
  }

  openDetails(d: ApprovedDietitian): void {
    this.selectedDietitian = d;
  }

  closeDetails(): void {
    this.selectedDietitian = null;
  }

  isActiveMembership(d: ApprovedDietitian): boolean {
    return d.hasActiveMembership && !this.isExpiredDate(d.membershipExpiresAt);
  }

  getMembershipActionLabel(d: ApprovedDietitian): string {
    return this.isExpiredDate(d.membershipExpiresAt) ? 'Renew' : 'Subscribe';
  }

  isExpiredDate(date?: string): boolean {
    if (!date) return false;
    const expiresAt = new Date(date).getTime();
    return Number.isFinite(expiresAt) && expiresAt <= Date.now();
  }

 buyMembership(d: ApprovedDietitian): void {
  this.purchasingId = d.dietitianId;
  this.userService.createMembershipOrder(d.dietitianId).subscribe({
    next: (order: MembershipOrder) => {
      // Free membership — backend activated it already
      if (order.amount === 0) {
        this.purchasingId = null;
        this.toastr.success(`Membership with ${order.dietitianName} activated!`, 'Success');
        this.load();
        // If modal is open, we can keep it open and let it refresh, or close it. We'll keep it open.
        return;
      }
      // Paid — open Razorpay
      this.openRazorpay(order);
    },
    error: (err) => {
      this.purchasingId = null;
      this.toastr.error(err?.message || 'Failed to create order.', 'Error');
    }
  });
}

private openRazorpay(order: MembershipOrder): void {
  const options = {
    key: 'rzp_test_SnEXXrPdxI2LNK', // Your actual key from appsettings
    amount: order.amount * 100,
    currency: order.currency,
    name: 'BioZest',
    description: `Weekly membership with ${order.dietitianName}`,
    order_id: order.orderId,
    handler: (response: any) => {
      this.userService.verifyPayment({
        razorpayOrderId: response.razorpay_order_id,
        razorpayPaymentId: response.razorpay_payment_id,
        razorpaySignature: response.razorpay_signature
      }).subscribe({
        next: () => {
          this.purchasingId = null;
          this.toastr.success('Membership activated! You can now chat.', 'Success');
          this.load();
        },
        error: () => {
          this.purchasingId = null;
          this.toastr.error('Payment verification failed.', 'Error');
        }
      });
    },
    prefill: { email: this.authService.currentUser?.email ?? '' },
    theme: { color: '#7c3aed' },
    modal: { ondismiss: () => { this.purchasingId = null; } }
  };
  const rzp = new Razorpay(options);
  rzp.open();
}
}
