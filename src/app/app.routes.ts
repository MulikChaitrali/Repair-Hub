import {Routes} from '@angular/router';
import {HomeComponent} from './home.component';
import {LoginComponent} from './login.component';
import {RegisterComponent} from './register.component';
import {ServicemanProfileComponent} from './serviceman-profile.component';
import {DashboardComponent} from './dashboard.component';
import {BookingsComponent} from './bookings.component';
import {NewsComponent} from './news.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'profile/:id', component: ServicemanProfileComponent },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'bookings', component: BookingsComponent },
  { path: 'news', component: NewsComponent },
  { path: '**', redirectTo: '' }
];
