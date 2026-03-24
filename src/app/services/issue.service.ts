import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { Issue } from '../models/issue';

@Injectable({
  providedIn: 'root'
})
export class IssueService {
  private API = '/api/issues';

  constructor(private http: HttpClient) {}

  createIssue(issue: Issue): Observable<Issue> {
    return this.http.post<Issue>(this.API , issue);
  }

  updateIssue(issue: Issue): Observable<Issue> {
    return this.http.put<Issue>(`${this.API}/${issue.id}`, issue);
  }

  getIssueById(id: number): Observable<Issue> {
    return this.http.get<Issue>(`${this.API}/${id}`);
  }

  getAllIssues(): Observable<Issue[]> {
    return this.http.get<Issue[]>(this.API);
  }

  getIssuesByProject(projectId: number): Observable<Issue[]> {
    return this.http.get<Issue[]>(`${this.API}/project/${projectId}`);
  }

  getIssuesByAssignee(assigneeId: number): Observable<Issue[]> {
    return this.http.get<Issue[]>(`${this.API}/assignee/${assigneeId}`);
  }

  deleteIssue(id: number): Observable<string> {
    return this.http.delete(`${this.API}/${id}`, { responseType: 'text' });
  }

  getIssuesByOwnerId(createdBy: number): Observable<Issue[]> {
    return this.http.get<Issue[]>(`${this.API}/owner/${createdBy}`);
  }

  updateIssueStatus(issueId: number, status: string): Observable<Issue> {
    return this.getIssueById(issueId).pipe(
      switchMap((issue: any) => {
        const payload: any = {
          ...issue,
          id: issueId,
          status,
          project:
            typeof issue.project === 'object' && issue.project !== null
              ? Number(issue.project.projectId ?? issue.project.id)
              : Number(issue.project),
          assignee:
            typeof issue.assignee === 'object' && issue.assignee !== null
              ? Number(issue.assignee.userId ?? issue.assignee.id)
              : Number(issue.assignee),
        };

        return this.updateIssue(payload as Issue);
      })
    );
  }
}
