import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { AppLayoutComponent } from '../../layout/app-layout/app-layout.component';
import { DwellTimePipe } from '../../shared/pipes/dwell-time.pipe';
import { AnalyticsService, EntryRecord } from '../../core/services/analytics.service';

@Component({
  selector: 'app-entries',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, AppLayoutComponent,
    MatTableModule, MatPaginatorModule, MatSortModule,
    MatIconModule, MatButtonModule, MatTooltipModule,
    MatDatepickerModule, MatNativeDateModule, MatFormFieldModule, MatInputModule,
    DwellTimePipe,
  ],
  templateUrl: './entries.component.html',
  styleUrls: ['./entries.component.scss'],
})
export class EntriesComponent implements OnInit {
  private analytics = inject(AnalyticsService);
  private fb        = inject(FormBuilder);

  displayedColumns = ['personName', 'gender', 'zoneName', 'severity', 'entryLocal', 'exitLocal', 'dwellMinutes'];
  filterColumns    = this.displayedColumns.map((c: string) => c + '-filter');

  entries      = signal<EntryRecord[]>([]);
  totalRecords = signal(0);
  page         = signal(1);
  loading      = signal(true);

  // Date range
  private todayStart = () => { const d = new Date(); d.setHours(0,0,0,0); return d.getTime(); };
  private todayEnd   = () => { const d = new Date(); d.setHours(23,59,59,999); return d.getTime(); };

  today       = new Date();
  activeQuick = signal('Today');
  dateRange   = signal({ from: this.todayStart(), to: this.todayEnd() });

  quickFilters = [
    { label: 'Today',        days: 0 },
    { label: 'Last 2 Days',  days: 2 },
    { label: 'Last 7 Days',  days: 7 },
    { label: 'Last 30 Days', days: 30 },
  ];

  rangeForm = this.fb.group({
    start: [new Date(this.todayStart())],
    end:   [new Date(this.todayEnd())],
  });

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
    const { from, to } = this.dateRange();
    this.analytics.getEntries(from, to, this.page()).subscribe({
      next: res => {
        this.entries.set(res.records);
        this.totalRecords.set(res.totalRecords);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  applyQuickFilter(q: { label: string; days: number }): void {
    this.activeQuick.set(q.label);
    const end   = new Date(); end.setHours(23, 59, 59, 999);
    const start = new Date(); start.setDate(start.getDate() - q.days); start.setHours(0, 0, 0, 0);
    this.rangeForm.setValue({ start, end });
    this.dateRange.set({ from: start.getTime(), to: end.getTime() });
    this.page.set(1);
    this.load();
  }

  onPickerClosed(): void {
    const { start, end } = this.rangeForm.value;
    if (!start || !end) return;
    this.activeQuick.set('');
    this.dateRange.set({
      from: new Date(start).setHours(0,0,0,0),
      to:   new Date(end).setHours(23,59,59,999),
    });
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
