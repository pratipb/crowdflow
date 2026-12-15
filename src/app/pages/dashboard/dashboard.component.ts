import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { BaseChartDirective } from 'ng2-charts';
import { ChartData, ChartOptions } from 'chart.js';
import { forkJoin } from 'rxjs';
import { AppLayoutComponent } from '../../layout/app-layout/app-layout.component';
import { MetricCardComponent } from '../../shared/components/metric-card/metric-card.component';
import { AnalyticsService, DemographicsHour } from '../../core/services/analytics.service';
import { SocketService } from '../../core/services/socket.service';
import { AlertService } from '../../core/services/alert.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule, AppLayoutComponent, MetricCardComponent,
    MatDatepickerModule, MatNativeDateModule, MatFormFieldModule, MatInputModule,
    MatButtonToggleModule, BaseChartDirective,
  ],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
})
export class DashboardComponent implements OnInit {
  private analytics = inject(AnalyticsService);
  private socket    = inject(SocketService);
  private alertSvc  = inject(AlertService);

  loading      = signal(true);
  occupancy    = signal(0);
  footfall     = signal(0);
  avgDwell     = signal(0);
  footfallDelta = signal<number | null>(null);
  dwellDelta    = signal<number | null>(null);
  socketConnected = this.socket.connected$;

  demoTab       = signal<'trend' | 'split'>('trend');
  rawDemoData   = signal<DemographicsHour[]>([]);

  private todayStart = () => {
    const d = new Date(); d.setHours(0,0,0,0); return d.getTime();
  };
  private todayEnd = () => {
    const d = new Date(); d.setHours(23,59,59,999); return d.getTime();
  };

  dateRange = signal({ from: this.todayStart(), to: this.todayEnd() });

  occupancyChartData = signal<ChartData<'line'>>({ labels: [], datasets: [] });
  occupancyChartOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#fff', titleColor: '#0F172A', bodyColor: '#64748B',
        borderColor: '#E2E8F0', borderWidth: 1,
      },
    },
    scales: {
      x: { ticks: { color: '#64748B' }, grid: { display: false } },
      y: { ticks: { color: '#64748B' }, grid: { color: '#F1F5F9' } },
    },
  };

  demoLineData = computed<ChartData<'line'>>(() => ({
    labels: this.rawDemoData().map(h => `${h.hour}:00`),
    datasets: [
      { label: 'Male',   data: this.rawDemoData().map(h => h.male),
        borderColor: '#2563EB', backgroundColor: 'transparent', tension: 0.3 },
      { label: 'Female', data: this.rawDemoData().map(h => h.female),
        borderColor: '#DB2777', backgroundColor: 'transparent', tension: 0.3 },
    ],
  }));

  demoDonutData = computed<ChartData<'doughnut'>>(() => {
    const total = this.rawDemoData().reduce(
      (acc, h) => ({ male: acc.male + h.male, female: acc.female + h.female }),
      { male: 0, female: 0 }
    );
    return {
      labels: ['Male', 'Female'],
      datasets: [{ data: [total.male, total.female],
        backgroundColor: ['#2563EB', '#DB2777'] }],
    };
  });

  ngOnInit(): void {
    this.loadAll();
    this.socket.occupancy$.subscribe(payload => this.occupancy.set(payload.count));
    this.socket.alerts$.subscribe(alert => this.alertSvc.push(alert));
  }

  loadAll(): void {
    const { from, to } = this.dateRange();
    this.loading.set(true);
    forkJoin({
      occ:   this.analytics.getLiveOccupancy(from, to),
      foot:  this.analytics.getFootfall(from, to),
      dwell: this.analytics.getAvgDwell(from, to),
      demo:  this.analytics.getDemographics(from, to),
    }).subscribe({
      next: ({ occ, foot, dwell, demo }) => {
        this.occupancy.set(occ.count);
        this.footfall.set(foot.total);
        this.footfallDelta.set(foot.delta ?? null);
        this.avgDwell.set(dwell.avgDwellMinutes);
        this.dwellDelta.set(dwell.delta ?? null);
        this.rawDemoData.set(demo.hourly);

        if (occ.timeseries?.length) {
          this.occupancyChartData.set({
            labels: occ.timeseries.map(p => new Date(p.time).toLocaleTimeString()),
            datasets: [{
              data: occ.timeseries.map(p => p.count),
              borderColor: '#2563EB',
              backgroundColor: 'rgba(37,99,235,0.08)',
              fill: true, tension: 0.3,
            }],
          });
        }
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  onDateRangeChange(from: Date | null, to: Date | null): void {
    if (!from || !to) return;
    this.dateRange.set({
      from: from.setHours(0,0,0,0),
      to:   to.setHours(23,59,59,999),
    });
    this.loadAll();
  }
}
