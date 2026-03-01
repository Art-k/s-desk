import {Routes} from '@angular/router';
import {Login} from './login';
import {Dashboard} from './dashboard';
import {MainLayout} from './main-layout';
import {authGuard} from './auth.guard';
import {CreateRequest, RequestsList, UserProfile} from './placeholders';

import {AdminUsers} from './admin-users';
import {CreateUser} from './create-user';
import {EditUser} from './edit-user';
import {AdminProjects} from './admin-projects';
import {CreateProject} from './create-project';
import {EditProject} from './edit-project';

export const routes: Routes = [
  {path: 'login', component: Login},
  {
    path: '',
    component: MainLayout,
    canActivate: [authGuard],
    children: [
      {path: 'dashboard', component: Dashboard},
      {path: 'requests', component: RequestsList},
      {path: 'requests/create', component: CreateRequest},
      {path: 'admin/users', component: AdminUsers},
      {path: 'admin/users/create', component: CreateUser},
      {path: 'admin/users/edit/:id', component: EditUser},
      {path: 'admin/projects', component: AdminProjects},
      {path: 'admin/projects/create', component: CreateProject},
      {path: 'admin/projects/edit/:id', component: EditProject},
      {path: 'admin', redirectTo: 'admin/users', pathMatch: 'full'},
      {path: 'profile', component: UserProfile},
      {path: '', redirectTo: 'dashboard', pathMatch: 'full'},
    ],
  },
  {path: '**', redirectTo: 'login'},
];
