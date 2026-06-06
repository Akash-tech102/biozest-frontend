import { Component, Input, OnInit } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-shell',
  templateUrl: './shell.component.html'
})
export class ShellComponent implements OnInit {
  @Input() navLinks: { label: string, path: string, icon: string, iconName?: string, mobileLabel?: string }[] = [];
  
  isMobileMenuOpen = false;
  isDesktopSidebarCollapsed = false;

  userInitials = 'U';
  userName = 'User';
  userRole = 'Role';
  profilePhotoUrl = '';
  pageTitle = 'Dashboard';

  get displayRole(): string {
    const role = (this.userRole || '').toString().trim().toLowerCase();
    if (role && role !== 'role') {
      if (role.includes('diet')) return 'Dietitian';
      if (role.includes('admin')) return 'Admin';
      if (role.includes('user')) return 'User';
      return role.charAt(0).toUpperCase() + role.slice(1);
    }

    if (this.router.url.includes('/dietitian')) return 'Dietitian';
    if (this.router.url.includes('/admin')) return 'Admin';
    return 'User';
  }

  constructor(private authService: AuthService, private router: Router) {
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: any) => {
      this.updatePageTitle(event.urlAfterRedirects);
    });
  }

  ngOnInit() {
    // Initial sync from cached currentUser if present
    const user = this.authService.currentUser;
    if (user) {
      this.userName = user.fullName || 'User';
      this.userRole = user.role || 'Role';
      this.userInitials = this.userName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() || 'U';
      this.profilePhotoUrl = user.profilePhotoUrl || '';
    }

    // Subscribe to real-time profile photo changes
    this.authService.profilePhotoUrl$.subscribe(url => {
      this.profilePhotoUrl = url || '';
    });

    // Dynamic call to load/update profile data
    this.authService.getProfile().subscribe({
      next: (profile) => {
        if (profile) {
          this.userName = profile.fullName || 'User';
          this.userRole = profile.role || 'Role';
          this.userInitials = this.userName.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase() || 'U';
          this.profilePhotoUrl = profile.profilePhotoUrl || '';
        }
      },
      error: () => {}
    });

    this.updatePageTitle(this.router.url);
  }

  updatePageTitle(url: string) {
    // Basic mapping from URL to title based on navLinks
    const link = this.navLinks.find(l => url.includes(l.path));
    if (link) {
      this.pageTitle = link.label;
    } else {
      this.pageTitle = 'BioZest';
    }
  }

  toggleMobileMenu() {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
  }

  toggleDesktopSidebar() {
    this.isDesktopSidebarCollapsed = !this.isDesktopSidebarCollapsed;
  }

  closeMobileMenu() {
    this.isMobileMenuOpen = false;
  }

  logout() {
    this.authService.logout();
  }
}
