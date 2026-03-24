import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { IssueService } from '../../../services/issue.service';
import { UserService } from '../../../services/user.service';
import { ProjectService } from '../../../services/project.service';
import { Issue } from '../../../models/issue';
import { User } from '../../../models/user';
import { Project } from '../../../models/project';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-issue-status',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './issue-status.component.html',
  styleUrls: ['./issue-status.component.css']
})
export class IssueStatusComponent implements OnInit {
  issue: Issue | null = null;
  issueId: number = 0;
  
  originalStatus: string = '';
  selectedStatus: string = '';
  
  statusOptions: string[] = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];
  assigneeUser: User | undefined;
  creatorUser: User | undefined;
  project: Project | undefined;
  
  isLoading: boolean = true;
  isSaving: boolean = false;
  errorMessage: string = '';
  successMessage: string = '';
  
  currentUser: any = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private issueService: IssueService,
    private userService: UserService,
    private projectService: ProjectService
  ) {}

  ngOnInit(): void {
    const userStr = sessionStorage.getItem('user');
    if (userStr) {
      this.currentUser = JSON.parse(userStr);
    }

    this.route.params.subscribe(params => {
      this.issueId = +params['id'];
      if (this.issueId) {
        this.loadIssueDetails();
      } else {
        this.errorMessage = 'Invalid issue ID';
        this.isLoading = false;
      }
    });
  }

  private loadIssueDetails(): void {
    this.issueService.getIssueById(this.issueId).subscribe({
      next: (issue) => {
        this.issue = issue;
        this.originalStatus = issue.status || '';
        this.selectedStatus = issue.status || '';
        
        console.log('📋 Issue loaded:', issue);
        
        this.loadAssigneeDetails(issue.assignee);
        this.loadCreatorDetails(issue.createdBy);
        this.loadProjectDetails(issue.project);
        
        this.isLoading = false;
      },
      error: (error) => {
        console.error('❌ Error loading issue:', error);
        this.errorMessage = 'Failed to load issue details';
        this.isLoading = false;
      }
    });
  }

  private loadAssigneeDetails(userId?: number): void {
    if (!userId) return;
    
    this.userService.getAllUsers().subscribe({
      next: (users) => {
        this.assigneeUser = users.find(u => u.userId === userId);
      },
      error: (error) => {
        console.error('❌ Error loading assignee:', error);
      }
    });
  }

  private loadCreatorDetails(userId?: number): void {
    if (!userId) return;
    
    this.userService.getAllUsers().subscribe({
      next: (users) => {
        this.creatorUser = users.find(u => u.userId === userId);
      },
      error: (error) => {
        console.error('❌ Error loading creator:', error);
      }
    });
  }

  private loadProjectDetails(projectId?: number): void {
    if (!projectId) return;
    
    this.projectService.getAllProjects().subscribe({
      next: (projects) => {
        this.project = projects.find(p => p.projectId === projectId);
      },
      error: (error) => {
        console.error('❌ Error loading project:', error);
      }
    });
  }

  isSaveEnabled(): boolean {
    return this.selectedStatus !== this.originalStatus && !this.isSaving;
  }

  onStatusChange(): void {
    console.log('📊 Status changed from', this.originalStatus, 'to', this.selectedStatus);
  }

  
  saveUpdates(): void {
    if (!this.issue || !this.isSaveEnabled()) {
      return;
    }

    this.isSaving = true;
    this.errorMessage = '';
    this.successMessage = '';

    const updatedIssue: Issue = {
      ...this.issue,
      status: this.selectedStatus
    };

    console.log('💾 Saving issue:', updatedIssue);

    this.issueService.updateIssueStatus(this.issueId, this.selectedStatus)
      .pipe(finalize(() => this.isSaving = false))
      .subscribe({
        next: (response) => {
          console.log('✅ Issue updated successfully:', response);
          this.successMessage = 'Issue status updated successfully!';
          this.originalStatus = this.selectedStatus;
          
          if (this.issue) {
            this.issue.status = this.selectedStatus;
          }

          setTimeout(() => {
            this.goBack();
          }, 2000);
        },
        error: (error) => {
          console.error('❌ Error updating issue:', error);
          this.errorMessage = error.error?.message || 'Failed to update issue status';
        }
      });
  }

  getUserInitials(user?: User): string {
    if (!user || !user.name) return '?';
    
    const names = user.name.split(' ');
    if (names.length >= 2) {
      return (names[0][0] + names[1][0]).toUpperCase();
    }
    return user.name.substring(0, 2).toUpperCase();
  }

  formatDate(date?: Date | string): string {
    if (!date) return 'N/A';
    
    const d = new Date(date);
    const options: Intl.DateTimeFormatOptions = { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    };
    return d.toLocaleDateString('en-US', options);
  }

  getPriorityClass(priority?: string): string {
    switch (priority?.toUpperCase()) {
      case 'CRITICAL':
        return 'priority-critical';
      case 'HIGH':
        return 'priority-high';
      case 'MEDIUM':
        return 'priority-medium';
      case 'LOW':
        return 'priority-low';
      default:
        return 'priority-default';
    }
  }

  getPriorityIcon(priority?: string): string {
    switch (priority?.toUpperCase()) {
      case 'CRITICAL':
      case 'HIGH':
        return '🔴';
      case 'MEDIUM':
        return '🟡';
      case 'LOW':
        return '🟢';
      default:
        return '⚪';
    }
  }

  
getStatusClass(status?: string): string {
  switch ((status || '').toUpperCase()) {
    case 'OPEN':
      return 'status-todo';
    case 'IN_PROGRESS':
      return 'status-in-progress';
    case 'RESOLVED':
      return 'status-testing';
    case 'CLOSED':
      return 'status-completed';
    default:
      return 'status-default';
  }
}


  getTypeIcon(type?: string): string {
    switch (type?.toUpperCase()) {
      case 'BUG':
        return '🐛';
      case 'FEATURE':
        return '✨';
      case 'TASK':
        return '📋';
      case 'STORY':
        return '📖';
      case 'EPIC':
        return '🎯';
      default:
        return '📌';
    }
  }

  goBack(): void {
    if (this.currentUser?.role === 'ASSIGNEE') {
      this.router.navigate(['/assignee-dashboard']);
    } else {
      this.router.navigate(['/project-owner-dashboard']);
    }
  }
}
