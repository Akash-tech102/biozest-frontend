import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminRoutingModule } from './admin-routing.module';
import { SharedModule } from '../../shared/shared.module';

import { AdminComponent } from './admin.component';
import { AdminDashboardComponent } from './dashboard/dashboard.component';
import { AdminPendingDietitiansComponent } from './pending-dietitians/pending-dietitians.component';
import { AdminManageUsersComponent } from './manage-users/manage-users.component';
import { AdminManageDietitiansComponent } from './manage-dietitians/manage-dietitians.component';
import { AdminPaymentsComponent } from './payments/payments.component';

@NgModule({
  declarations: [
    AdminComponent,
    AdminDashboardComponent,
    AdminPendingDietitiansComponent,
    AdminManageUsersComponent,
    AdminManageDietitiansComponent,
    AdminPaymentsComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    AdminRoutingModule,
    SharedModule
  ]
})
export class AdminModule { }