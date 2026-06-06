import { Component } from '@angular/core';

@Component({
  selector: 'app-loader',
  template: `
    <div class="flex items-center justify-center">
      <div class="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-violet-600"></div>
    </div>
  `
})
export class LoaderComponent {}
