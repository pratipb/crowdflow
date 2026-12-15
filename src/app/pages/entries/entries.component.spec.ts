import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EntriesComponent } from './entries.component';
import { AnalyticsService, EntryRecord } from '../../core/services/analytics.service';
import { provideAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';

const mockEntry: EntryRecord = {
  name: 'John Smith', gender: 'male',
  entryTime: Date.now() - 3600000,
  exitTime:  Date.now(),
  dwellMinutes: 60,
};

describe('EntriesComponent', () => {
  let fixture: ComponentFixture<EntriesComponent>;
  let analyticsSpy: { getEntries: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    analyticsSpy = { getEntries: vi.fn().mockReturnValue(of({ data: [mockEntry], total: 1 })) };

    await TestBed.configureTestingModule({
      imports: [EntriesComponent],
      providers: [
        provideRouter([]),
        provideAnimations(),
        { provide: AnalyticsService, useValue: analyticsSpy },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(EntriesComponent);
    fixture.detectChanges();
  });

  it('renders entries', () => {
    expect(fixture.nativeElement.textContent).toContain('John Smith');
  });

  it('shows gender chip', () => {
    const chip = fixture.nativeElement.querySelector('.gender-chip');
    expect(chip).toBeTruthy();
  });

  it('calls getEntries with page=1 on init', () => {
    expect(analyticsSpy.getEntries).toHaveBeenCalledWith(
      expect.any(Number), expect.any(Number), 1
    );
  });
});
