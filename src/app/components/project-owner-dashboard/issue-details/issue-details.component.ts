import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { IssueService } from '../../../services/issue.service';
import { UserService } from '../../../services/user.service';
import { ProjectService } from '../../../services/project.service';
import { Issue } from '../../../models/issue';

@Component({
  selector: 'app-issue-details',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './issue-details.component.html',
  styleUrls: ['./issue-details.component.css']
})
export class IssueDetailsComponent implements OnInit {
  issue?: Issue;
  assigneeName: string = 'Unknown';
  creatorName: string = 'Unknown';
  projectName: string = 'Unknown';
  isLoading: boolean = true;
  errorMessage: string = '';
  activeView: string = 'issue-details';

  currentUser: any = null;
  projectCount: number = 0;
  issueCount: number = 0;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private issueService: IssueService,
    private userService: UserService,
    private projectService: ProjectService
  ) {}

  ngOnInit(): void {
    this.loadUserProfile(); 
    const issueId = Number(this.route.snapshot.paramMap.get('id'));
    if (issueId) {
      this.loadIssueDetails(issueId);
    } else {
      this.errorMessage = 'Invalid issue ID';
      this.isLoading = false;
    }
  }

  loadIssueDetails(issueId: number): void {
    this.issueService.getIssueById(issueId).subscribe({
      next: (issue) => {
        this.issue = issue;
        console.log('✅ Issue loaded:', issue);
        
        this.loadAssigneeName(issue.assignee);
        this.loadCreatorName(issue.createdBy);
        this.loadProjectName(issue.project);
        
        this.isLoading = false;
      },
      error: (error) => {
        console.error('❌ Error loading issue:', error);
        this.errorMessage = 'Failed to load issue details';
        this.isLoading = false;
      }
    });
  }


  loadAssigneeName(userId?: number): void {
    if (!userId) return;
    
    this.userService.getAllUsers().subscribe({
      next: (users) => {
        const assignee = users.find(u => u.userId === userId);
        this.assigneeName = assignee?.name || 'Unknown';
      }
    });
  }

  loadCreatorName(userId?: number): void {
    if (!userId) return;
    
    this.userService.getAllUsers().subscribe({
      next: (users) => {
        const creator = users.find(u => u.userId === userId);
        this.creatorName = creator?.name || 'Unknown';
      }
    });
  }

  
  loadProjectName(projectId?: number): void {
    if (!projectId) return;
    
    
    this.projectName = `Project #${projectId}`;
  }

  
  editIssue(): void {
    this.router.navigate(['/project-owner-dashboard/edit-issue', this.issue?.id]);
  }

  
  goBack(): void {
    this.router.navigate(['/project-owner-dashboard']);
  }

  
  getStatusClass(status?: string): string {
    switch (status) {
      case 'OPEN':
        return 'badge bg-primary';
      case 'IN_PROGRESS':
        return 'badge bg-warning';
      case 'RESOLVED':
        return 'badge bg-info';
      case 'CLOSED':
        return 'badge bg-success';
      default:
        return 'badge bg-secondary';
    }
  }

  
  getPriorityClass(priority?: string): string {
    switch (priority?.toUpperCase()) {
      case 'CRITICAL':
      case 'HIGH':
        return 'badge bg-danger';
      case 'MEDIUM':
        return 'badge bg-warning';
      case 'LOW':
        return 'badge bg-info';
      default:
        return 'badge bg-secondary';
    }
  }
  
private loadUserProfile(): void {
  const userStr = sessionStorage.getItem('user');
  if (userStr) {
    this.currentUser = JSON.parse(userStr);
    this.loadUserStats();
  }
}


private loadUserStats(): void {
  if (!this.currentUser) return;

  
  this.projectService.getProjectsByOwner(this.currentUser.userId).subscribe({
    next: (projects) => {
      this.projectCount = projects.length;
    },
    error: (error) => {
      console.error('Error loading project count:', error);
    }
  });

  
  this.issueService.getAllIssues().subscribe({
    next: (issues) => {
      this.issueCount = issues.filter(issue => issue.createdBy === this.currentUser.userId).length;
    },
    error: (error) => {
      console.error('Error loading issue count:', error);
    }
  });
}

navigateToDashboard(): void {
  this.router.navigate(['/project-owner-dashboard']);
}

logout(): void {
  localStorage.removeItem('currentUser');
  sessionStorage.clear();
  this.router.navigate(['/login']);
}

}
