import { Injectable } from '@angular/core';
import { CanActivate, CanActivateFn, Router } from '@angular/router';

@Injectable({ 
  providedIn: 'root'
})

export class GuardGuard implements CanActivate {

  constructor(private router: Router) {}

  canActivate(): boolean {
    const user = sessionStorage.getItem('user');
    if(user)
    {
      return true;
    }
    this.router.navigate(['/login']);
    return false;
    
  }
}
