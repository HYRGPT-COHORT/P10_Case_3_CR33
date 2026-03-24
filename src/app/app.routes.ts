import { Routes } from '@angular/router';
import { ProjectOwnerDashboardComponent } from './components/project-owner-dashboard/project-owner-dashboard.component';
import { SignupComponent } from './components/signup/signup.component';
import { LoginComponent } from './components/login/login.component';
import { IssueDetailsComponent } from './components/project-owner-dashboard/issue-details/issue-details.component';
import { EditIssueComponent } from './components/project-owner-dashboard/edit-issue/edit-issue.component';
import { AssigneeDashboardComponent } from './components/assignee-dashboard/assignee-dashboard.component';
import { IssueStatusComponent } from './components/assignee-dashboard/issue-status/issue-status.component';
import { GuardGuard } from './services/guard.guard';


export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  {path:'login',component:LoginComponent},
  {path: 'signup', component: SignupComponent},
  { path: 'assignee-dashboard', component: AssigneeDashboardComponent, canActivate: [GuardGuard] },
  { path: 'assignee-dashboard/issue-status/:id', component: IssueStatusComponent, canActivate: [GuardGuard] },
  { path: 'project-owner-dashboard', component: ProjectOwnerDashboardComponent, canActivate: [GuardGuard] },
  { 
    path: 'project-owner-dashboard/issue-details/:id', 
    component: IssueDetailsComponent,
    canActivate: [GuardGuard] 
  },
  { 
    path: 'project-owner-dashboard/edit-issue/:id',     
    component: EditIssueComponent,
    canActivate: [GuardGuard] 
  }


];
