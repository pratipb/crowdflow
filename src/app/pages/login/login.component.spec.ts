import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideAnimations } from '@angular/platform-browser/animations';
import { LoginComponent } from './login.component';
import { AuthService } from '../../core/services/auth.service';
import { of, throwError, Observable } from 'rxjs';

describe('LoginComponent', () => {
  let fixture: ComponentFixture<LoginComponent>;
  let authSpy: { login: ReturnType<typeof vi.fn>; isAuthenticated: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    authSpy = { login: vi.fn(), isAuthenticated: vi.fn().mockReturnValue(false) };

    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [
        provideRouter([]),
        provideAnimations(),
        { provide: AuthService, useValue: authSpy },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(LoginComponent);
    fixture.detectChanges();
  });

  it('disables button while loading', () => {
    authSpy.login.mockReturnValue(new Observable(() => {}));
    const btn = fixture.nativeElement.querySelector('button[type="submit"]');
    fixture.componentInstance.form.setValue({ email: 'a@b.com', password: 'pass' });
    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));
    fixture.detectChanges();
    expect(btn.disabled).toBe(true);
  });

  it('shows error message on login failure', () => {
    authSpy.login.mockReturnValue(throwError(() => ({ error: { message: 'Invalid credentials' } })));
    fixture.componentInstance.form.setValue({ email: 'a@b.com', password: 'wrong' });
    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Invalid credentials');
  });
});
