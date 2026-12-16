import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBar } from '@angular/material/snack-bar';
import { BaseChartDirective } from 'ng2-charts';
import { ChartData, ChartOptions } from 'chart.js';
import { forkJoin } from 'rxjs';
import { AppLayoutComponent } from '../../layout/app-layout/app-layout.component';
import { MetricCardComponent } from '../../shared/components/metric-card/metric-card.component';
import { DateFilterBarComponent, DateRange } from '../../shared/components/date-filter-bar/date-filter-bar.component';
import { AnalyticsService, DemographicsBucket } from '../../core/services/analytics.service';
import { SocketService } from '../../core/services/socket.service';
import { AlertService } from '../../core/services/alert.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule, AppLayoutComponent, MetricCardComponent, DateFilterBarComponent,
    MatButtonToggleModule, MatIconModule, MatButtonModule, MatTooltipModule, BaseChartDirective,
  ],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
})
export class DashboardComponent implements OnInit {
  private analytics = inject(AnalyticsService);
  private socket    = inject(SocketService);
  private alertSvc  = inject(AlertService);
  private snackBar  = inject(MatSnackBar);

  loading      = signal(true);
  error        = signal('');
  occupancy    = signal(0);
  footfall     = signal(0);
  avgDwell     = signal(0);
  socketConnected = this.socket.connected$;

  demoTab     = signal<'trend' | 'split'>('trend');
  rawDemoData = signal<DemographicsBucket[]>([]);

  private todayStart = () => { const d = new Date(); d.setHours(0,0,0,0); return d.getTime(); };
  private todayEnd   = () => { const d = new Date(); d.setHours(23,59,59,999); return d.getTime(); };

  dateRange = signal({ from: this.todayStart(), to: this.todayEnd() });

  occupancyChartData = signal<ChartData<'line'>>({ labels: [], datasets: [] });

  demoChartOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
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

  demoDonutOptions: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
  };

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
    labels: this.rawDemoData().map(b => b.local.substring(11, 16)),
    datasets: [
      { label: 'Male',   data: this.rawDemoData().map(b => b.male),
        borderColor: '#2563EB', backgroundColor: 'transparent', tension: 0.3 },
      { label: 'Female', data: this.rawDemoData().map(b => b.female),
        borderColor: '#DB2777', backgroundColor: 'transparent', tension: 0.3 },
    ],
  }));

  demoDonutData = computed<ChartData<'doughnut'>>(() => {
    const total = this.rawDemoData().reduce(
      (acc, b) => ({ male: acc.male + b.male, female: acc.female + b.female }),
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
    this.socket.occupancy$.subscribe(payload => this.occupancy.set(payload.siteOccupancy));
    this.socket.alerts$.subscribe(alert => this.alertSvc.push(alert));
  }

  onRangeChange(range: DateRange): void {
    this.dateRange.set(range);
    this.loadAll();
  }

  loadAll(): void {
    const { from, to } = this.dateRange();
    this.loading.set(true);
    this.error.set('');
    forkJoin({
      occ:   this.analytics.getLiveOccupancy(from, to),
      foot:  this.analytics.getFootfall(from, to),
      dwell: this.analytics.getAvgDwell(from, to),
      demo:  this.analytics.getDemographics(from, to),
    }).subscribe({
      next: ({ occ, foot, dwell, demo }) => {
        const maxAvg = occ.buckets.reduce((m, b) => Math.max(m, b.avg), 0);
        this.occupancy.set(Math.round(maxAvg));
        this.footfall.set(foot.footfall);
        this.avgDwell.set(Math.round(dwell.avgDwellMinutes));
        this.rawDemoData.set(demo.buckets);

        if (occ.buckets.length) {
          this.occupancyChartData.set({
            labels: occ.buckets.map(b => b.local.substring(11, 16)),
            datasets: [{
              data: occ.buckets.map(b => b.avg),
              borderColor: '#2563EB',
              backgroundColor: 'rgba(37,99,235,0.08)',
              fill: true, tension: 0.3,
            }],
          });
        }
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.error.set('Failed to load dashboard data.');
        this.snackBar.open('Failed to load dashboard data.', 'Retry', {
          duration: 6000, panelClass: 'snack-error',
        }).onAction().subscribe(() => this.loadAll());
      },
    });
  }
}
