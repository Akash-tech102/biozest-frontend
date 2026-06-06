import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { LoaderComponent } from './components/loader/loader.component';
import { ShellComponent } from './components/shell/shell.component';
import { BlockedComponent } from './components/blocked/blocked.component';
import { AlertBellComponent } from './components/alert-bell/alert-bell.component';

@NgModule({
  declarations: [
    LoaderComponent,
    ShellComponent,
    BlockedComponent,
    AlertBellComponent
  ],
  imports: [
    CommonModule,
    RouterModule
  ],
  exports: [
    LoaderComponent,
    ShellComponent,
    BlockedComponent,
    AlertBellComponent,
    RouterModule
  ]
})
export class SharedModule { }
