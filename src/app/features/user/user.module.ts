import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserRoutingModule } from './user-routing.module';
import { SharedModule } from '../../shared/shared.module';

import { UserComponent } from './user.component';
import { UserHomeComponent } from './home/home.component';
import { UserDietitiansComponent } from './dietitians/dietitians.component';
import { UserMyDietitiansComponent } from './my-dietitians/my-dietitians.component';
import { UserDietPlansComponent } from './diet-plans/diet-plans.component';
import { UserChatComponent } from './chat/chat.component';
import { UserDashboardComponent } from './dashboard/dashboard.component';

@NgModule({
  declarations: [
    UserComponent,
    UserHomeComponent,
    UserDietitiansComponent,
    UserMyDietitiansComponent,
    UserDietPlansComponent,
    UserChatComponent,
    UserDashboardComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    UserRoutingModule,
    SharedModule
  ]
})
export class UserModule {}