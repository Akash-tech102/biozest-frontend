import { Component } from '@angular/core';

@Component({
  selector: 'app-admin',
  template: `
    <div class="admin-module-theme">
      <app-shell [navLinks]="links">
        <router-outlet></router-outlet>
      </app-shell>
    </div>
  `
})
export class AdminComponent {
  links = [
    { label: 'Dashboard', path: '/admin/dashboard', icon: '', iconName: 'overview', mobileLabel: 'Home' },
    { label: 'Manage Users', path: '/admin/manage-users', icon: '', iconName: 'dietitians', mobileLabel: 'Users' },
    { label: 'Manage Dietitians', path: '/admin/manage-dietitians', icon: '', iconName: 'search', mobileLabel: 'Experts' },
    { label: 'Pending Dietitians', path: '/admin/pending-dietitians', icon: '', iconName: 'plans', mobileLabel: 'Pending' },
    { label: 'Payments & Fees', path: '/admin/payments', icon: '', iconName: 'payment', mobileLabel: 'Payments' }
  ];
}
