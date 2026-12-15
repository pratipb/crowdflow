import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MetricCardComponent } from './metric-card.component';
import { By } from '@angular/platform-browser';

describe('MetricCardComponent', () => {
  let fixture: ComponentFixture<MetricCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [MetricCardComponent] }).compileComponents();
    fixture = TestBed.createComponent(MetricCardComponent);
    fixture.componentRef.setInput('title', 'Test');
  });

  it('renders metric value', () => {
    fixture.componentRef.setInput('value', '1,247');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('1,247');
  });

  it('shows live dot when showLive is true', () => {
    fixture.componentRef.setInput('showLive', true);
    fixture.detectChanges();
    const dot = fixture.debugElement.query(By.css('.live-dot'));
    expect(dot).toBeTruthy();
  });

  it('hides live dot when showLive is false', () => {
    fixture.componentRef.setInput('showLive', false);
    fixture.detectChanges();
    const dot = fixture.debugElement.query(By.css('.live-dot'));
    expect(dot).toBeNull();
  });

  it('applies loading skeleton when loading is true', () => {
    fixture.componentRef.setInput('loading', true);
    fixture.detectChanges();
    const skeleton = fixture.debugElement.query(By.css('.skeleton'));
    expect(skeleton).toBeTruthy();
  });
});
