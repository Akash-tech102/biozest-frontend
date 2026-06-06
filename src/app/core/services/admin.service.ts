import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface PendingDietitian {
  userId: string;
  fullName: string;
  email: string;
  specialization: string;
  certificateUrl: string;
  idProofUrl: string;
  licenseUrl: string;
  realtimePhotoUrl: string;
  status: string;
  submittedAt: string;
}

export interface AdminUser {
  id: string;
  fullName: string;
  email: string;
  role: string;
  isBlocked: boolean;
  isApproved: boolean;
  isEmailVerified: boolean;
  blockReason: string | null;
  createdAt: string;
}

export interface AdminDietitian {
  id: string;
  fullName: string;
  email: string;
  specialization: string;
  status: string;
  isBlocked: boolean;
  isApproved: boolean;
  blockReason: string | null;
  realtimePhotoUrl: string | null;
  createdAt: string;
}

export interface ReviewRequest {
  dietitianUserId: string;
  decision: number;
  remarks?: string;
}

@Injectable({ providedIn: 'root' })
export class AdminService {

  constructor(private http: HttpClient) {}

  getPendingDietitians(): Observable<PendingDietitian[]> {
    return this.http.get<PendingDietitian[]>(
      `${environment.apiUrl}/admin/pending-dietitians`,
      { withCredentials: true }
    );
  }

  reviewDietitian(data: ReviewRequest): Observable<any> {
    return this.http.post<any>(
      `${environment.apiUrl}/admin/review-dietitian`,
      data,
      { withCredentials: true }
    );
  }

  getAllUsers(): Observable<AdminUser[]> {
    return this.http.get<AdminUser[]>(
      `${environment.apiUrl}/admin/users`,
      { withCredentials: true }
    );
  }

  getAllDietitians(): Observable<AdminDietitian[]> {
    return this.http.get<AdminDietitian[]>(
      `${environment.apiUrl}/admin/dietitians`,
      { withCredentials: true }
    );
  }

  blockUser(userId: string, reason: string): Observable<any> {
    return this.http.post<any>(
      `${environment.apiUrl}/admin/block/${userId}`,
      { reason },
      { withCredentials: true }
    );
  }

  unblockUser(userId: string): Observable<any> {
    return this.http.post<any>(
      `${environment.apiUrl}/admin/unblock/${userId}`,
      {},
      { withCredentials: true }
    );
  }

  getStats(): Observable<any> {
    return this.http.get<any>(
      `${environment.apiUrl}/admin/stats`,
      { withCredentials: true }
    );
  }

  getSystemSettings(): Observable<any> {
    return this.http.get<any>(
      `${environment.apiUrl}/admin/settings`,
      { withCredentials: true }
    );
  }

  updateSystemSettings(platformFeePercentage: number): Observable<any> {
    return this.http.put<any>(
      `${environment.apiUrl}/admin/settings`,
      { platformFeePercentage },
      { withCredentials: true }
    );
  }

  getAllMemberships(): Observable<any[]> {
    return this.http.get<any[]>(
      `${environment.apiUrl}/admin/memberships`,
      { withCredentials: true }
    );
  }

  markMembershipPaid(id: string): Observable<any> {
    return this.http.post<any>(
      `${environment.apiUrl}/admin/memberships/${id}/mark-paid`,
      {},
      { withCredentials: true }
    );
  }
}