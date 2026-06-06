import { Injectable } from '@angular/core';
import {
  HttpRequest, HttpHandler, HttpEvent,
  HttpInterceptor, HttpErrorResponse
} from '@angular/common/http';
import { Observable, throwError, BehaviorSubject } from 'rxjs';
import { catchError, filter, take, switchMap } from 'rxjs/operators';
import { AuthService } from '../services/auth.service';
import { Router } from '@angular/router';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  private isRefreshing = false;
  private refreshTokenSubject = new BehaviorSubject<any>(null);

  constructor(private authService: AuthService, private router: Router) {}

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    request = request.clone({ withCredentials: true });

    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        // Handle blocked user — 403 with { blocked: true }
       // To this:
if (error.status === 403) {
  const body = error.error;
  if (body && body.blocked === true) {
    this.authService.markAsBlocked(body.message);
  }
  // Just throw — don't redirect on every 403
  return throwError(() => error);
}

        // Handle 401 — try refresh token
        if (error.status === 401 && !this.isExcludedUrl(request.url)) {
          return this.handle401Error(request, next);
        }

        return throwError(() => error);
      })
    );
  }

  private isExcludedUrl(url: string): boolean {
    return ['/login', '/signup', '/dietitian-signup', '/forgot-password',
            '/verify-otp', '/reset-password', '/refresh-token']
      .some(u => url.includes(u));
  }

  private handle401Error(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    if (!this.isRefreshing) {
      this.isRefreshing = true;
      this.refreshTokenSubject.next(null);

      return this.authService.refreshToken().pipe(
        switchMap(() => {
          this.isRefreshing = false;
          this.refreshTokenSubject.next(true);
          return next.handle(request);
        }),
        catchError(err => {
          this.isRefreshing = false;
          this.authService.forceLogout();
          return throwError(() => err);
        })
      );
    }

    return this.refreshTokenSubject.pipe(
      filter(result => result !== null),
      take(1),
      switchMap(() => next.handle(request))
    );
  }
} 