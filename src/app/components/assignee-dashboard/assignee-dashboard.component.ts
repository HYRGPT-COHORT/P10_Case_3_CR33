import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Issue } from '../../models/issue';
import { User } from '../../models/user';
import { IssueService } from '../../services/issue.service';
import { UserService } from '../../services/user.service';


@Component({
  selector: 'app-assignee-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './assignee-dashboard.component.html',
  styleUrls: ['./assignee-dashboard.component.css']
})
export class AssigneeDashboardComponent implements OnInit {
  
  currentUser: any = null;
  assignedIssuesCount: number = 0;

  allIssues: Issue[] = [];
  filteredIssues: Issue[] = [];
  searchText: string = '';
  todoIssues: Issue[] = [];
  developmentIssues: Issue[] = [];
  testingIssues: Issue[] = [];
  completedIssues: Issue[] = [];

  isLoading: boolean = true;
  errorMessage: string = '';
  userMap: Map<number, User> = new Map();

  constructor(
    private router: Router,
    private issueService: IssueService,
    private userService: UserService
  ) {}

  ngOnInit(): void {
    this.loadCurrentUser();
    this.loadUsers();
    this.loadAssignedIssues();
  }

  private loadCurrentUser(): void {
    const userStr = sessionStorage.getItem('user');
    if (userStr) {
      this.currentUser = JSON.parse(userStr);
      console.log('👤 Current User:', this.currentUser);
    } else {
      this.router.navigate(['/login']);
    }
  }


  private loadUsers(): void {
    this.userService.getAllUsers().subscribe({
      next: (users) => {
        users.forEach(user => {
    
          if (user.userId !== undefined && user.userId !== null) {
            this.userMap.set(user.userId, user);
          }
        });
        console.log('👥 Users loaded:', this.userMap.size);
      },
      error: (error) => {
        console.error('❌ Error loading users:', error);
      }
    });
  }

  private loadAssignedIssues(): void {
    this.issueService.getAllIssues().subscribe({
      next: (issues) => {
        
        this.allIssues = issues.filter(
          issue => issue.assignee === this.currentUser?.userId
        );
        
        this.assignedIssuesCount = this.allIssues.length;
        this.filteredIssues = [...this.allIssues];
        
        console.log('📋 Assigned Issues:', this.allIssues);
        
        this.categorizeIssues();
        this.isLoading = false;
      },
      error: (error) => {
        console.error('❌ Error loading issues:', error);
        this.errorMessage = 'Failed to load issues';
        this.isLoading = false;
      }
    });
  }

 
  private categorizeIssues(): void {
    
  this.todoIssues = this.filteredIssues.filter((issue: any) => (issue.status || '').toUpperCase() === 'OPEN');
  this.developmentIssues = this.filteredIssues.filter((issue: any) => (issue.status || '').toUpperCase() === 'IN_PROGRESS');
  this.testingIssues = this.filteredIssues.filter((issue: any) => (issue.status || '').toUpperCase() === 'RESOLVED');
  this.completedIssues = this.filteredIssues.filter((issue: any) => (issue.status || '').toUpperCase() === 'CLOSED');
}


 
onSearch(): void {
  const q = (this.searchText || '').trim().toLowerCase();

  if (!q) {
    this.filteredIssues = [...this.allIssues];
  } else {
    this.filteredIssues = this.allIssues.filter(issue => {
      const summary = (issue.summary || '').toLowerCase();
      const description = (issue.description || '').toLowerCase();
      return summary.includes(q) || description.includes(q);
    });
  }

  console.log('🔍 Search Results:', this.filteredIssues.length);
  this.categorizeIssues();
}


  clearSearch(): void {
    this.searchText = '';
    this.onSearch();
  }


  getUserById(userId?: number): User | undefined {
    if (!userId) return undefined;
    return this.userMap.get(userId);
  }

 
  getUserInitials(userId?: number): string {
    const user = this.getUserById(userId);
    if (!user || !user.name) return '?';
    
    const names = user.name.split(' ');
    if (names.length >= 2) {
      return (names[0][0] + names[1][0]).toUpperCase();
    }
    return user.name.substring(0, 2).toUpperCase();
  }

  
  getCurrentUserInitials(): string {
    if (!this.currentUser || !this.currentUser.name) return 'U';
    
    const names = this.currentUser.name.split(' ');
    if (names.length >= 2) {
      return (names[0][0] + names[1][0]).toUpperCase();
    }
    return this.currentUser.name.substring(0, 2).toUpperCase();
  }

  
  formatDate(date?: Date | string): string {
    if (!date) return 'N/A';
    
    const d = new Date(date);
    const options: Intl.DateTimeFormatOptions = { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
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

  
  viewIssueDetails(issueId?: number): void {
    if (issueId) {
      this.router.navigate(['/assignee-dashboard/issue-status', issueId]);
    }
  }

  logout(): void {
    if (confirm('Are you sure you want to logout?')) {
      sessionStorage.clear();
      localStorage.clear();
      this.router.navigate(['/login']);
    }
  }
}
