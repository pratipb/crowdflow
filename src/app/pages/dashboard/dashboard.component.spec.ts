import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DashboardComponent } from './dashboard.component';
import { AnalyticsService } from '../../core/services/analytics.service';
import { SocketService } from '../../core/services/socket.service';
import { AlertService } from '../../core/services/alert.service';
import { provideAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { provideCharts, withDefaultRegisterables } from 'ng2-charts';
import { of, Subject, NEVER } from 'rxjs';

describe('DashboardComponent', () => {
  let fixture: ComponentFixture<DashboardComponent>;
  let analyticsSpy: {
    getLiveOccupancy: ReturnType<typeof vi.fn>;
    getFootfall: ReturnType<typeof vi.fn>;
    getAvgDwell: ReturnType<typeof vi.fn>;
    getDemographics: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    analyticsSpy = {
      getLiveOccupancy: vi.fn().mockReturnValue(of({ count: 1247, timeseries: [] })),
      getFootfall:      vi.fn().mockReturnValue(of({ total: 3200, delta: 12 })),
      getAvgDwell:      vi.fn().mockReturnValue(of({ avgDwellMinutes: 42, delta: -5 })),
      getDemographics:  vi.fn().mockReturnValue(of({ hourly: [] })),
    };

    const socketSpy = { occupancy$: new Subject(), alerts$: new Subject(), connected$: of(true) };
    const alertSpy  = {
      push: vi.fn(),
      toast$: NEVER,
      unreadCount: vi.fn().mockReturnValue(0),
      history: vi.fn().mockReturnValue([]),
      clearUnread: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [DashboardComponent],
      providers: [
        provideRouter([]),
        provideAnimations(),
        provideCharts(withDefaultRegisterables()),
        { provide: AnalyticsService, useValue: analyticsSpy },
        { provide: SocketService,    useValue: socketSpy    },
        { provide: AlertService,     useValue: alertSpy     },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(DashboardComponent);
    fixture.detectChanges();
  });

  it('renders three metric cards', () => {
    const cards = fixture.nativeElement.querySelectorAll('app-metric-card');
    expect(cards.length).toBe(3);
  });

  it('calls all four analytics endpoints on init', () => {
    expect(analyticsSpy.getLiveOccupancy).toHaveBeenCalledTimes(1);
    expect(analyticsSpy.getFootfall).toHaveBeenCalledTimes(1);
    expect(analyticsSpy.getAvgDwell).toHaveBeenCalledTimes(1);
    expect(analyticsSpy.getDemographics).toHaveBeenCalledTimes(1);
  });
});
