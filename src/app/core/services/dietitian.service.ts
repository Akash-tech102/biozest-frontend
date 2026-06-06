import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface DietitianProfile {
  userId: string;
  fullName: string;
  email: string;
  specialization: string;
  bio: string;
  weeklyPrice: number;
  realtimePhotoUrl: string;
  status: string;
  createdAt: string;
  upiId?: string;
}

export interface UpdateProfileRequest {
  specialization: string;
  bio: string;
  weeklyPrice: number;
  upiId?: string;
}

export interface ClientDto {
  userId: string;
  fullName: string;
  email: string;
  membershipExpiresAt: string;
}

export interface DietitianChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  message: string;
  isRead: boolean;
  sentAt: string;
}

@Injectable({ providedIn: 'root' })
export class DietitianService {
  constructor(private http: HttpClient) {}

  getProfile(): Observable<DietitianProfile> {
    return this.http.get<DietitianProfile>(
      `${environment.apiUrl}/dietitian/profile`,
      { withCredentials: true }
    );
  }

  updateProfile(data: UpdateProfileRequest): Observable<any> {
    return this.http.put<any>(
      `${environment.apiUrl}/dietitian/profile`,
      data,
      { withCredentials: true }
    );
  }

  getMyClients(): Observable<ClientDto[]> {
    return this.http.get<ClientDto[]>(
      `${environment.apiUrl}/dietitian/my-clients`,
      { withCredentials: true }
    );
  }

  getChatHistory(userId: string): Observable<DietitianChatMessage[]> {
    return this.http.get<DietitianChatMessage[]>(
      `${environment.apiUrl}/dietitian/chat/${userId}`,
      { withCredentials: true }
    );
  }

  createDailyMeal(data: CreateDailyMealRequest): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(
      `${environment.apiUrl}/dietitian/daily-meal`,
      data,
      { withCredentials: true }
    );
  }

  getUserDailyPlans(userId: string): Observable<ClientDailyPlan[]> {
    return this.http.get<ClientDailyPlan[]>(
      `${environment.apiUrl}/dietitian/daily-plans/${userId}`,
      { withCredentials: true }
    );
  }

  deleteMeal(mealId: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(
      `${environment.apiUrl}/dietitian/daily-meal/${mealId}`,
      { withCredentials: true }
    );
  }

  getStats(): Observable<any> {
    return this.http.get<any>(
      `${environment.apiUrl}/dietitian/stats`,
      { withCredentials: true }
    );
  }
}

export interface ClientDailyPlanMeal {
  id: string;
  mealType: string;
  mealName: string;
  imageUrl?: string;
  description?: string;
  calories: number;
  status: string;
  ateInstead?: string;
}

export interface ClientDailyPlan {
  id: string;
  dayNumber: number;
  planDate: string;
  isExpired: boolean;
  expiresAt: string;
  totalMeals: number;
  doneMeals: number;
  skippedMeals: number;
  compliancePercent: number;
  meals: ClientDailyPlanMeal[];
  expanded?: boolean;
}

export interface CreateDailyMealRequest {
  userId: string;
  planDate: string; // "YYYY-MM-DD"
  mealType: string;
  mealName: string;
  description?: string;
  calories: number;
}