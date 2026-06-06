import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';
import { UserService, TodayDietPlan, TodayMeal, MealStatus, DietPlan } from '../../../core/services/user.service';
import { ToastrService } from 'ngx-toastr';
import { trigger, state, style, transition, animate } from '@angular/animations';

@Component({
  selector: 'app-user-dashboard',
  templateUrl: './dashboard.component.html',
  animations: [
    trigger('expandCollapse', [
      state('collapsed', style({ height: '0px', opacity: 0 })),
      state('expanded', style({ height: '*', opacity: 1 })),
      transition('collapsed <=> expanded', animate('300ms ease-in-out'))
    ])
  ]
})
export class UserDashboardComponent implements OnInit {
  userName = '';
  todayPlan: TodayDietPlan | null = null;
  isLoading = true;
  // New diet plan section
  dietPlans: DietPlan[] = [];
  isDietPlansLoading = false;

  // For tracking form
  trackingMealId: string | null = null;
  ateInstead = '';

  constructor(
    private authService: AuthService,
    private userService: UserService,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    const user = this.authService.currentUser;
    if (user) {
      this.userName = user.fullName.split(' ')[0];
    } else {
      this.authService.getProfile().subscribe({
        next: (profile) => {
          if (profile) {
            this.userName = profile.fullName.split(' ')[0];
          }
        },
        error: () => {}
      });
    }

    this.loadTodayPlan();
    this.loadDietPlans();
  }

  loadTodayPlan(): void {
    this.isLoading = true;
    this.userService.getTodayDiet().subscribe({
      next: (plan) => {
        this.todayPlan = plan;
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      }
    });
  }

  loadDietPlans(): void {
    this.isDietPlansLoading = true;
    this.userService.getDietPlans().subscribe({
      next: data => {
        this.dietPlans = data.map((p, i) => ({ ...p, expanded: i === 0 }));
        this.isDietPlansLoading = false;
      },
      error: () => {
        this.isDietPlansLoading = false;
        this.toastr.error('Failed to load diet plans.', 'Error');
      }
    });
  }

  togglePlan(plan: any): void {
    plan.expanded = !plan.expanded;
  }

  get progressPercentage(): number {
    if (!this.todayPlan || this.todayPlan.totalMeals === 0) return 0;
    return Math.round((this.todayPlan.doneMeals / this.todayPlan.totalMeals) * 100);
  }

  get caloriesConsumed(): number {
    if (!this.todayPlan) return 0;
    return this.todayPlan.meals
      .filter(m => m.status === 'Done')
      .reduce((sum, m) => sum + m.calories, 0);
  }

  get totalCalories(): number {
    if (!this.todayPlan) return 0;
    return this.todayPlan.meals.reduce((sum, m) => sum + m.calories, 0);
  }

  trackMeal(mealId: string, status: MealStatus, ateInstead?: string): void {
    this.userService.trackMeal({ mealId, status, ateInstead }).subscribe({
      next: () => {
        this.toastr.success('Meal tracked successfully');
        this.trackingMealId = null;
        this.ateInstead = '';
        this.loadTodayPlan();
      },
      error: (err) => {
        this.toastr.error(err.error?.message || 'Failed to track meal');
      }
    });
  }

  openSkipDialog(mealId: string): void {
    this.trackingMealId = mealId;
    this.ateInstead = '';
  }

  confirmSkip(): void {
    if (this.trackingMealId) {
      this.trackMeal(this.trackingMealId, MealStatus.Skipped, this.ateInstead);
    }
  }

  cancelSkip(): void {
    this.trackingMealId = null;
    this.ateInstead = '';
  }
}
