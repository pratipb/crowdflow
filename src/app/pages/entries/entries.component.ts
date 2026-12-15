import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { AppLayoutComponent } from '../../layout/app-layout/app-layout.component';
import { DwellTimePipe } from '../../shared/pipes/dwell-time.pipe';
import { AnalyticsService, EntryRecord } from '../../core/services/analytics.service';

@Component({
  selector: 'app-entries',
  standalone: true,
  imports: [
    CommonModule, AppLayoutComponent,
    MatTableModule, MatPaginatorModule,
    DwellTimePipe,
  ],
  templateUrl: './entries.component.html',
  styleUrls: ['./entries.component.scss'],
})
export class EntriesComponent implements OnInit {
  private analytics = inject(AnalyticsService);

  displayedColumns = ['name', 'gender', 'entryTime', 'exitTime', 'dwellTime'];
  entries   = signal<EntryRecord[]>([]);
  total     = signal(0);
  page      = signal(1);
  loading   = signal(true);

  private from = () => { const d = new Date(); d.setHours(0,0,0,0); return d.getTime(); };
  private to   = () => { const d = new Date(); d.setHours(23,59,59,999); return d.getTime(); };

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading.set(true);
    this.analytics.getEntries(this.from(), this.to(), this.page()).subscribe({
      next: res => {
        this.entries.set(res.data);
        this.total.set(res.total);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  onPage(e: PageEvent): void {
    this.page.set(e.pageIndex + 1);
    this.load();
  }

  formatTime(epoch: number): string {
    return new Date(epoch).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
}
