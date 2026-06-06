import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';  // ADD THIS
import { DietitianRoutingModule } from './dietitian-routing.module';
import { SharedModule } from '../../shared/shared.module';

import { DietitianComponent } from './dietitian.component';
import { DietitianDashboardComponent } from './dashboard/dashboard.component';
import { DietitianProfileComponent } from './profile/profile.component';
import { DietitianChatComponent } from './chat/chat.component';
import { DietitianCreateDietComponent } from './create-diet.component';

@NgModule({
  declarations: [
    DietitianComponent,
    DietitianDashboardComponent,
    DietitianProfileComponent,
    DietitianChatComponent,
    DietitianCreateDietComponent
  ],
  imports: [
    CommonModule,
    DietitianRoutingModule,
    FormsModule,
    SharedModule
  ]
})
export class DietitianModule { }
