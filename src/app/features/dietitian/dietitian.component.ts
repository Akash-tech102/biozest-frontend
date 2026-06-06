import { Component } from '@angular/core';

@Component({
  selector: 'app-dietitian',
  template: `
    <div class="dietitian-module-theme">
      <app-shell [navLinks]="links">
        <router-outlet></router-outlet>
      </app-shell>
    </div>
  `
})
export class DietitianComponent {
  links = [
    { label: 'Dashboard', path: '/dietitian/dashboard', icon: '', iconName: 'overview', mobileLabel: 'Home' },
    { label: 'Create Diet', path: '/dietitian/create-diet', icon: '', iconName: 'plans', mobileLabel: 'Create' },
    { label: 'My Clients Chat', path: '/dietitian/chat', icon: '', iconName: 'chat', mobileLabel: 'Chat' },
    { label: 'My Profile', path: '/dietitian/profile', icon: '', iconName: 'dietitians', mobileLabel: 'Profile' }
  ];
}
