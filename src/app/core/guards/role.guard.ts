import { Injectable } from '@angular/core';
import { CanActivate, Router, ActivatedRouteSnapshot } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class RoleGuard implements CanActivate {

  constructor(private authService: AuthService, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot): boolean | Observable<boolean> {
    const expectedRole: string = route.data['role'];
    const userRole = this.authService.getUserRole();
    console.log(`[RoleGuard] Checking... Expected: ${expectedRole}, Current: ${userRole}`);

    if (userRole) {
      if (expectedRole && userRole === expectedRole) {
        console.log('[RoleGuard] Role matches in memory.');
        return true;
      }
      console.log('[RoleGuard] Role mismatch in memory, navigating to auth.');
      this.router.navigate(['/auth']);
      return false;
    }

    console.log('[RoleGuard] Role is null, fetching profile...');
    return this.authService.getProfile().pipe(
      map(profile => {
        console.log(`[RoleGuard] Profile fetched. Profile Role: ${profile.role}`);
        if (expectedRole && profile.role === expectedRole) {
          return true;
        }
        alert(`RoleGuard Redirecting!\nExpected Role: ${expectedRole}\nActual Profile Role: ${profile.role}\nIf the actual role is 'undefined', the backend hasn't recompiled with the new changes yet!`);
        console.log('[RoleGuard] Profile role mismatch, navigating to auth.');
        this.router.navigate(['/auth']);
        return false;
      }),
      catchError((err) => {
        alert(`RoleGuard Error Redirecting!\nError fetching profile: ${err.message || 'Unknown HTTP Error (check console)'}`);
        console.log('[RoleGuard] Profile fetch failed, navigating to auth.', err);
        this.router.navigate(['/auth']);
        return of(false);
      })
    );
  }
}