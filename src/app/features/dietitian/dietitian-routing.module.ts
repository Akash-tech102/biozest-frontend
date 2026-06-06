import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { DietitianComponent } from './dietitian.component';
import { DietitianDashboardComponent } from './dashboard/dashboard.component';
import { DietitianProfileComponent } from './profile/profile.component';
import { DietitianChatComponent } from './chat/chat.component';
import { DietitianCreateDietComponent } from './create-diet.component';

const routes: Routes = [
  {
    path: '',
    component: DietitianComponent,
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: DietitianDashboardComponent },
      { path: 'profile', component: DietitianProfileComponent },
      { path: 'chat', component: DietitianChatComponent },
      { path: 'create-diet', component: DietitianCreateDietComponent },
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DietitianRoutingModule { }
