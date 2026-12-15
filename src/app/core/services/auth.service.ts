import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { switchMap, tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

export interface LoginResponse { token: string; }   // TODO_TOKEN_FIELD: adjust if field differs
export interface Site { siteId: string; name?: string; }

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private readonly API = environment.apiUrl;

  login(email: string, password: string): Observable<void> {
    return this.http
      .post<LoginResponse>(`${this.API}/api/auth/login`, { email, password })
      .pipe(
        tap(res => sessionStorage.setItem('token', res.token)),
        switchMap(() => this.http.get<Site[]>(`${this.API}/api/sites`)),
        tap(sites => {
          if (!sites.length) throw new Error('No sites available for this account');
          sessionStorage.setItem('siteId', sites[0].siteId);
        }),
        switchMap(() => new Observable<void>(obs => { obs.next(); obs.complete(); })),
      );
  }

  validateToken(): Observable<boolean> {
    if (!this.isAuthenticated()) return throwError(() => new Error('No token'));
    return this.http.get<Site[]>(`${this.API}/api/sites`).pipe(
      switchMap(() => new Observable<boolean>(obs => { obs.next(true); obs.complete(); })),
    );
  }

  logout(): void {
    sessionStorage.clear();
  }

  isAuthenticated(): boolean {
    return !!(sessionStorage.getItem('token') && sessionStorage.getItem('siteId'));
  }

  getToken(): string | null {
    return sessionStorage.getItem('token');
  }

  getUserEmail(): string {
    const token = this.getToken();
    if (!token) return '';
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.email ?? '';
    } catch {
      return '';
    }
  }

  getSiteId(): string {
    return sessionStorage.getItem('siteId') ?? '';
  }
}
