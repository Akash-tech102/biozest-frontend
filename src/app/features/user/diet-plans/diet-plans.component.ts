import { Component, OnInit } from '@angular/core';
import { trigger, state, style, transition, animate } from '@angular/animations';
import { UserService, DietPlan, UserDailyPlan, UserDailyPlanMeal, MealStatus } from '../../../core/services/user.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-user-diet-plans',
  template: `
    <div class="p-6 max-w-6xl mx-auto space-y-8 animate-fadeIn bg-gray-50 min-h-screen">
      
      <!-- Top Title and Switcher -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 class="text-3xl font-bold text-gray-800 tracking-tight mb-2 flex items-center gap-3">
            <span class="p-2.5 rounded-2xl bg-violet-50 text-violet-600 border border-violet-100">
              <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3"/>
              </svg>
            </span>
            My Diet Center
          </h2>
          <p class="text-gray-500 font-medium">Review your daily meals with AI visuals, track compliance, and view high-level dietitian prescriptions.</p>
        </div>

        <!-- Custom HSL Segmented Control Tabs -->
        <div class="flex bg-violet-50 p-1.5 rounded-2xl border border-violet-100 shadow-inner">
          <button (click)="activeTab = 'daily'"
                  [ngClass]="activeTab === 'daily' ? 'bg-violet-600 text-white shadow-md' : 'text-gray-600 hover:text-violet-700'"
                  class="px-5 py-3 rounded-xl font-bold text-sm transition-all duration-300 active:scale-95 flex items-center gap-2">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2"/>
            </svg>
            Daily Nutrition Log
          </button>
          <button (click)="activeTab = 'general'"
                  [ngClass]="activeTab === 'general' ? 'bg-violet-600 text-white shadow-md' : 'text-gray-600 hover:text-violet-700'"
                  class="px-5 py-3 rounded-xl font-bold text-sm transition-all duration-300 active:scale-95 flex items-center gap-2">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/>
            </svg>
            Prescriptions Guidelines
          </button>
        </div>
      </div>

      <!-- Tab 1: Daily Diet Tracker -->
      <div *ngIf="activeTab === 'daily'" class="space-y-6 animate-fadeIn">
        
        <!-- Overall Stats Summary -->
        <div *ngIf="dailyPlans.length > 0" class="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div class="bg-white border border-violet-100 rounded-3xl p-6 shadow-md hover:shadow-lg transition-all duration-200 flex items-center gap-4 relative overflow-hidden">
            <div class="absolute -right-8 -top-8 w-20 h-20 bg-emerald-500/5 rounded-full blur-2xl"></div>
            <div class="p-3 bg-emerald-50 border border-emerald-100 text-emerald-600 rounded-2xl shrink-0">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
            </div>
            <div>
              <p class="text-xs text-gray-500 font-bold uppercase tracking-wider">Average Compliance</p>
              <h4 class="text-2xl font-bold text-emerald-600 mt-0.5">{{ averageCompliance }}%</h4>
            </div>
          </div>

          <div class="bg-white border border-violet-100 rounded-3xl p-6 shadow-md hover:shadow-lg transition-all duration-200 flex items-center gap-4 relative overflow-hidden">
            <div class="absolute -right-8 -top-8 w-20 h-20 bg-violet-500/5 rounded-full blur-2xl"></div>
            <div class="p-3 bg-violet-50 border border-violet-100 text-violet-600 rounded-2xl shrink-0">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
            </div>
            <div>
              <p class="text-xs text-gray-500 font-bold uppercase tracking-wider">Total Prescribed Meals</p>
              <h4 class="text-2xl font-bold text-gray-800 mt-0.5">{{ totalMealsCount }}</h4>
            </div>
          </div>

          <div class="bg-white border border-violet-100 rounded-3xl p-6 shadow-md hover:shadow-lg transition-all duration-200 flex items-center gap-4 relative overflow-hidden">
            <div class="absolute -right-8 -top-8 w-20 h-20 bg-rose-500/5 rounded-full blur-2xl"></div>
            <div class="p-3 bg-rose-50 border border-rose-100 text-rose-600 rounded-2xl shrink-0">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
            </div>
            <div>
              <p class="text-xs text-gray-500 font-bold uppercase tracking-wider">Skipped Prescriptions</p>
              <h4 class="text-2xl font-bold text-rose-600 mt-0.5">{{ skippedMealsCount }}</h4>
            </div>
          </div>
        </div>

        <div *ngIf="isDailyLoading" class="flex justify-center py-20">
          <div class="w-12 h-12 border-4 border-violet-600 border-t-transparent rounded-full animate-spin"></div>
        </div>

        <!-- Empty State -->
        <div *ngIf="!isDailyLoading && dailyPlans.length === 0"
             class="bg-white rounded-[32px] p-12 border border-violet-100 flex flex-col items-center justify-center text-center shadow-md">
          <div class="w-20 h-20 rounded-[24px] bg-violet-50 border border-violet-100 flex items-center justify-center text-violet-400 mb-6">
            <svg class="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
            </svg>
          </div>
          <h3 class="text-xl font-bold text-gray-800 mb-2">No Daily Diet Track Yet</h3>
          <p class="text-gray-500 text-sm max-w-sm">Your dietitian hasn't prescribed day-by-day scheduled meals yet. Reach out via chat or look out for guidelines!</p>
        </div>

        <!-- Daily Diet Plans Timeline -->
        <div class="space-y-4" *ngIf="!isDailyLoading && dailyPlans.length > 0">
          <div *ngFor="let plan of dailyPlans"
               [class.border-l-4]="plan.expanded"
               [class.border-l-violet-600]="plan.expanded"
               class="bg-white rounded-[28px] border border-violet-100 shadow-md hover:shadow-lg transition-all duration-200 overflow-hidden">

            <!-- Card Header -->
            <div (click)="togglePlan(plan)"
                 class="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer hover:bg-violet-50 bg-white transition-colors">
              <div class="flex items-center space-x-4">
                <div class="w-12 h-12 rounded-2xl bg-violet-50 text-violet-600 flex items-center justify-center font-bold border border-violet-100 shrink-0">
                  Day {{ plan.dayNumber }}
                </div>
                <div>
                  <h3 class="text-lg font-bold text-gray-800">{{ plan.planDate }}</h3>
                  <div class="text-xs text-gray-500 mt-0.5">
                    Prescribed by <span class="font-bold text-gray-700">{{ plan.dietitianName }}</span>
                  </div>
                </div>
              </div>

              <!-- Compliance summary and toggle icon -->
              <div class="flex items-center gap-4">
                <div class="text-right hidden sm:block">
                  <p class="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Day Compliance</p>
                  <p class="text-sm font-black mt-0.5" [ngClass]="{
                    'text-emerald-600': plan.compliancePercent >= 75,
                    'text-amber-600': plan.compliancePercent >= 40 && plan.compliancePercent < 75,
                    'text-rose-600': plan.compliancePercent < 40
                  }">
                    {{ plan.compliancePercent }}%
                  </p>
                </div>
                <div class="w-8 h-8 rounded-lg bg-violet-50 text-violet-600 flex items-center justify-center transition-transform duration-300"
                     [class.rotate-180]="plan.expanded">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M19 9l-7 7-7-7"/>
                  </svg>
                </div>
              </div>
            </div>

            <!-- Card Body / Meals Checklist -->
            <div [@expandCollapse]="plan.expanded ? 'expanded' : 'collapsed'" class="overflow-hidden bg-violet-50 border-t border-violet-100">
              <div class="p-6 space-y-6">
                
                <!-- Compliance Bar -->
                <div class="w-full bg-violet-100/50 h-2 rounded-full overflow-hidden">
                  <div class="h-full rounded-full transition-all duration-500 ease-out" 
                       [style.width.%]="plan.compliancePercent"
                       [ngClass]="{
                         'bg-emerald-500': plan.compliancePercent >= 75,
                         'bg-amber-500': plan.compliancePercent >= 40 && plan.compliancePercent < 75,
                         'bg-rose-500': plan.compliancePercent < 40
                       }"></div>
                </div>

                <!-- Meals Grid -->
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div *ngFor="let meal of plan.meals" 
                       class="p-4 rounded-2xl border transition-all duration-300 flex flex-col sm:flex-row gap-4 relative group"
                       [ngClass]="{
                         'bg-white border-violet-100 hover:border-violet-200': meal.status === 'Pending',
                         'bg-emerald-50 border border-emerald-200 text-emerald-700': meal.status === 'Done',
                         'bg-orange-50 border border-orange-200 text-orange-700 opacity-80': meal.status === 'Skipped'
                       }">
                    
                    <!-- Meal Image (AI Rendered!) -->
                    <div class="w-20 h-20 rounded-xl bg-violet-50 border border-violet-100 relative overflow-hidden flex items-center justify-center shrink-0">
                      <img *ngIf="meal.imageUrl" [src]="meal.imageUrl" class="w-full h-full object-cover" alt="meal">
                      <div *ngIf="!meal.imageUrl" class="flex flex-col items-center justify-center text-violet-400">
                        <svg class="w-5 h-5 mb-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z"/>
                        </svg>
                        <span class="text-[8px] font-black uppercase tracking-wider text-violet-400">AI Image</span>
                      </div>
                    </div>

                    <!-- Meal Text -->
                    <div class="flex-1 space-y-1">
                      <div class="flex items-center gap-2">
                        <span class="px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider"
                              [ngClass]="{
                                'bg-purple-100 text-purple-700 border border-purple-200': meal.mealType === 'Breakfast',
                                'bg-emerald-100 text-emerald-700 border border-emerald-200': meal.mealType === 'Lunch',
                                'bg-amber-100 text-amber-700 border border-amber-200': meal.mealType === 'Dinner',
                                'bg-blue-100 text-blue-700 border border-blue-200': meal.mealType === 'Snack'
                              }">
                          {{ meal.mealType }}
                        </span>
                        <span class="text-xs text-gray-500 font-bold">{{ meal.calories }} kcal</span>
                      </div>
                      <h4 class="text-base font-bold text-gray-800">{{ meal.mealName }}</h4>
                      <p class="text-xs text-gray-500 leading-relaxed max-w-sm">{{ meal.description }}</p>

                      <!-- Skipped Alternate Info -->
                      <div *ngIf="meal.status === 'Skipped' && meal.ateInstead" class="mt-2 p-2 bg-orange-50 border border-orange-200 rounded-lg text-[11px] font-medium text-orange-700 italic">
                        Reason: "{{ meal.ateInstead }}"
                      </div>

                      <!-- Interactive Compliance: Did you follow the diet? (Yes/No) -->
                      <div class="pt-3">
                        <div *ngIf="meal.status === 'Pending'" class="flex gap-2">
                          <button (click)="openSkipModal(meal.id)" 
                                  class="px-4 py-2 rounded-lg font-bold text-xs bg-rose-50 border border-rose-200 text-rose-600 hover:bg-rose-600 hover:text-white transition-all duration-200 hover:scale-[1.02] active:scale-95">
                            No, Skipped
                          </button>
                          <button (click)="trackMeal(meal.id, 2)" 
                                  class="px-4 py-2 rounded-lg font-bold text-xs bg-emerald-600 text-white hover:bg-emerald-700 shadow-md shadow-emerald-600/10 transition-all duration-200 hover:scale-[1.02] active:scale-95 flex items-center gap-1.5">
                            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7"/>
                            </svg>
                            Yes, Followed
                          </button>
                        </div>

                        <!-- Tracked Badges -->
                        <div *ngIf="meal.status === 'Done'" class="flex items-center gap-1 text-emerald-700 font-bold text-xs bg-emerald-50 border border-emerald-100 px-3 py-1.5 rounded-lg w-fit">
                          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                          </svg>
                          Followed
                        </div>

                        <div *ngIf="meal.status === 'Skipped'" class="flex items-center gap-1 text-rose-700 font-bold text-xs bg-rose-50 border border-rose-100 px-3 py-1.5 rounded-lg w-fit">
                          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2"/>
                          </svg>
                          Skipped Plan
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

      <!-- Tab 2: General Guideline Prescriptions -->
      <div *ngIf="activeTab === 'general'" class="space-y-6 animate-fadeIn">
        
        <div *ngIf="isLoading" class="flex justify-center py-20">
          <div class="w-12 h-12 border-4 border-violet-600 border-t-transparent rounded-full animate-spin"></div>
        </div>

        <div *ngIf="!isLoading && plans.length === 0"
             class="bg-white rounded-[32px] p-12 border border-violet-100 flex flex-col items-center justify-center text-center shadow-md">
          <div class="w-20 h-20 rounded-[24px] bg-violet-50 border border-violet-100 flex items-center justify-center text-violet-400 mb-6">
            <svg class="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/>
            </svg>
          </div>
          <h3 class="text-xl font-bold text-gray-800 mb-2">No Guideline Prescriptions</h3>
          <p class="text-gray-500 text-sm max-w-sm">You haven't received general high-level diet templates or guidelines yet.</p>
        </div>

        <div class="space-y-4" *ngIf="!isLoading && plans.length > 0">
          <div *ngFor="let plan of plans"
               [class.border-l-4]="plan.expanded"
               [class.border-l-violet-600]="plan.expanded"
               class="bg-white rounded-[28px] border border-violet-100 shadow-md hover:shadow-lg transition-all duration-200 overflow-hidden">

            <div (click)="toggleGeneralPlan(plan)"
                 class="p-6 flex items-center justify-between cursor-pointer hover:bg-violet-50 bg-white transition-colors">
              <div class="flex items-center space-x-4">
                <div class="w-12 h-12 rounded-2xl bg-violet-50 text-violet-600 flex items-center justify-center border border-violet-100 shrink-0">
                  <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                  </svg>
                </div>
                <div>
                  <h3 class="text-lg font-bold text-gray-800">{{ plan.title }}</h3>
                  <div class="text-xs text-gray-500 mt-0.5">
                    By {{ plan.dietitianName }} &bull; {{ plan.createdAt | date:'mediumDate' }}
                  </div>
                </div>
              </div>
              <div class="text-violet-600 transform transition-transform duration-300"
                   [class.rotate-180]="plan.expanded">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
                </svg>
              </div>
            </div>

            <div [@expandCollapse]="plan.expanded ? 'expanded' : 'collapsed'" class="overflow-hidden bg-violet-50 border-t border-violet-100">
              <div class="p-6 bg-violet-50">
                <p class="text-gray-700 text-sm mb-5 leading-relaxed">{{ plan.description }}</p>
                <img *ngIf="plan.imageUrl" [src]="plan.imageUrl" class="w-full max-h-80 object-cover rounded-2xl mb-5 border border-violet-100" alt="guideline banner"/>
                <pre class="text-xs text-gray-700 font-mono whitespace-pre-wrap max-h-96 overflow-y-auto p-4 bg-white rounded-2xl border border-violet-100 leading-5">{{ plan.planContent }}</pre>
              </div>
            </div>

          </div>
        </div>
      </div>

    </div>

    <!-- Premium Skip Meal Reason Prompt Modal -->
    <div *ngIf="skippingMealId" class="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div class="absolute inset-0 bg-violet-950/40 backdrop-blur-md transition-opacity" (click)="cancelSkip()"></div>
      
      <div class="bg-white border border-violet-100 rounded-[32px] p-8 max-w-md w-full relative z-10 shadow-2xl animate-in zoom-in-95 duration-200">
        <div class="absolute -right-16 -top-16 w-32 h-32 bg-violet-500/10 rounded-full blur-3xl"></div>
        
        <h3 class="text-2xl font-bold text-gray-800 mb-2">Skip Diet Meal</h3>
        <p class="text-gray-500 font-medium text-xs uppercase tracking-wider mb-6">Let your dietitian know the details</p>
        
        <div class="mb-6">
          <label class="block text-xs font-bold text-gray-600 mb-2 uppercase tracking-widest">Reason / What you ate instead</label>
          <textarea [(ngModel)]="skipReason" rows="3" placeholder="e.g. Had high protein soup at a business lunch / No appetite..." 
                    class="w-full bg-gray-50 border border-gray-200 rounded-2xl px-4 py-3 text-gray-800 font-medium focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all"></textarea>
        </div>
        
        <div class="flex gap-4">
          <button (click)="cancelSkip()" class="flex-1 px-6 py-3.5 rounded-xl font-bold text-gray-600 bg-gray-50 border border-gray-200 hover:bg-gray-100 transition-colors">
            Cancel
          </button>
          <button (click)="confirmSkip()" 
                  [disabled]="!skipReason.trim()"
                  class="flex-1 px-6 py-3.5 rounded-xl font-bold text-white bg-orange-500 hover:bg-orange-600 shadow-lg shadow-orange-500/10 transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
            Confirm Skip
          </button>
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
export class UserDietPlansComponent implements OnInit {
  activeTab: 'daily' | 'general' = 'daily';
  
  // General Guidelines Tab
  plans: DietPlan[] = [];
  isLoading = false;

  // Daily tracker Tab
  dailyPlans: UserDailyPlan[] = [];
  isDailyLoading = false;

  // Skipped meal modal fields
  skippingMealId: string | null = null;
  skipReason = '';

  constructor(
    private userService: UserService,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.loadGeneralPlans();
    this.loadDailyPlans();
  }

  loadGeneralPlans(): void {
    this.isLoading = true;
    this.userService.getDietPlans().subscribe({
      next: data => {
        this.plans = data.map((p, i) => ({ ...p, expanded: i === 0 }));
        this.isLoading = false;
      },
      error: () => {
        this.toastr.error('Failed to load general diet guidelines.', 'Error');
        this.isLoading = false;
      }
    });
  }

  loadDailyPlans(): void {
    this.isDailyLoading = true;
    this.userService.getUserDailyPlans().subscribe({
      next: plans => {
        // Expand the first daily plan by default
        this.dailyPlans = plans.map((p, i) => ({ ...p, expanded: i === 0 }));
        this.isDailyLoading = false;
      },
      error: () => {
        this.toastr.error('Failed to synchronize daily diet schedules.', 'Error');
        this.isDailyLoading = false;
      }
    });
  }

  toggleGeneralPlan(plan: DietPlan): void {
    plan.expanded = !plan.expanded;
  }

  togglePlan(plan: UserDailyPlan): void {
    plan.expanded = !plan.expanded;
  }

  // Get metrics
  get averageCompliance(): number {
    if (this.dailyPlans.length === 0) return 0;
    const sum = this.dailyPlans.reduce((acc, val) => acc + val.compliancePercent, 0);
    return Math.round(sum / this.dailyPlans.length);
  }

  get totalMealsCount(): number {
    return this.dailyPlans.reduce((acc, val) => acc + val.totalMeals, 0);
  }

  get skippedMealsCount(): number {
    return this.dailyPlans.reduce((acc, val) => acc + val.skippedMeals, 0);
  }

  trackMeal(mealId: string, status: MealStatus, ateInstead?: string): void {
    this.userService.trackMeal({ mealId, status, ateInstead }).subscribe({
      next: () => {
        this.toastr.success(status === 2 ? 'Meal tracked successfully!' : 'Diet plan adjusted.', 'Saved');
        this.skippingMealId = null;
        this.skipReason = '';
        this.loadDailyPlans();
      },
      error: (err) => {
        this.toastr.error(err.error?.message || 'Failed to update compliance tracking', 'Error');
      }
    });
  }

  openSkipModal(mealId: string): void {
    this.skippingMealId = mealId;
    this.skipReason = '';
  }

  confirmSkip(): void {
    if (this.skippingMealId && this.skipReason.trim()) {
      this.trackMeal(this.skippingMealId, 3, this.skipReason);
    }
  }

  cancelSkip(): void {
    this.skippingMealId = null;
    this.skipReason = '';
  }
}