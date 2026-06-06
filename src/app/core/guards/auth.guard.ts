import { Injectable } from '@angular/core';
import { CanActivate, Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { Observable, map, catchError, of } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {

  constructor(private authService: AuthService, private router: Router) {}

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<boolean> | boolean {
    console.log('[AuthGuard] Checking...');
    if (this.authService.isLoggedIn()) {
      console.log('[AuthGuard] Already logged in.');
      return true;
    }

    console.log('[AuthGuard] Not logged in, fetching profile...');
    return this.authService.getProfile().pipe(
      map(() => {
        console.log('[AuthGuard] Profile fetched successfully.');
        return true;
      }),
      catchError((err) => {
        alert(`AuthGuard Error Redirecting!\nError fetching profile: ${err.message || 'Unknown HTTP Error (check console)'}\nThis usually means the access cookie is missing or the backend returned 401 Unauthorized.`);
        console.log('[AuthGuard] Profile fetch failed, navigating to auth.', err);
        this.router.navigate(['/auth'], { queryParams: { returnUrl: state.url } });
        return of(false);
      })
    );
  }
}