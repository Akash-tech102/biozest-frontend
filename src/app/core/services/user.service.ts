import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface ApprovedDietitian {
  dietitianId: string;
  fullName: string;
  email: string;
  specialization: string;
  bio: string;
  photoUrl: string;
  weeklyPrice: number;
  hasActiveMembership: boolean;
  membershipExpiresAt?: string;
}

export interface MembershipOrder {
  orderId: string;
  amount: number;
  currency: string;
  dietitianName: string;
}

export interface MyDietitian {
  dietitianId: string;
  fullName: string;
  specialization: string;
  photoUrl: string;
  expiresAt: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  message: string;
  isRead: boolean;
  sentAt: string;
}

export interface DietPlan {
  id: string;
  title: string;
  description: string;
  planContent: string;
  dietitianName: string;
  imageUrl?: string;
  createdAt?: string;
  updatedAt?: string;
  expanded?: boolean;
}


@Injectable({ providedIn: 'root' })
export class UserService {


  constructor(private http: HttpClient) {}

  getDietitians(): Observable<ApprovedDietitian[]> {
    return this.http.get<ApprovedDietitian[]>(
      `${environment.apiUrl}/user/dietitians`,
      { withCredentials: true }
    );
  }

  createMembershipOrder(dietitianId: string): Observable<MembershipOrder> {
    return this.http.post<MembershipOrder>(
      `${environment.apiUrl}/user/membership/create-order`,
      { dietitianId },
      { withCredentials: true }
    );
  }

  verifyPayment(data: {
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
  }): Observable<any> {
    return this.http.post<any>(
      `${environment.apiUrl}/user/membership/verify-payment`,
      data,
      { withCredentials: true }
    );
  }

  getMyDietitians(): Observable<MyDietitian[]> {
    return this.http.get<MyDietitian[]>(
      `${environment.apiUrl}/user/my-dietitians`,
      { withCredentials: true }
    );
  }

  getChatHistory(dietitianId: string): Observable<ChatMessage[]> {
    return this.http.get<ChatMessage[]>(
      `${environment.apiUrl}/user/chat/${dietitianId}`,
      { withCredentials: true }
    );
  }

  getDietPlans(): Observable<DietPlan[]> {
    return this.http.get<DietPlan[]>(
      `${environment.apiUrl}/user/diet-plans`,
      { withCredentials: true }
    );
  }

  getTodayDiet(): Observable<TodayDietPlan | null> {
    return this.http.get<TodayDietPlan | null>(
      `${environment.apiUrl}/user/today-diet`,
      { withCredentials: true }
    );
  }

  getUserDailyPlans(): Observable<UserDailyPlan[]> {
    return this.http.get<UserDailyPlan[]>(
      `${environment.apiUrl}/user/daily-plans`,
      { withCredentials: true }
    );
  }

  trackMeal(data: { mealId: string; status: number; ateInstead?: string }): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(
      `${environment.apiUrl}/user/track-meal`,
      data,
      { withCredentials: true }
    );
  }
}

export interface UserDailyPlanMeal {
  id: string;
  mealType: string;
  mealName: string;
  imageUrl?: string;
  description?: string;
  calories: number;
  status: string;
  ateInstead?: string;
}

export interface UserDailyPlan {
  id: string;
  dayNumber: number;
  planDate: string;
  isExpired: boolean;
  expiresAt: string;
  totalMeals: number;
  doneMeals: number;
  skippedMeals: number;
  compliancePercent: number;
  dietitianName: string;
  meals: UserDailyPlanMeal[];
  expanded?: boolean;
}

export interface TodayMeal {
  id: string;
  mealType: string;
  mealName: string;
  imageUrl?: string;
  description?: string;
  calories: number;
  status: string;
  ateInstead?: string;
}

export interface TodayDietPlan {
  id: string;
  dayNumber: number;
  planDate: string;
  dietitianName: string;
  expiresAt: string;
  totalMeals: number;
  doneMeals: number;
  skippedMeals: number;
  meals: TodayMeal[];
}

export enum MealStatus {
  Pending = 1,
  Done = 2,
  Skipped = 3
}