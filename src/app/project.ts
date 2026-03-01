import {inject, Injectable} from '@angular/core';
import {HttpClient, HttpHeaders} from '@angular/common/http';
import {Observable} from 'rxjs';
import {AuthService} from './auth';

export interface Project {
  id: string;
  code: string;
  name: string;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProjectsResponse {
  data: Project[];
}

export interface ProjectResponse {
  data: Project;
}

@Injectable({
  providedIn: 'root',
})
export class ProjectService {
  private http = inject(HttpClient);
  private authService = inject(AuthService);
  private baseUrl = API_BASE_URL;

  private getHeaders() {
    const token = this.authService.accessToken();
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
  }

  // User scope
  getProjects(): Observable<ProjectsResponse> {
    return this.http.get<ProjectsResponse>(`${this.baseUrl}/api/v1/projects`, {
      headers: this.getHeaders()
    });
  }

  // Admin scope
  getAdminProjects(): Observable<ProjectsResponse> {
    return this.http.get<ProjectsResponse>(`${this.baseUrl}/api/v1/admin/projects`, {
      headers: this.getHeaders()
    });
  }

  getProject(id: string): Observable<ProjectResponse> {
    return this.http.get<ProjectResponse>(`${this.baseUrl}/api/v1/admin/projects/${id}`, {
      headers: this.getHeaders()
    });
  }

  createProject(project: {code: string; name: string}): Observable<ProjectResponse> {
    return this.http.post<ProjectResponse>(`${this.baseUrl}/api/v1/admin/projects`, project, {
      headers: this.getHeaders()
    });
  }

  updateProject(id: string, project: Partial<Project>): Observable<ProjectResponse> {
    return this.http.patch<ProjectResponse>(`${this.baseUrl}/api/v1/admin/projects/${id}`, project, {
      headers: this.getHeaders()
    });
  }

  deleteProject(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/api/v1/admin/projects/${id}`, {
      headers: this.getHeaders()
    });
  }
}
