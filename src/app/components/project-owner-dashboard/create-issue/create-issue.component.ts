import { Component, OnInit,Output,EventEmitter } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { CommonModule } from '@angular/common';
import { IssueService } from '../../../services/issue.service';
import { ProjectService } from '../../../services/project.service';
import { UserService } from '../../../services/user.service';
import { User } from '../../../models/user';
import { Project } from '../../../models/project';

@Component({
  selector: 'app-create-issue',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './create-issue.component.html',
  styleUrls: ['./create-issue.component.css']
})
export class CreateIssueComponent implements OnInit {
  issueForm!: FormGroup;
  @Output() issueCreated = new EventEmitter<void>();
  issueTypes: any[] = [];
  projects: Project[] = [];
  priorities: any[] = [];
  assignees: User[] = [];
  statuses: any[] = [];
  
  
  isSubmitting: boolean = false;
  errorMessage: string = '';
  successMessage: string = '';

  constructor(
    private fb: FormBuilder,
    private issueService: IssueService,
    private projectService: ProjectService,
    private userService: UserService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.initializeForm();
    this.loadDropdownData();
  }

  private initializeForm(): void {
    this.issueForm = this.fb.group({
      summary: [
        '',
        [
          Validators.required,
          Validators.maxLength(150),
          this.summaryValidator
        ]
      ],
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

    console.log('✅ Issue form initialized');
  }

  
  private summaryValidator(control: AbstractControl): ValidationErrors | null {
    if (!control.value) {
      return null;
    }
    
    const validPattern = /^[a-zA-Z0-9\s\-\/|.]+$/;
    const isValid = validPattern.test(control.value);
    
    return isValid ? null : { invalidSummary: true };
  }

  
  private primeNumberValidator(control: AbstractControl): ValidationErrors | null {
    if (!control.value) {
      return null;
    }

    const value = Number(control.value);

    
    if (isNaN(value) || !Number.isInteger(value) || value <= 0) {
      return { notPrimeNumber: true };
    }

    
    if (!isPrime(value)) {
      return { notPrimeNumber: true };
    }

    return null;
  }

  private loadStatuses(): void {
  this.statuses = [
    { value: 'OPEN', label: 'Open' },
    { value: 'IN_PROGRESS', label: 'In Progress' },
    { value: 'RESOLVED', label: 'Resolved' },
    { value: 'CLOSED', label: 'Closed' }
  ];
  
  console.log('✅ Statuses loaded:', this.statuses.length);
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
    
    console.log('✅ Issue types loaded:', this.issueTypes.length);
  }

  
  private loadProjects(): void {
    
    const userStr = sessionStorage.getItem('user');
    if (!userStr) {
      console.error('❌ No logged-in user found');
      return;
    }

    const loggedInUser = JSON.parse(userStr);
    
    
    this.projectService.getProjectsByOwner(loggedInUser.userId).subscribe({
      next: (projects) => {
        this.projects = projects;
        console.log('✅ Projects loaded:', this.projects.length);
      },
      error: (error) => {
        console.error('❌ Error loading projects:', error);
        this.errorMessage = 'Failed to load projects';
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
    
    console.log('✅ Priorities loaded:', this.priorities.length);
  }

  
  private loadAssignees(): void {
    this.userService.getAllUsers().subscribe({
      next: (users) => {
        
        this.assignees = users.filter(user => user.role === 'ASSIGNEE');
        console.log('✅ Assignees loaded:', this.assignees.length);
      },
      error: (error) => {
        console.error('❌ Error loading assignees:', error);
        this.errorMessage = 'Failed to load assignees';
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

    
    const payload = {
      summary: this.issueForm.value.summary,
      description: this.issueForm.value.description,
      type: this.issueForm.value.type,
      priority: this.issueForm.value.priority,
      status: this.issueForm.value.status,
      project: Number(this.issueForm.value.project),      
      assignee: this.issueForm.value.assignee ? Number(this.issueForm.value.assignee) : 0,  
      createdBy: Number(loggedInUser?.userId || 1),         
      tags: this.issueForm.value.tags,
      storyPoint: this.issueForm.value.storyPoint ? Number(this.issueForm.value.storyPoint) : 0,
      sprint: this.issueForm.value.sprint
    };

    console.log('🚀 Form values:', this.issueForm.value);
    console.log('🚀 Mapped payload:', payload);
    console.log('🚀 createdBy:', payload.createdBy);

    this.issueService.createIssue(payload)
      .pipe(finalize(() => this.isSubmitting = false))
      .subscribe({
        next: (response) => {
          console.log('✅ Issue created successfully:', response);
          console.log('✅ Response createdBy:', response.createdBy);
          
          this.successMessage = 'Issue created successfully!';
          
          
          this.issueCreated.emit();
          
          
          setTimeout(() => {
            this.router.navigate(['/project-board']);
          }, 1000);
        },
        error: (error) => {
          console.error('❌ Error creating issue:', error);
          console.error('❌ Error details:', error.error);
          this.errorMessage = error.error?.message || 'Failed to create issue. Please try again.';
        }
      });
  } else {
    console.log('❌ Form is invalid or already submitting');
    console.log('Form errors:', this.issueForm.errors);
    console.log('Form values:', this.issueForm.value);
    
    Object.keys(this.issueForm.controls).forEach(key => {
      this.issueForm.get(key)?.markAsTouched();
    });
  }
}


  onReset(): void {
    this.issueForm.reset();
    this.errorMessage = '';
    this.successMessage = '';
    console.log('🔄 Form reset');
  }

  
  get summary() {
    return this.issueForm.get('summary');
  }

  get type() {
    return this.issueForm.get('type');
  }

  get project() {
    return this.issueForm.get('project');
  }

  get description() {
    return this.issueForm.get('description');
  }

  get priority() {
    return this.issueForm.get('priority');
  }

  get assignee() {
    return this.issueForm.get('assignee');
  }

  get tags() {
    return this.issueForm.get('tags');
  }

  get storyPoint() {
    return this.issueForm.get('storyPoint');
  }

  get sprint() {
    return this.issueForm.get('sprint');
  }

  get status() {
  return this.issueForm.get('status');
}

  
  hasError(fieldName: string, errorType: string): boolean {
    const field = this.issueForm.get(fieldName);
    return !!(field?.hasError(errorType) && (field?.dirty || field?.touched));
  }

  
  hasAnyError(fieldName: string): boolean {
    const field = this.issueForm.get(fieldName);
    return !!(field?.invalid && (field?.dirty || field?.touched));
  }
}


function isPrime(num: number): boolean {
  if (num <= 1) return false;
  if (num <= 3) return true;
  if (num % 2 === 0 || num % 3 === 0) return false;

  for (let i = 5; i * i <= num; i += 6) {
    if (num % i === 0 || num % (i + 2) === 0) {
      return false;
    }
  }

  return true;
}
