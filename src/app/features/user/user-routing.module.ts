import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { UserComponent } from './user.component';
import { UserHomeComponent } from './home/home.component';
import { UserDietitiansComponent } from './dietitians/dietitians.component';
import { UserMyDietitiansComponent } from './my-dietitians/my-dietitians.component';
import { UserDietPlansComponent } from './diet-plans/diet-plans.component';
import { UserChatComponent } from './chat/chat.component';
import { UserDashboardComponent } from './dashboard/dashboard.component';

const routes: Routes = [
  {
    path: '',
    component: UserComponent,
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'home', component: UserHomeComponent },
      { path: 'dashboard', component: UserDashboardComponent },
      { path: 'dietitians', component: UserDietitiansComponent },
      { path: 'my-dietitians', component: UserMyDietitiansComponent },
      { path: 'diet-plans', component: UserDietPlansComponent },
      { path: 'chat', component: UserChatComponent },
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class UserRoutingModule { }
