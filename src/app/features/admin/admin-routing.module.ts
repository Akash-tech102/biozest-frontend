import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { AdminComponent } from './admin.component';
import { AdminDashboardComponent } from './dashboard/dashboard.component';
import { AdminPendingDietitiansComponent } from './pending-dietitians/pending-dietitians.component';
import { AdminManageUsersComponent } from './manage-users/manage-users.component';
import { AdminManageDietitiansComponent } from './manage-dietitians/manage-dietitians.component';
import { AdminPaymentsComponent } from './payments/payments.component';

const routes: Routes = [
  {
    path: '',
    component: AdminComponent,
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: AdminDashboardComponent },
      { path: 'pending-dietitians', component: AdminPendingDietitiansComponent },
      { path: 'manage-users', component: AdminManageUsersComponent },
      { path: 'manage-dietitians', component: AdminManageDietitiansComponent },
      { path: 'payments', component: AdminPaymentsComponent },
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AdminRoutingModule { }
