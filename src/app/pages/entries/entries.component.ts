import { Component, inject, OnInit, signal, computed } from '@angular/core';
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

  displayedColumns = ['personName', 'gender', 'zoneName', 'severity', 'entryLocal', 'exitLocal', 'dwellMinutes'];
  filterColumns    = this.displayedColumns.map((c: string) => c + '-filter');

  entries      = signal<EntryRecord[]>([]);
  totalRecords = signal(0);
  page         = signal(1);
  loading      = signal(true);

  // Column filters
  nameFilter     = signal('');
  genderFilter   = signal('');
  zoneFilter     = signal('');
  severityFilter = signal('');
  entryTimeFilter = signal('');

  filteredEntries = computed(() => {
    const name     = this.nameFilter().toLowerCase();
    const gender   = this.genderFilter();
    const zone     = this.zoneFilter().toLowerCase();
    const severity = this.severityFilter();
    const entry    = this.entryTimeFilter().toLowerCase();

    return this.entries().filter(r =>
      (!name     || r.personName.toLowerCase().includes(name)) &&
      (!gender   || r.gender === gender) &&
      (!zone     || r.zoneName.toLowerCase().includes(zone)) &&
      (!severity || r.severity === severity) &&
      (!entry    || (r.entryLocal ?? '').toLowerCase().includes(entry))
    );
  });

  private from = () => { const d = new Date(); d.setHours(0,0,0,0); return d.getTime(); };
  private to   = () => { const d = new Date(); d.setHours(23,59,59,999); return d.getTime(); };

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading.set(true);
    this.analytics.getEntries(this.from(), this.to(), this.page()).subscribe({
      next: res => {
        this.entries.set(res.records);
        this.totalRecords.set(res.totalRecords);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  onPage(e: PageEvent): void {
    this.page.set(e.pageIndex + 1);
    this.load();
  }

  timeOnly(local: string | null): string {
    if (!local) return '—';
    return local.split(' ')[1] ?? local;
  }
}
