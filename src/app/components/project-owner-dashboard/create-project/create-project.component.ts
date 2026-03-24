import { Component, OnInit,Output,EventEmitter } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { ProjectService } from '../../../services/project.service';
import { User } from '../../../models/user';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-create-project',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './create-project.component.html',
  styleUrls: ['./create-project.component.css']
})
export class CreateProjectComponent implements OnInit {
  projectForm!: FormGroup;
  projectOwners: User[] = [];
  isSubmitting: boolean = false;
  errorMessage: string = '';
  minDate: Date = new Date();
  @Output() projectCreated = new EventEmitter<void>();

  constructor(
    private fb: FormBuilder,
    private projectService: ProjectService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.initializeForm();
    this.loadProjectOwners();
  }


  private initializeForm(): void {
    this.projectForm = this.fb.group({
      projectName: [
        '',
        [
          Validators.required,
          Validators.maxLength(150),
          this.projectNameValidator
        ]
      ],
      projectOwner: ['', Validators.required],
      startDate: ['', Validators.required],
      endDate: ['', Validators.required]
    }, {
      validators: this.dateRangeValidator
    });
  }

  
  private projectNameValidator(control: AbstractControl): ValidationErrors | null {
    if (!control.value) {
      return null;
    }
    
    const validPattern = /^[a-zA-Z0-9\s\-\/|.]+$/;
    const isValid = validPattern.test(control.value);
    
    return isValid ? null : { invalidProjectName: true };
  }

  
  private dateRangeValidator(group: AbstractControl): ValidationErrors | null {
    const startDate = group.get('startDate')?.value;
    const endDate = group.get('endDate')?.value;

    if (!startDate || !endDate) {
      return null;
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    return end >= start ? null : { invalidDateRange: true };
  }

  private loadProjectOwners(): void {
 
  const userStr = sessionStorage.getItem('user');
  
  if (!userStr) {
    console.error('❌ No logged-in user found');
    this.errorMessage = 'Please log in again';
    return;
  }
  
  const loggedInUser = JSON.parse(userStr);
  console.log('✅ Logged-in user:', loggedInUser);

  this.projectOwners = [loggedInUser];
  
  console.log('✅ Project owners list (only you):', this.projectOwners);

  this.projectForm.patchValue({
    projectOwner: loggedInUser.userId
  });
  
  console.log('✅ Project owner set to:', loggedInUser.userId);
}

  onSubmit(): void {
    if (this.projectForm.valid && !this.isSubmitting) {
      this.isSubmitting = true;
      this.errorMessage = '';

      const formData = this.projectForm.value;

      console.log('🚀 Submitting project data:', formData);
      console.log('🚀 Project Owner value:', formData.projectOwner);

      this.projectService.createProject(formData)
        .pipe(finalize(() => this.isSubmitting = false))
        .subscribe({
          next: (response) => {
            alert('Project created successfully!');
            this.router.navigate(['/project-owner-dashboard']).then(() => {
            window.location.reload(); 
          });
          },
          error: (error) => {
            this.errorMessage = error.error?.message || 'Failed to create project. Please try again.';
          }
        });
      } else {
          console.log('❌ Form is invalid or already submitting');
          console.log('Form errors:', this.projectForm.errors);
          console.log('Form values:', this.projectForm.value);
      }
    }

 
  onReset(): void {
    this.projectForm.reset();
    this.errorMessage = '';
  }

  
  get projectName() {
    return this.projectForm.get('projectName');
  }

  get projectOwner() {
    return this.projectForm.get('projectOwner');
  }

  get startDate() {
    return this.projectForm.get('startDate');
  }

  get endDate() {
    return this.projectForm.get('endDate');
  }

  
  hasError(fieldName: string, errorType: string): boolean {
    const field = this.projectForm.get(fieldName);
    return !!(field?.hasError(errorType) && (field?.dirty || field?.touched));
  }

  hasDateRangeError(): boolean {
    return !!(
      this.projectForm.hasError('invalidDateRange') &&
      this.endDate?.dirty &&
      this.endDate?.touched
    );
  }
}
