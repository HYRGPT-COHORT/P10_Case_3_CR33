import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { UserService } from '../../services/user.service';

@Component({  
  selector: 'app-login',  
  standalone: true,  
  imports: [CommonModule, FormsModule, RouterModule],  
  templateUrl: './login.component.html',  
  styleUrls: ['./login.component.css']
})

export class LoginComponent {
  constructor(private userService: UserService, public router: Router) {}  
  
  onLogin(loginForm: NgForm): void {
    if (loginForm.invalid) {      
      alert('Please enter Email and Password.');     
       return;    
      }
    const { email, password } = loginForm.value;
    this.userService.login(email, password).subscribe({     
       next: (user) => {
                
        sessionStorage.setItem('user', JSON.stringify(user));
        alert('Login Successful!');
        if (user.role === 'PROJECT_OWNER') {       
          this.router.navigate(['/project-owner-dashboard']);     
         }       
         else if (user.role === 'ASSIGNEE') {        
          this.router.navigate(['/assignee-dashboard']);     
        }       
        else {        
          alert('Unknown role');      
        }       
           
       },     
        error: () => {       
           alert('Invalid email or password.');    
            }   
       });  
      }
    }
