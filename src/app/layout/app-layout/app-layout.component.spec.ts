import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AppLayoutComponent } from './app-layout.component';
import { provideRouter } from '@angular/router';
import { provideAnimations } from '@angular/platform-browser/animations';
import { AuthService } from '../../core/services/auth.service';

describe('AppLayoutComponent', () => {
  let fixture: ComponentFixture<AppLayoutComponent>;

  beforeEach(async () => {
    const authSpy = { logout: vi.fn() };
    await TestBed.configureTestingModule({
      imports: [AppLayoutComponent],
      providers: [
        provideRouter([]),
        provideAnimations(),
        { provide: AuthService, useValue: authSpy },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(AppLayoutComponent);
    fixture.detectChanges();
  });

  it('renders sidebar nav links', () => {
    expect(fixture.nativeElement.querySelector('[routerLink="/dashboard"]')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('[routerLink="/entries"]')).toBeTruthy();
  });
});
