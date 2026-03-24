import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Project } from '../models/project';
import { Observable } from 'rxjs';
import { Issue } from '../models/issue';
import { User } from '../models/user';

@Injectable({
  providedIn: 'root'
})
export class ProjectService {

  private API = '/api/projects'; 

  constructor(private http: HttpClient) {}


  createProject(project: Project): Observable<Project> {
    return this.http.post<Project>(this.API, project);
  }


  getAllProjects(): Observable<Project[]> {
    return this.http.get<Project[]>(this.API);
  }

  
  getProjectById(projectId: number): Observable<Project> {
    return this.http.get<Project>(`${this.API}/${projectId}`);
  }

  
  updateProject(projectId: number, project: Project): Observable<Project> {
    return this.http.put<Project>(`${this.API}/${projectId}`, project);
  }

  
  deleteProject(projectId: number): Observable<string> {
    return this.http.delete(`${this.API}/${projectId}`, { responseType: 'text' });
  }

 
  getProjectsByOwner(ownerId: number): Observable<Project[]> {
    return this.http.get<Project[]>(`${this.API}/owner/${ownerId}`);
  }

  
  getProjectIssues(projectId: number): Observable<Issue[]> {
    return this.http.get<Issue[]>(`${this.API}/${projectId}/issues`);
  }

  
  getIssuesByProjectName(projectName: string): Observable<Issue[]> {
    return this.http.get<Issue[]>(`${this.API}/name/${projectName}/issues`);
  }
  
  getProjectOwners(): Observable<User[]> {
    return this.http.get<User[]>(`${this.API}/owners`);
}

}

