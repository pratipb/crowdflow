import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BellIconComponent } from './bell-icon.component';
import { AlertService } from '../../../core/services/alert.service';
import { AlertPayload } from '../../../core/services/socket.service';
import { provideAnimations } from '@angular/platform-browser/animations';

describe('BellIconComponent', () => {
  let fixture: ComponentFixture<BellIconComponent>;
  let alertService: AlertService;
  const mockAlert: AlertPayload = {
    zone: 'A', action: 'Entry', severity: 'HIGH', site: 'Mall', timestamp: Date.now()
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BellIconComponent],
      providers: [provideAnimations()],
    }).compileComponents();
    fixture      = TestBed.createComponent(BellIconComponent);
    alertService = TestBed.inject(AlertService);
    fixture.detectChanges();
  });

  it('shows no badge when unread count is 0', () => {
    expect(fixture.nativeElement.querySelector('.badge')).toBeNull();
  });

  it('shows badge when there are unread alerts', () => {
    alertService.push(mockAlert);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.badge')).toBeTruthy();
  });

  it('clears unread on dropdown open', () => {
    alertService.push(mockAlert);
    fixture.detectChanges();
    fixture.nativeElement.querySelector('.bell-btn').click();
    fixture.detectChanges();
    expect(alertService.unreadCount()).toBe(0);
  });
});
