import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AlertToastComponent } from './alert-toast.component';
import { AlertPayload } from '../../../core/services/socket.service';

const mockAlert: AlertPayload = {
  zone: 'Zone A', action: 'Entry', severity: 'HIGH', site: 'Main Mall', timestamp: Date.now()
};

describe('AlertToastComponent', () => {
  let fixture: ComponentFixture<AlertToastComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [AlertToastComponent] }).compileComponents();
    fixture = TestBed.createComponent(AlertToastComponent);
  });

  it('renders zone and severity', () => {
    fixture.componentRef.setInput('alert', mockAlert);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Zone A');
    expect(fixture.nativeElement.textContent).toContain('HIGH');
  });

  it('emits dismiss event when dismiss clicked', () => {
    fixture.componentRef.setInput('alert', mockAlert);
    fixture.detectChanges();
    let dismissed = false;
    fixture.componentInstance.dismiss.subscribe(() => (dismissed = true));
    fixture.nativeElement.querySelector('.dismiss-btn').click();
    expect(dismissed).toBe(true);
  });
});
