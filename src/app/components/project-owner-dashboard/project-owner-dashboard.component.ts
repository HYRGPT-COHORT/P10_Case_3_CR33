import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ProjectService } from '../../services/project.service';
import { IssueService } from '../../services/issue.service';
import { UserService } from '../../services/user.service';
import { Project } from '../../models/project';
import { Issue } from '../../models/issue';
import { CreateProjectComponent } from './create-project/create-project.component';
import { CreateIssueComponent } from './create-issue/create-issue.component';

@Component({
  selector: 'app-project-owner-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, CreateProjectComponent, CreateIssueComponent],
  templateUrl: './project-owner-dashboard.component.html',
  styleUrls: ['./project-owner-dashboard.component.css']
})
export class ProjectOwnerDashboardComponent implements OnInit {
  
  user: any;
  section: string = 'dashboard';

  
  projects: Project[] = [];
  selectedProject?: Project;
  issues: Issue[] = [];
  todo: Issue[] = [];
  development: Issue[] = [];
  testing: Issue[] = [];
  completed: Issue[] = [];

  searchText: string = '';
  selectedAssignee: string = '';
  filterPriority: string = 'ALL';

  
  users: any[] = [];
  projectAssignees: any[] = [];
  private userById = new Map<number, any>();

  
  isLoading: boolean = false;

  constructor(
    private projectService: ProjectService,
    private issueService: IssueService,
    private userService: UserService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadUserData();
    this.loadProjects();
    this.loadUsers();
  }

  compareProject = (a: Project | undefined, b: Project | undefined): boolean => {
    if (!a && !b) return true;
    if (!a || !b) return false;
    return Number(a.projectId) === Number(b.projectId);
  };


  loadUserData(): void {
    const userStr = sessionStorage.getItem('user');
    if (userStr) {
      this.user = JSON.parse(userStr);
      console.log('Logged in user:', this.user);
    } else {
      console.error('No user found in sessionStorage');
      this.router.navigate(['/login']);
    }
  }

  
  loadProjects(): void {
    if (!this.user?.userId) return;

    this.isLoading = true;
    this.projectService.getProjectsByOwner(this.user.userId).subscribe({
      next: (projects) => {
        this.projects = projects;
        console.log('Loaded projects:', projects);
        if (this.selectedProject?.projectId) {
          const stillExists = this.projects.find(p => p.projectId === this.selectedProject?.projectId);
          if (stillExists) this.selectedProject = stillExists;
        }
        if (!this.selectedProject && this.projects.length > 0) {
          this.selectProject(this.projects[0]);
        } else if (this.selectedProject) {
          this.loadIssues();
        }

        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading projects:', error);
        this.isLoading = false;
      }
    });
  }

 
  onProjectCreated(): void {
    console.log('Project created, reloading projects...');
    this.loadProjects();
    this.navigateToSection('dashboard');
  }

  onIssueCreated(): void {
    console.log('✅ Issue created, reloading data...');

    if (this.selectedProject?.projectId) {
      this.loadIssues();
    }

    this.navigateToSection('dashboard');

    setTimeout(() => {
      console.log('✅ Total issues created by you:', this.getTotalIssuesCreated());
    }, 500);
  }

  
  loadUsers(): void {
    this.userService.getAllUsers().subscribe({
      next: (users: any[]) => {
        this.users = users.filter((u: any) =>
          String(u.role || '').trim().toUpperCase() === 'ASSIGNEE'
        );
        this.userById.clear();
        users.forEach((u: any) => {
          const id = Number(u.userId ?? u.id);
          if (!Number.isNaN(id)) this.userById.set(id, u);
        });

        console.log('Loaded users:', users.length);
      },
      error: (error) => {
        console.error('Error loading users:', error);
      }
    });
  }

  selectProject(project: Project | undefined): void {
    if (!project) return;
    this.selectedProject = project;
    this.clearFilters();
    this.loadIssues();
  }

  
  loadIssues(): void {
    if (!this.selectedProject?.projectId) return;

    this.isLoading = true;
    this.issueService.getIssuesByProject(this.selectedProject.projectId).subscribe({
      next: (issues) => {
        console.log('✅ Raw issues from API:', issues);
        this.issues = issues.map((issue: any) => {
          const assignee = this.userById.get(Number(issue.assignee));
          const creator = this.userById.get(Number(issue.createdBy));

          return {
            ...issue,
            assigneeName: assignee?.name || 'Unknown',
            createdByName: creator?.name || 'Unknown'
          };
        });

        this.updateProjectAssignees();
        this.applyFilters();
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading issues:', error);
        this.isLoading = false;
      }
    });
  }


  updateProjectAssignees(): void {
    const uniqueAssigneeIds = new Set<number>();

    this.issues.forEach((issue: any) => {
      if (issue.assignee != null) uniqueAssigneeIds.add(Number(issue.assignee));
    });

    this.projectAssignees = this.users.filter(user =>
      uniqueAssigneeIds.has(Number(user.userId))
    );

    console.log('Project assignees:', this.projectAssignees);
  }

  
  applyFilters(): void {
    let filtered = [...this.issues];

    if (this.searchText && this.searchText.trim() !== '') {
      const search = this.searchText.toLowerCase();
      filtered = filtered.filter((i: any) =>
        (i.summary && i.summary.toLowerCase().includes(search)) ||
        (i.description && i.description.toLowerCase().includes(search))
      );
    }

    if (this.filterPriority !== 'ALL') {
      filtered = filtered.filter((i: any) => i.priority === this.filterPriority);
    }

    if (this.selectedAssignee) {
      filtered = filtered.filter((i: any) => i.assignee === Number(this.selectedAssignee));
    }

    this.todo = filtered.filter((i: any) => i.status === 'OPEN');
    this.development = filtered.filter((i: any) => i.status === 'IN_PROGRESS');
    this.testing = filtered.filter((i: any) => i.status === 'RESOLVED');
    this.completed = filtered.filter((i: any) => i.status === 'CLOSED');
  }

  clearFilters(): void {
    this.searchText = '';
    this.selectedAssignee = '';
    this.filterPriority = 'ALL';
    this.applyFilters();
  }

  clearSearch(): void {
    this.searchText = '';
    this.applyFilters();
  }

  navigateToSection(section: string): void {
    this.section = section;
  }

  viewIssueDetails(issue: Issue): void {
    console.log('View issue:', issue);
    this.router.navigate(['/project-owner-dashboard/issue-details', (issue as any).id]);
  }

  getAssignee(issue: any): any {
    const id = issue.assignee == null ? null : Number(issue.assignee);
    return id == null ? null : (this.userById.get(id) ?? null);
  }

  getAssigneeName(issue: any): string {
    return this.getAssignee(issue)?.name ?? 'Unassigned';
  }

  getAssigneePhoto(issue: any): string {
    return this.getAssignee(issue)?.profile || 'https://via.placeholder.com/40';
  }

  getPriorityClass(priority: string | undefined): string {
    if (!priority) return 'priority-default';

    switch (priority.toUpperCase()) {
      case 'HIGH':
      case 'CRITICAL':
        return 'priority-high';
      case 'MEDIUM':
        return 'priority-medium';
      case 'LOW':
        return 'priority-low';
      default:
        return 'priority-default';
    }
  }

  trackByIssueId(_index: number, issue: any): number | undefined {
    return issue.id;
  }

  getTotalIssuesCreated(): number {
    if (!this.user?.userId) return 0;
    return this.issues.filter((i: any) => i.createdBy === this.user.userId).length;
  }

  logout(): void {
    sessionStorage.removeItem('user');
    this.router.navigate(['/login']);
  }
}
