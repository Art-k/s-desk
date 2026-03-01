import {inject, Injectable, signal} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Observable, tap} from 'rxjs';

export interface User {
  id: string;
  email: string;
  name: string;
  role: string;
}

export interface AuthResponse {
  data: {
    access_token: string;
    token_type: string;
    expires_in: number;
    user: User;
  };
}

export interface OtpRequestResponse {
  data: {
    ttl_seconds: number;
    cooldown_seconds: number;
  };
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private http = inject(HttpClient);
  private baseUrl = API_BASE_URL;

  currentUser = signal<User | null>(null);
  accessToken = signal<string | null>(null);

  requestOtp(email: string): Observable<OtpRequestResponse> {
    return this.http.post<OtpRequestResponse>(`${this.baseUrl}/api/v1/auth/request-otp`, {
      email,
    });
  }

  verifyOtp(email: string, code: string): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.baseUrl}/api/v1/auth/verify-otp`, {
        email,
        code,
      })
      .pipe(
        tap((response) => {
          this.accessToken.set(response.data.access_token);
          this.currentUser.set(response.data.user);
          // In a real app, we might save to localStorage here
        })
      );
  }

  logout() {
    this.accessToken.set(null);
    this.currentUser.set(null);
  }

  isAuthenticated(): boolean {
    return !!this.accessToken();
  }
}
