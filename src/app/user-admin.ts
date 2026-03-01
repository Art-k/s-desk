import {inject, Injectable} from '@angular/core';
import {HttpClient, HttpHeaders, HttpParams} from '@angular/common/http';
import {Observable} from 'rxjs';
import {AuthService} from './auth';

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: 'user' | 'admin';
  active: boolean;
  created_by_id: string | null;
  created_by: string | null;
  last_active_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface UsersListResponse {
  data: {
    items: AdminUser[];
    page: number;
    size: number;
    total: number;
  };
}

export interface UserResponse {
  data: AdminUser;
}

export interface UserProjectsResponse {
  data: {
    project_ids: string[];
    admin_all_projects: boolean;
  };
}

export interface UserHistoryItem {
  id: string;
  action: string;
  entity_type: string;
  payload: string;
  actor_id: string;
  actor_name: string;
  created_at: string;
}

export interface UserHistoryResponse {
  data: {
    items: UserHistoryItem[];
    page: number;
    size: number;
    total: number;
  };
}

@Injectable({
  providedIn: 'root',
})
export class UserAdminService {
  private http = inject(HttpClient);
  private authService = inject(AuthService);
  private baseUrl = API_BASE_URL;

  private getHeaders() {
    const token = this.authService.accessToken();
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
  }

  getUsers(params: {
    page?: number;
    size?: number;
    q?: string;
    sort_by?: string;
    order?: 'ASC' | 'DESC';
  }): Observable<UsersListResponse> {
    let httpParams = new HttpParams();
    if (params.page) httpParams = httpParams.set('page', params.page.toString());
    if (params.size) httpParams = httpParams.set('size', params.size.toString());
    if (params.q) httpParams = httpParams.set('q', params.q);
    if (params.sort_by) httpParams = httpParams.set('sort_by', params.sort_by);
    if (params.order) httpParams = httpParams.set('order', params.order);

    return this.http.get<UsersListResponse>(`${this.baseUrl}/api/v1/admin/users`, {
      headers: this.getHeaders(),
      params: httpParams
    });
  }

  getUser(id: string): Observable<UserResponse> {
    return this.http.get<UserResponse>(`${this.baseUrl}/api/v1/admin/users/${id}`, {
      headers: this.getHeaders()
    });
  }

  createUser(user: {email: string; name: string; role?: string}): Observable<UserResponse> {
    return this.http.post<UserResponse>(`${this.baseUrl}/api/v1/admin/users`, user, {
      headers: this.getHeaders()
    });
  }

  updateUser(id: string, user: Partial<{name: string; role: string; active: boolean}>): Observable<{data: {updated: boolean}}> {
    return this.http.patch<{data: {updated: boolean}}>(`${this.baseUrl}/api/v1/admin/users/${id}`, user, {
      headers: this.getHeaders()
    });
  }

  deleteUser(id: string): Observable<{data: {deactivated: boolean}}> {
    return this.http.delete<{data: {deactivated: boolean}}>(`${this.baseUrl}/api/v1/admin/users/${id}`, {
      headers: this.getHeaders()
    });
  }

  getUserProjects(id: string): Observable<UserProjectsResponse> {
    return this.http.get<UserProjectsResponse>(`${this.baseUrl}/api/v1/admin/users/${id}/projects`, {
      headers: this.getHeaders()
    });
  }

  updateUserProjects(id: string, projectIds: string[]): Observable<{data: {updated: boolean; admin_all_projects: boolean; project_ids: string[]}}> {
    return this.http.put<{data: {updated: boolean; admin_all_projects: boolean; project_ids: string[]}}>(
      `${this.baseUrl}/api/v1/admin/users/${id}/projects`,
      {project_ids: projectIds},
      {headers: this.getHeaders()}
    );
  }

  getUserHistory(id: string, params: {page?: number; size?: number}): Observable<UserHistoryResponse> {
    let httpParams = new HttpParams();
    if (params.page) httpParams = httpParams.set('page', params.page.toString());
    if (params.size) httpParams = httpParams.set('size', params.size.toString());

    return this.http.get<UserHistoryResponse>(`${this.baseUrl}/api/v1/admin/users/${id}/history`, {
      headers: this.getHeaders(),
      params: httpParams
    });
  }
}
