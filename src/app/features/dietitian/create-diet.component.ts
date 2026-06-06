import { Component, OnInit } from '@angular/core';
import { trigger, state, style, transition, animate } from '@angular/animations';
import { DietitianService, ClientDto, CreateDailyMealRequest, ClientDailyPlan, ClientDailyPlanMeal } from '../../core/services/dietitian.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-dietitian-create-diet',
  template: `
    <div class="p-6 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      
      <!-- Top Title Bar -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 class="text-3xl font-black text-white tracking-tight mb-2 flex items-center gap-3">
            <span class="p-2.5 rounded-2xl bg-violet-600/20 text-violet-400 border border-violet-500/20">
              <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"/>
              </svg>
            </span>
            Diet Consultation Workspace
          </h2>
          <p class="text-white/60 font-medium">Prescribe meals, generate AI visual mockups, and track client dietary compliance in real time.</p>
        </div>
      </div>

      <!-- Main Columns -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        <!-- Left Side: Selection & Formulation Form (5 Cols) -->
        <div class="lg:col-span-5 space-y-6">
          
          <!-- Client Selector -->
          <div class="bg-[#1a1a24] rounded-[28px] p-6 border border-white/5 shadow-xl relative overflow-hidden">
            <div class="absolute -right-16 -top-16 w-32 h-32 bg-violet-500/10 rounded-full blur-3xl"></div>
            <label class="block text-sm font-bold text-white mb-3 uppercase tracking-wider text-white/50">Active Client Workspace</label>
            <div class="relative">
              <select name="userId" [(ngModel)]="formData.userId" (change)="onClientChange()" required
                      class="w-full bg-[#111116] border border-white/10 rounded-2xl px-5 py-4 text-white font-semibold focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-all cursor-pointer appearance-none">
                <option value="" disabled selected>-- Select a Client --</option>
                <option *ngFor="let client of clients" [value]="client.userId">
                  {{ client.fullName }} ({{ client.email }})
                </option>
              </select>
              <div class="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none text-white/40">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
                </svg>
              </div>
            </div>
            
            <!-- Selected Client Profile Snapshot -->
            <div *ngIf="selectedClient" class="mt-5 p-4 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between">
              <div>
                <p class="text-xs text-white/40 font-bold uppercase">Membership Validity</p>
                <p class="text-sm font-bold text-emerald-400 mt-1 flex items-center gap-1.5">
                  <span class="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  Expires: {{ selectedClient.membershipExpiresAt | date:'mediumDate' }}
                </p>
              </div>
              <div class="px-3.5 py-1.5 rounded-lg bg-violet-500/10 border border-violet-500/20 text-violet-400 text-xs font-black">
                Active Tier
              </div>
            </div>
          </div>

          <!-- Formulation Form -->
          <div class="bg-[#1a1a24] rounded-[28px] p-8 border border-white/5 shadow-xl relative overflow-hidden" [class.opacity-50]="!formData.userId">
            <div *ngIf="!formData.userId" class="absolute inset-0 bg-black/60 backdrop-blur-[2px] z-20 flex flex-col items-center justify-center text-center p-6">
              <svg class="w-12 h-12 text-white/30 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
              </svg>
              <h4 class="text-white font-bold text-lg">Formulation Locked</h4>
              <p class="text-white/40 text-xs mt-1 max-w-[240px]">Please select an active client from the menu above to unlock diet prescription form.</p>
            </div>

            <h3 class="text-xl font-bold text-white mb-6 flex items-center gap-2">
              <span class="w-2.5 h-2.5 rounded-full bg-violet-500"></span>
              Meal Prescription Form
            </h3>

            <form (ngSubmit)="onSubmit()" #dietForm="ngForm" class="space-y-6">
              
              <!-- Plan Date -->
              <div>
                <label class="block text-xs font-bold text-white/60 mb-2 uppercase tracking-widest">Plan Target Date</label>
                <input type="date" name="planDate" [(ngModel)]="formData.planDate" required
                       class="w-full bg-[#111116] border border-white/10 rounded-xl px-4 py-3 text-white font-semibold focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-all">
              </div>

              <div class="grid grid-cols-2 gap-4">
                <!-- Meal Type -->
                <div>
                  <label class="block text-xs font-bold text-white/60 mb-2 uppercase tracking-widest">Meal Type</label>
                  <div class="relative">
                    <select name="mealType" [(ngModel)]="formData.mealType" required
                            class="w-full bg-[#111116] border border-white/10 rounded-xl px-4 py-3 text-white font-medium focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-all appearance-none cursor-pointer">
                      <option value="" disabled selected>Select</option>
                      <option value="Breakfast">Breakfast</option>
                      <option value="Lunch">Lunch</option>
                      <option value="Snack">Snack</option>
                      <option value="Dinner">Dinner</option>
                    </select>
                    <div class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-white/30">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
                      </svg>
                    </div>
                  </div>
                </div>

                <!-- Calories -->
                <div>
                  <label class="block text-xs font-bold text-white/60 mb-2 uppercase tracking-widest">Calories (kcal)</label>
                  <input type="number" name="calories" [(ngModel)]="formData.calories" required min="0" placeholder="e.g. 350"
                         class="w-full bg-[#111116] border border-white/10 rounded-xl px-4 py-3 text-white font-medium focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-all">
                </div>
              </div>

              <!-- Meal Name -->
              <div>
                <label class="block text-xs font-bold text-white/60 mb-2 uppercase tracking-widest">Meal Name</label>
                <input type="text" name="mealName" [(ngModel)]="formData.mealName" required placeholder="e.g. Grilled Chicken Quinoa Salad"
                       class="w-full bg-[#111116] border border-white/10 rounded-xl px-4 py-3 text-white font-semibold focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-all">
              </div>

              <!-- Description -->
              <div>
                <label class="block text-xs font-bold text-white/60 mb-2 uppercase tracking-widest">Description & Instructions</label>
                <textarea name="description" [(ngModel)]="formData.description" rows="3" placeholder="Recipe instructions or dietitian comments..."
                          class="w-full bg-[#111116] border border-white/10 rounded-xl px-4 py-3 text-white font-medium focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-all"></textarea>
              </div>

              <!-- Prescribe Button -->
              <button type="submit" [disabled]="!dietForm.valid || isSubmitting"
                      class="w-full bg-violet-600 hover:bg-violet-500 text-white py-4 rounded-xl font-bold shadow-lg shadow-violet-500/25 transition-all active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100 flex items-center justify-center gap-2.5">
                <span *ngIf="isSubmitting" class="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                <span>{{ isSubmitting ? 'Generating AI Image & Creating...' : 'Prescribe Diet' }}</span>
              </button>
            </form>
          </div>
        </div>

        <!-- Right Side: Chronological Prescribed Diet Plan (7 Cols) -->
        <div class="lg:col-span-7 space-y-6">
          <div class="bg-[#1a1a24] rounded-[28px] p-8 border border-white/5 shadow-xl relative overflow-hidden min-h-[600px] flex flex-col">
            
            <div class="flex items-center justify-between mb-8">
              <div>
                <h3 class="text-2xl font-black text-white tracking-tight">Prescribed Diets History</h3>
                <p class="text-white/40 text-xs font-semibold mt-1">Real-time daily dietitian schedules & logs</p>
              </div>
              <div *ngIf="dailyPlans.length > 0" class="px-4 py-2 rounded-xl bg-white/5 border border-white/5 text-white/70 text-xs font-bold">
                {{ dailyPlans.length }} Daily Schedules
              </div>
            </div>

            <!-- Loader -->
            <div *ngIf="isPlansLoading" class="flex-1 flex flex-col items-center justify-center py-20 space-y-4">
              <div class="w-12 h-12 border-4 border-violet-500 border-t-transparent rounded-full animate-spin"></div>
              <p class="text-white/40 font-bold text-xs uppercase tracking-widest animate-pulse">Syncing Plans...</p>
            </div>

            <!-- Empty / No Client Select State -->
            <div *ngIf="!isPlansLoading && dailyPlans.length === 0" class="flex-1 flex flex-col items-center justify-center py-20 text-center">
              <div class="w-20 h-20 rounded-[24px] bg-[#111116] border border-white/5 flex items-center justify-center text-white/20 mb-6">
                <svg class="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"/>
                </svg>
              </div>
              <h4 class="text-white font-bold text-lg mb-1">No Prescriptions Yet</h4>
              <p class="text-white/40 text-sm max-w-sm">
                {{ selectedClient ? 'Use the prescription form on the left to add the very first meal plan for ' + selectedClient.fullName + '.' : 'Select a client on the left to review their existing prescribed diet plan and compliance history.' }}
              </p>
            </div>

            <!-- Diet Plans List -->
            <div *ngIf="!isPlansLoading && dailyPlans.length > 0" class="space-y-6">
              <div *ngFor="let plan of dailyPlans" class="bg-[#111116] rounded-2xl border border-white/5 shadow-md overflow-hidden transition-all duration-300 hover:border-white/10">
                
                <!-- Plan Header (Expand/Collapse Clickable) -->
                <div (click)="togglePlan(plan)" class="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer hover:bg-white/[0.02] transition-all">
                  <div class="flex items-center gap-4">
                    <div class="w-12 h-12 rounded-xl bg-violet-600/10 text-violet-400 flex items-center justify-center font-black border border-violet-500/10">
                      Day {{ plan.dayNumber }}
                    </div>
                    <div>
                      <h4 class="text-white font-black text-lg">{{ plan.planDate }}</h4>
                      <p class="text-white/40 text-xs font-semibold mt-0.5">Expires: {{ plan.expiresAt | date:'medium' }}</p>
                    </div>
                  </div>

                  <!-- Stats & Toggle -->
                  <div class="flex items-center gap-4">
                    <div class="text-right hidden sm:block">
                      <p class="text-xs text-white/40 font-bold uppercase">Compliance</p>
                      <p class="text-sm font-black text-white mt-0.5" [ngClass]="{
                        'text-emerald-400': plan.compliancePercent >= 75,
                        'text-amber-400': plan.compliancePercent >= 40 && plan.compliancePercent < 75,
                        'text-rose-400': plan.compliancePercent < 40
                      }">
                        {{ plan.compliancePercent }}% ({{ plan.doneMeals }}/{{ plan.totalMeals }} Done)
                      </p>
                    </div>
                    <div class="w-8 h-8 rounded-lg bg-white/5 text-white/50 flex items-center justify-center transition-transform duration-300"
                         [class.rotate-180]="plan.expanded">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M19 9l-7 7-7-7"/>
                      </svg>
                    </div>
                  </div>
                </div>

                <!-- Plan Meals Container -->
                <div [@expandCollapse]="plan.expanded ? 'expanded' : 'collapsed'" class="overflow-hidden bg-[#15151c]/50">
                  <div class="p-5 border-t border-white/5 space-y-4">
                    
                    <!-- Compliance Bar -->
                    <div class="w-full bg-white/5 h-2.5 rounded-full overflow-hidden mb-4">
                      <div class="h-full rounded-full transition-all duration-500 ease-out" 
                           [style.width.%]="plan.compliancePercent"
                           [ngClass]="{
                             'bg-emerald-500': plan.compliancePercent >= 75,
                             'bg-amber-500': plan.compliancePercent >= 40 && plan.compliancePercent < 75,
                             'bg-rose-500': plan.compliancePercent < 40
                           }"></div>
                    </div>

                    <!-- Individual Meals list -->
                    <div class="space-y-4">
                      <div *ngFor="let meal of plan.meals" class="p-4 rounded-xl bg-white/[0.02] border border-white/5 flex flex-col md:flex-row gap-5 relative group">
                        
                        <!-- Meal Image Section (With AI mockups!) -->
                        <div class="w-full md:w-24 h-24 rounded-lg bg-[#111116] border border-white/5 relative overflow-hidden flex items-center justify-center shrink-0">
                          <img *ngIf="meal.imageUrl" [src]="meal.imageUrl" class="w-full h-full object-cover" alt="{{ meal.mealName }}">
                          <div *ngIf="!meal.imageUrl" class="flex flex-col items-center justify-center text-center p-2 text-white/20">
                            <svg class="w-6 h-6 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                            </svg>
                            <span class="text-[9px] uppercase font-bold tracking-wider text-white/30">No Image</span>
                          </div>
                        </div>

                        <!-- Meal Metadata -->
                        <div class="flex-1 space-y-1">
                          <div class="flex flex-wrap items-center gap-2">
                            <span class="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider"
                                  [ngClass]="{
                                    'bg-purple-500/10 text-purple-400 border border-purple-500/20': meal.mealType === 'Breakfast',
                                    'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20': meal.mealType === 'Lunch',
                                    'bg-amber-500/10 text-amber-400 border border-amber-500/20': meal.mealType === 'Dinner',
                                    'bg-blue-500/10 text-blue-400 border border-blue-500/20': meal.mealType === 'Snack'
                                  }">
                              {{ meal.mealType }}
                            </span>
                            <span class="text-xs text-white/50 font-bold">{{ meal.calories }} kcal</span>
                          </div>
                          
                          <h5 class="text-base font-black text-white">{{ meal.mealName }}</h5>
                          <p class="text-white/60 text-xs leading-relaxed">{{ meal.description }}</p>

                          <!-- Compliance Info -->
                          <div class="pt-2 flex items-center gap-2">
                            <div *ngIf="meal.status === 'Done'" class="flex items-center gap-1.5 text-emerald-400 font-bold text-xs">
                              <span class="p-0.5 rounded-full bg-emerald-500/20 text-emerald-400">
                                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7"/>
                                </svg>
                              </span>
                              Followed by client
                            </div>
                            <div *ngIf="meal.status === 'Skipped'" class="flex flex-col gap-1 text-rose-400 font-semibold text-xs">
                              <div class="flex items-center gap-1.5">
                                <span class="p-0.5 rounded-full bg-rose-500/20 text-rose-400">
                                  <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M6 18L18 6M6 6l12 12"/>
                                  </svg>
                                </span>
                                Not Followed
                              </div>
                              <p *ngIf="meal.ateInstead" class="text-white/50 text-[11px] bg-[#111116]/80 p-2 rounded-lg border border-white/5 italic">
                                Reason: "{{ meal.ateInstead }}"
                              </p>
                            </div>
                            <div *ngIf="meal.status === 'Pending'" class="flex items-center gap-1.5 text-white/40 font-bold text-xs">
                              <span class="w-1.5 h-1.5 rounded-full bg-white/40"></span>
                              Pending compliance tracking
                            </div>
                          </div>
                        </div>

                        <!-- Action: Delete Prescription -->
                        <button (click)="onDeleteMeal(meal.id, plan)" 
                                class="absolute top-4 right-4 p-2 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-all hover:bg-rose-500 hover:text-white"
                                title="Delete meal">
                          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                          </svg>
                        </button>
                      </div>
                    </div>

                  </div>
                </div>

              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  `,
  animations: [
    trigger('expandCollapse', [
      state('collapsed', style({ height: '0px', opacity: 0 })),
      state('expanded', style({ height: '*', opacity: 1 })),
      transition('collapsed <=> expanded', animate('300ms ease-in-out'))
    ])
  ]
})
export class DietitianCreateDietComponent implements OnInit {
  clients: ClientDto[] = [];
  selectedClient: ClientDto | null = null;
  dailyPlans: ClientDailyPlan[] = [];
  
  isSubmitting = false;
  isPlansLoading = false;

  formData: CreateDailyMealRequest = {
    userId: '',
    planDate: '',
    mealType: '',
    mealName: '',
    description: '',
    calories: 0
  };

  constructor(
    private dietitianService: DietitianService,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    // Set today as default date
    const today = new Date();
    this.formData.planDate = today.toISOString().split('T')[0];

    // Load clients who have purchased consultation membership
    this.dietitianService.getMyClients().subscribe({
      next: (clients: ClientDto[]) => {
        this.clients = clients;
      },
      error: () => this.toastr.error('Failed to load active clients', 'Error')
    });
  }

  onClientChange(): void {
    this.selectedClient = this.clients.find(c => c.userId === this.formData.userId) || null;
    this.loadClientDietPlans();
  }

  loadClientDietPlans(): void {
    if (!this.formData.userId) return;

    this.isPlansLoading = true;
    this.dietitianService.getUserDailyPlans(this.formData.userId).subscribe({
      next: (plans: ClientDailyPlan[]) => {
        // Expand the first plan by default
        this.dailyPlans = plans.map((p, i) => ({ ...p, expanded: i === 0 }));
        this.isPlansLoading = false;
      },
      error: () => {
        this.toastr.error('Failed to retrieve diet plans for client', 'Sync Error');
        this.isPlansLoading = false;
      }
    });
  }

  togglePlan(plan: ClientDailyPlan): void {
    plan.expanded = !plan.expanded;
  }

  onDeleteMeal(mealId: string, plan: ClientDailyPlan): void {
    if (!confirm('Are you sure you want to delete this prescribed meal?')) return;

    this.dietitianService.deleteMeal(mealId).subscribe({
      next: () => {
        this.toastr.success('Prescribed meal deleted successfully', 'Deleted');
        this.loadClientDietPlans();
      },
      error: (err) => {
        this.toastr.error(err.error?.message || 'Failed to delete meal', 'Error');
      }
    });
  }

  onSubmit(): void {
    if (!this.formData.userId || !this.formData.planDate || !this.formData.mealType || !this.formData.mealName || this.formData.calories == null) {
      this.toastr.error('Please verify all required fields are correctly completed.');
      return;
    }

    this.isSubmitting = true;
    this.dietitianService.createDailyMeal(this.formData).subscribe({
      next: (res: any) => {
        this.toastr.success('Diet meal prescribed successfully with Gemini AI rendering!', 'Success');
        this.isSubmitting = false;
        
        // Reset some form fields, keep user and date for convenience
        this.formData.mealType = '';
        this.formData.mealName = '';
        this.formData.description = '';
        this.formData.calories = 0;

        // Reload plans list to immediately display the newly created meal & Gemini image
        this.loadClientDietPlans();
      },
      error: (err: any) => {
        this.toastr.error(err.error?.message || 'Failed to prescribe diet meal', 'Error');
        this.isSubmitting = false;
      }
    });
  }
}
