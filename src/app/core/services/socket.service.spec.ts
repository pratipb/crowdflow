import { TestBed } from '@angular/core/testing';
import { SocketService } from './socket.service';

describe('SocketService', () => {
  let service: SocketService;

  beforeEach(() => {
    sessionStorage.setItem('token', 'test-token');
    TestBed.configureTestingModule({});
    service = TestBed.inject(SocketService);
  });

  afterEach(() => {
    service.disconnect();
    sessionStorage.clear();
  });

  it('creates service without throwing', () => {
    expect(service).toBeTruthy();
  });

  it('connected$ emits a boolean', () => new Promise<void>((resolve) => {
    service.connected$.subscribe(val => {
      expect(typeof val).toBe('boolean');
      resolve();
    });
  }));

  it('occupancy$ is defined', () => {
    expect(service.occupancy$).toBeDefined();
  });

  it('alerts$ is defined', () => {
    expect(service.alerts$).toBeDefined();
  });
});
