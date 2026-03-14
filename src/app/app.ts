import {ChangeDetectionStrategy, Component, inject} from '@angular/core';
import {RouterOutlet, RouterModule} from '@angular/router';
import {CommonModule} from '@angular/common';
import {AuthService} from './auth.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-root',
  imports: [RouterOutlet, RouterModule, CommonModule],
  template: `
    <router-outlet></router-outlet>
  `,
  styleUrl: './app.css',
})
export class App {
  auth = inject(AuthService);
}
