import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AnalyticsService } from './analytics.service';

describe('AnalyticsService', () => {
  let service: AnalyticsService;
  let http: HttpTestingController;
  const from = 1700000000000;
  const to   = 1700086399000;

  beforeEach(() => {
    sessionStorage.setItem('siteId', 'site-1');
    TestBed.configureTestingModule({
      providers: [AnalyticsService, provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(AnalyticsService);
    http    = TestBed.inject(HttpTestingController);
  });

  afterEach(() => { http.verify(); sessionStorage.clear(); });

  it('getLiveOccupancy calls correct endpoint', () => {
    service.getLiveOccupancy(from, to).subscribe();
    const req = http.expectOne(r => r.url.includes('/api/analytics/occupancy'));
    expect(req.request.method).toBe('POST');
    req.flush({ count: 500 });
  });

  it('getFootfall calls footfall endpoint', () => {
    service.getFootfall(from, to).subscribe();
    const req = http.expectOne(r => r.url.includes('/api/analytics/footfall'));
    expect(req.request.method).toBe('POST');
    req.flush({ total: 1200 });
  });

  it('getDemographics calls demographics endpoint', () => {
    service.getDemographics(from, to).subscribe();
    const req = http.expectOne(r => r.url.includes('/api/analytics/demographics'));
    expect(req.request.method).toBe('POST');
    req.flush({ hourly: [] });
  });

  it('getEntries sends pageSize=20 and page param', () => {
    service.getEntries(from, to, 2).subscribe();
    const req = http.expectOne(r => r.url.includes('/api/entry-exit'));
    expect(req.request.params.get('pageSize')).toBe('20');
    expect(req.request.params.get('page')).toBe('2');
    req.flush({ data: [], total: 0 });
  });
});
