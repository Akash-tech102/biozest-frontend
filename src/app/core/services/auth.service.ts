import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap, catchError, shareReplay } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Router } from '@angular/router';
import { AuthResponse } from '../Models/auth.model';
import { ChatService } from './chat.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private _role: string | null = null;
  private _fullName: string | null = null;
  private _email: string | null = null;
  private _id: string | null = null;
  private _isBlocked: boolean = false;
  private _blockReason: string | null = null;
  private _profilePhotoUrl: string | null = null;
  private _profilePhotoUrlSubject = new BehaviorSubject<string | null>(null);
  profilePhotoUrl$ = this._profilePhotoUrlSubject.asObservable();

  constructor(private http: HttpClient, private router: Router, private chatService: ChatService) {}

  login(email: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(
      `${environment.apiUrl}/auth/login`,
      { email, password },
      { withCredentials: true }
    ).pipe(
      tap(res => {
        this._role = res.role;
        this._email = res.email;
        this._fullName = res.fullName;
        this._isBlocked = false;
        this.redirectByRole(res.role);
      })
    );
  }

  signup(fullName: string, email: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(
      `${environment.apiUrl}/auth/signup`,
      { fullName, email, password },
      { withCredentials: true }
    ).pipe(
      tap(res => {
        this._role = res.role;
        this._email = res.email;
        this._fullName = res.fullName;
      })
    );
  }

  dietitianSignup(formData: FormData): Observable<any> {
    return this.http.post<any>(
      `${environment.apiUrl}/auth/dietitian-signup`,
      formData,
      { withCredentials: true }
    );
  }

  forgotPassword(email: string): Observable<any> {
    return this.http.post<any>(
      `${environment.apiUrl}/auth/forgot-password`,
      { email },
      { withCredentials: true }
    );
  }

  verifyOtp(email: string, otpCode: string): Observable<any> {
    return this.http.post<any>(
      `${environment.apiUrl}/auth/verify-otp`,
      { email, otpCode },
      { withCredentials: true }
    );
  }

  resetPassword(data: { email: string; otp: string; newPassword: string }): Observable<any> {
    return this.http.post<any>(
      `${environment.apiUrl}/auth/reset-password`,
      { email: data.email, otpCode: data.otp, newPassword: data.newPassword },
      { withCredentials: true }
    );
  }

  refreshToken(): Observable<any> {
    return this.http.post<any>(
      `${environment.apiUrl}/auth/refresh-token`,
      {},
      { withCredentials: true }
    );
  }

  private _profileRequest$: Observable<any> | null = null;

  getProfile(): Observable<any> {
    if (this._profileRequest$) {
      return this._profileRequest$;
    }

    this._profileRequest$ = this.http.get<any>(
      `${environment.apiUrl}/auth/profile`,
      { withCredentials: true }
    ).pipe(
      tap(profile => {
        console.log('[AuthService] getProfile SUCCESS:', profile);
        this._id = profile.id;
        this._role = profile.role;
        this._email = profile.email;
        this._fullName = profile.fullName;
        this._profilePhotoUrl = profile.profilePhotoUrl;
        this._profilePhotoUrlSubject.next(profile.profilePhotoUrl);
      }),
      catchError(err => {
        console.error('[AuthService] getProfile FAILED:', err);
        this._profileRequest$ = null;
        throw err;
      }),
      tap(() => {
        this._profileRequest$ = null;
      }),
      shareReplay(1)
    );

    return this._profileRequest$;
  }


  logout(): void {
    this.http.post(
      `${environment.apiUrl}/auth/logout`,
      {},
      { withCredentials: true }
    ).subscribe({
      error: () => this.clearSessionAndRedirect(),
      complete: () => this.clearSessionAndRedirect()
    });
  }

  forceLogout(): void {
    this.clearSessionAndRedirect();
  }

  // Called by interceptor when backend returns 403 with blocked:true
  markAsBlocked(reason?: string): void {
    this._isBlocked = true;
    this._blockReason = reason ?? 'Your account has been blocked by the administrator.';
    this.router.navigate(['/blocked']);
  }

  updateProfilePhotoUrl(url: string | null): void {
    this._profilePhotoUrl = url;
    this._profilePhotoUrlSubject.next(url);
  }

  private clearSessionAndRedirect(): void {
    this._role = null;
    this._email = null;
    this._fullName = null;
    this._id = null;
    this._isBlocked = false;
    this._blockReason = null;
    this._profilePhotoUrl = null;
    this._profilePhotoUrlSubject.next(null);
    this.chatService.stopConnection();
    this.router.navigate(['/auth']);
  }

  isLoggedIn(): boolean { return this._role !== null; }
  getUserRole(): string | null { return this._role; }
  get isBlocked(): boolean { return this._isBlocked; }
  get blockReason(): string | null { return this._blockReason; }

  get currentUser(): { id: string; email: string; fullName: string; role: string; profilePhotoUrl?: string } | null {
    if (!this._role) return null;
    return {
      id: this._id ?? '',
      email: this._email ?? '',
      fullName: this._fullName ?? '',
      role: this._role,
      profilePhotoUrl: this._profilePhotoUrl ?? ''
    };
  }

  redirectByRole(role: string): void {
    const routes: Record<string, string> = {
      Admin: '/admin/dashboard',
      Dietitian: '/dietitian/dashboard',
      User: '/user/home'
    };
    this.router.navigate([routes[role] ?? '/auth']);
  }
}