import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let http: HttpTestingController;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        AuthService,
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(AuthService);
    http   = TestBed.inject(HttpTestingController);
  });

  afterEach(() => { http.verify(); sessionStorage.clear(); });

  it('stores token and siteId after successful login', () => {
    service.login('test@test.com', 'pass').subscribe();
    http.expectOne(r => r.url.includes('/api/auth/login')).flush({ token: 'jwt-abc' });
    http.expectOne(r => r.url.includes('/api/sites')).flush([{ siteId: 'site-1' }]);
    expect(sessionStorage.getItem('token')).toBe('jwt-abc');
    expect(sessionStorage.getItem('siteId')).toBe('site-1');
  });

  it('isAuthenticated returns true when token and siteId present', () => {
    sessionStorage.setItem('token', 'x');
    sessionStorage.setItem('siteId', 'y');
    expect(service.isAuthenticated()).toBe(true);
  });

  it('isAuthenticated returns false when token missing', () => {
    sessionStorage.setItem('siteId', 'y');
    expect(service.isAuthenticated()).toBe(false);
  });

  it('logout clears sessionStorage', () => {
    sessionStorage.setItem('token', 'x');
    sessionStorage.setItem('siteId', 'y');
    service.logout();
    expect(sessionStorage.getItem('token')).toBeNull();
    expect(sessionStorage.getItem('siteId')).toBeNull();
  });

  it('throws if sites array is empty', () => new Promise<void>((resolve) => {
    service.login('test@test.com', 'pass').subscribe({
      error: (e) => { expect(e.message).toContain('No sites'); resolve(); }
    });
    http.expectOne(r => r.url.includes('/api/auth/login')).flush({ token: 'jwt-abc' });
    http.expectOne(r => r.url.includes('/api/sites')).flush([]);
  }));
});
