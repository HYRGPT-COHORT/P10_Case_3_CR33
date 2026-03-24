import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { finalize } from 'rxjs/operators';

import { IssueService } from '../../../services/issue.service';
import { ProjectService } from '../../../services/project.service';
import { UserService } from '../../../services/user.service';
import { Issue } from '../../../models/issue';
import { User } from '../../../models/user';
import { Project } from '../../../models/project';

@Component({
  selector: 'app-edit-issue',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './edit-issue.component.html',
  styleUrls: ['./edit-issue.component.css']
})
export class EditIssueComponent implements OnInit {
  issueForm!: FormGroup;
  issueId!: number;

  issueTypes: any[] = [];
  projects: Project[] = [];
  users: User[] = [];
  priorities: any[] = [];
  assignees: User[] = [];
  statuses: any[] = [];
  activeView: string = 'edit-issue';

  currentUser: any = null;
  projectCount: number = 0;
  issueCount: number = 0;

  isLoading: boolean = true;
  isSubmitting: boolean = false;
  errorMessage: string = '';
  successMessage: string = '';

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private issueService: IssueService,
    private projectService: ProjectService,
    private userService: UserService
  ) {}

  ngOnInit(): void {
    
    this.issueId = Number(this.route.snapshot.paramMap.get('id'));
    this.loadUserProfile();
    this.initializeForm();
    this.loadDropdownData();
    this.loadIssueData();
  }

  private initializeForm(): void {
    this.issueForm = this.fb.group({
      summary: ['', [Validators.required, Validators.maxLength(150), this.summaryValidator]],
      type: ['', Validators.required],
      project: ['', Validators.required],
      description: ['', Validators.maxLength(500)],
      priority: ['', Validators.required],
      status: ['', Validators.required],
      assignee: ['', Validators.required],
      tags: ['', Validators.maxLength(100)],
      storyPoint: ['', [this.primeNumberValidator]],
      sprint: ['', [Validators.pattern(/^[1-9]\d*$/)]]
    });
  }

  
  private summaryValidator(control: AbstractControl): ValidationErrors | null {
    if (!control.value) return null;
    const validPattern = /^[a-zA-Z0-9\s\-\/|.]+$/;
    return validPattern.test(control.value) ? null : { invalidSummary: true };
  }

  
  private primeNumberValidator(control: AbstractControl): ValidationErrors | null {
    if (!control.value) return null;
    const value = Number(control.value);
    if (isNaN(value) || !Number.isInteger(value) || value <= 0) {
      return { notPrimeNumber: true };
    }
    return isPrime(value) ? null : { notPrimeNumber: true };
  }

  
  private loadDropdownData(): void {
    this.loadIssueTypes();
    this.loadProjects();
    this.loadPriorities();
    this.loadAssignees();
    this.loadStatuses();
  }

  private loadIssueTypes(): void {
    this.issueTypes = [
      { value: 'STORY', label: 'Story' },
      { value: 'TASK', label: 'Task' },
      { value: 'BUG', label: 'Bug' },
      { value: 'EPIC', label: 'Epic' }
    ];
  }

  private loadProjects(): void {
    const userStr = sessionStorage.getItem('user');
    if (!userStr) return;
    
    const loggedInUser = JSON.parse(userStr);
    this.projectService.getProjectsByOwner(loggedInUser.userId).subscribe({
      next: (projects) => {
        this.projects = projects;
      },
      error: (error) => {
        console.error('❌ Error loading projects:', error);
      }
    });
  }

  private loadPriorities(): void {
    this.priorities = [
      { value: 'CRITICAL', label: 'Critical' },
      { value: 'HIGH', label: 'High' },
      { value: 'MEDIUM', label: 'Medium' },
      { value: 'LOW', label: 'Low' }
    ];
  }

  private loadAssignees(): void {
    this.userService.getAllUsers().subscribe({
      next: (users) => {
        this.assignees = users.filter(user => user.role === 'ASSIGNEE');
      },
      error: (error) => {
        console.error('❌ Error loading assignees:', error);
      }
    });
  }

  private loadStatuses(): void {
    this.statuses = [
      { value: 'OPEN', label: 'Open' },
      { value: 'IN_PROGRESS', label: 'In Progress' },
      { value: 'RESOLVED', label: 'Resolved' },
      { value: 'CLOSED', label: 'Closed' }
    ];
  }

  
private loadIssueData(): void {
  this.issueService.getIssueById(this.issueId).subscribe({
    next: (issue) => {
      console.log('✅ Issue loaded for editing:', issue);
      console.log('📊 Issue structure:', JSON.stringify(issue, null, 2));
    
      let projectId: number;
      let assigneeId: number;
      if (typeof issue.project === 'object' && issue.project !== null) {
        projectId = (issue.project as any).projectId || (issue.project as any).id;
      } else {
        projectId = issue.project as number;
      }
    
      if (typeof issue.assignee === 'object' && issue.assignee !== null) {
        assigneeId = (issue.assignee as any).userId || (issue.assignee as any).id;
      } else {
        assigneeId = issue.assignee as number;
      }
      
      console.log('🔍 Extracted Project ID:', projectId);
      console.log('🔍 Extracted Assignee ID:', assigneeId);
      
      this.issueForm.patchValue({
        summary: issue.summary || '',
        type: issue.type || '',
        project: projectId,  
        description: issue.description || '',
        priority: issue.priority || '',
        status: issue.status || '',
        assignee: assigneeId, 
        tags: issue.tags || '',
        storyPoint: issue.storyPoint || null,
        sprint: issue.sprint || ''
      });
      
      console.log('📝 Form patched with values:', this.issueForm.value);
      
      this.isLoading = false;
    },
    error: (error) => {
      console.error('❌ Error loading issue:', error);
      console.error('❌ Error details:', JSON.stringify(error, null, 2));
      this.errorMessage = 'Failed to load issue data: ' + (error.error?.message || error.message);
      this.isLoading = false;
    }
  });
}
  onSubmit(): void {
    if (this.issueForm.valid && !this.isSubmitting) {
      this.isSubmitting = true;
      this.errorMessage = '';
      this.successMessage = '';

      const userStr = sessionStorage.getItem('user');
      const loggedInUser = userStr ? JSON.parse(userStr) : null;

      const payload: Issue = {
        id: this.issueId,  
        summary: this.issueForm.value.summary,
        description: this.issueForm.value.description,
        type: this.issueForm.value.type,
        priority: this.issueForm.value.priority,
        status: this.issueForm.value.status,
        project: Number(this.issueForm.value.project),
        assignee: Number(this.issueForm.value.assignee),
        createdBy: Number(loggedInUser?.userId || 1),
        tags: this.issueForm.value.tags || '',
        storyPoint: this.issueForm.value.storyPoint ? Number(this.issueForm.value.storyPoint) : 0,
        sprint: this.issueForm.value.sprint || ''
      };

      console.log('🚀 Updating issue:', payload);

      this.issueService.updateIssue(payload)
        .pipe(finalize(() => this.isSubmitting = false))
        .subscribe({
          next: (response) => {
            console.log('✅ Issue updated successfully:', response);
            this.successMessage = 'Issue updated successfully!';
            
            setTimeout(() => {
              this.router.navigate(['/project-owner-dashboard']);
            }, 1000);
          },
          error: (error) => {
            console.error('❌ Error updating issue:', error);
            this.errorMessage = error.error?.message || 'Failed to update issue';
          }
        });
    } else {
      Object.keys(this.issueForm.controls).forEach(key => {
        this.issueForm.get(key)?.markAsTouched();
      });
    }
  }

  goBack(): void {
    this.router.navigate(['/project-owner-dashboard']);
  }

  get summary() { return this.issueForm.get('summary'); }
  get type() { return this.issueForm.get('type'); }
  get project() { return this.issueForm.get('project'); }
  get description() { return this.issueForm.get('description'); }
  get priority() { return this.issueForm.get('priority'); }
  get status() { return this.issueForm.get('status'); }
  get assignee() { return this.issueForm.get('assignee'); }
  get tags() { return this.issueForm.get('tags'); }
  get storyPoint() { return this.issueForm.get('storyPoint'); }
  get sprint() { return this.issueForm.get('sprint'); }

  hasError(fieldName: string, errorType: string): boolean {
    const field = this.issueForm.get(fieldName);
    return !!(field?.hasError(errorType) && (field?.dirty || field?.touched));
  }

  hasAnyError(fieldName: string): boolean {
    const field = this.issueForm.get(fieldName);
    return !!(field?.invalid && (field?.dirty || field?.touched));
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

cancel(): void {
  if (confirm('Are you sure you want to cancel? Any unsaved changes will be lost.')) {
    this.router.navigate(['/project-owner-dashboard/issue-details', this.issueId]);
  }
}

updateIssue(): void {
  this.onSubmit();
}

}


function isPrime(num: number): boolean {
  if (num <= 1) return false;
  if (num <= 3) return true;
  if (num % 2 === 0 || num % 3 === 0) return false;
  for (let i = 5; i * i <= num; i += 6) {
    if (num % i === 0 || num % (i + 2) === 0) return false;
  }
  return true;
}
