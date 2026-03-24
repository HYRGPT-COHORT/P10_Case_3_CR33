import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { UserService } from '../../services/user.service';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({ 
   selector: 'app-signup',  
   standalone: true, 
   imports: [CommonModule, ReactiveFormsModule, RouterModule],
    templateUrl: './signup.component.html',  
    styleUrls: ['./signup.component.css']}
  )

export class SignupComponent {

  signupForm: FormGroup;
  constructor( private fb: FormBuilder, private userService: UserService, private router: Router) 
  {
    this.signupForm = this.fb.group(
      {name: ['', [Validators.required, Validators.minLength(3)]], 
      email: ['', [Validators.required, Validators.email]], 
      password: ['', [Validators.required, Validators.minLength(6)]],     
      profile: ['', [Validators.required]],      
      role: ['', [Validators.required]]  
    });  
  }

  onSignUp(): void {   
     if (this.signupForm.valid) 
      {
      this.userService.signup(this.signupForm.value).subscribe(
        { 
          next: (res) => { 
            alert("User Registered Successfully!");          
            this.router.navigate(['/login']);      
            },        
          error: (err) => {         
             alert("Registration Failed: " + err.error);       
             }     
        });
      }
      else
      {      
        this.signupForm.markAllAsTouched();   
        alert("Please fill in all required fields correctly.");
      }  
    
  }
}
