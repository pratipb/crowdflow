import { TestBed } from '@angular/core/testing';
import { AlertService } from './alert.service';
import { AlertPayload } from './socket.service';

const mockAlert: AlertPayload = {
  zone: 'Zone A', action: 'Entry', severity: 'HIGH', site: 'Main Mall', timestamp: Date.now()
};

describe('AlertService', () => {
  let service: AlertService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AlertService);
  });

  it('starts with 0 unread count', () => {
    expect(service.unreadCount()).toBe(0);
  });

  it('incrementing on new alert emits toast and increments badge', () => {
    let toasted: AlertPayload | undefined;
    service.toast$.subscribe(a => (toasted = a));
    service.push(mockAlert);
    expect(service.unreadCount()).toBe(1);
    expect(toasted).toEqual(mockAlert);
  });

  it('clearUnread resets count to 0', () => {
    service.push(mockAlert);
    service.clearUnread();
    expect(service.unreadCount()).toBe(0);
  });

  it('history returns most recent first', () => {
    const a1 = { ...mockAlert, timestamp: 1 };
    const a2 = { ...mockAlert, timestamp: 2 };
    service.push(a1);
    service.push(a2);
    expect(service.history()[0].timestamp).toBe(2);
  });
});
