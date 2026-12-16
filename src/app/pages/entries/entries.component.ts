import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AppLayoutComponent } from '../../layout/app-layout/app-layout.component';
import { DateFilterBarComponent, DateRange } from '../../shared/components/date-filter-bar/date-filter-bar.component';
import { DwellTimePipe } from '../../shared/pipes/dwell-time.pipe';
import { AnalyticsService, EntryRecord } from '../../core/services/analytics.service';

@Component({
  selector: 'app-entries',
  standalone: true,
  imports: [
    CommonModule, AppLayoutComponent, DateFilterBarComponent,
    MatTableModule, MatPaginatorModule, MatSortModule,
    MatIconModule, MatButtonModule, MatTooltipModule,
    MatProgressBarModule, MatProgressSpinnerModule,
    DwellTimePipe,
  ],
  templateUrl: './entries.component.html',
  styleUrls: ['./entries.component.scss'],
})
export class EntriesComponent implements OnInit {
  private analytics = inject(AnalyticsService);
  private snackBar  = inject(MatSnackBar);

  displayedColumns = ['personName', 'gender', 'zoneName', 'severity', 'entryLocal', 'exitLocal', 'dwellMinutes'];
  filterColumns    = this.displayedColumns.map((c: string) => c + '-filter');

  entries      = signal<EntryRecord[]>([]);
  totalRecords = signal(0);
  page         = signal(1);
  loading      = signal(true);
  error        = signal('');

  private todayStart = () => { const d = new Date(); d.setHours(0,0,0,0); return d.getTime(); };
  private todayEnd   = () => { const d = new Date(); d.setHours(23,59,59,999); return d.getTime(); };
  dateRange = signal({ from: this.todayStart(), to: this.todayEnd() });

  // Column filters
  nameFilter      = signal('');
  genderFilter    = signal('');
  zoneFilter      = signal('');
  severityFilter  = signal('');
  entryTimeFilter = signal('');

  // Sort
  sortCol = signal('');
  sortDir = signal<'asc' | 'desc'>('asc');

  filteredEntries = computed(() => {
    const name     = this.nameFilter().toLowerCase();
    const gender   = this.genderFilter();
    const zone     = this.zoneFilter().toLowerCase();
    const severity = this.severityFilter();
    const entry    = this.entryTimeFilter().toLowerCase();
    const col      = this.sortCol();
    const dir      = this.sortDir();

    let data = this.entries().filter(r =>
      (!name     || r.personName.toLowerCase().includes(name)) &&
      (!gender   || r.gender === gender) &&
      (!zone     || r.zoneName.toLowerCase().includes(zone)) &&
      (!severity || r.severity === severity) &&
      (!entry    || (r.entryLocal ?? '').toLowerCase().includes(entry))
    );

    if (col) {
      data = [...data].sort((a, b) => {
        const av = (a as any)[col] ?? '';
        const bv = (b as any)[col] ?? '';
        const cmp = av < bv ? -1 : av > bv ? 1 : 0;
        return dir === 'asc' ? cmp : -cmp;
      });
    }

    return data;
  });

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading.set(true);
    this.error.set('');
    const { from, to } = this.dateRange();
    this.analytics.getEntries(from, to, this.page()).subscribe({
      next: res => {
        this.entries.set(res.records);
        this.totalRecords.set(res.totalRecords);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.error.set('Failed to load entries.');
        this.snackBar.open('Failed to load entries.', 'Retry', {
          duration: 6000, panelClass: 'snack-error',
        }).onAction().subscribe(() => this.load());
      },
    });
  }

  onRangeChange(range: DateRange): void {
    this.dateRange.set(range);
    this.page.set(1);
    this.load();
  }

  onPage(e: PageEvent): void {
    this.page.set(e.pageIndex + 1);
    this.load();
  }

  onSort(sort: Sort): void {
    this.sortCol.set(sort.active);
    this.sortDir.set(sort.direction as 'asc' | 'desc' || 'asc');
  }

  timeOnly(local: string | null): string {
    if (!local) return '—';
    return local.split(' ')[1] ?? local;
  }
}
