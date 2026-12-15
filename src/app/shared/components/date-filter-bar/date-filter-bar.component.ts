import { Component, inject, signal, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder } from '@angular/forms';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

export interface DateRange { from: number; to: number; }

@Component({
  selector: 'app-date-filter-bar',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule,
    MatDatepickerModule, MatNativeDateModule, MatFormFieldModule, MatInputModule,
  ],
  templateUrl: './date-filter-bar.component.html',
  styleUrls: ['./date-filter-bar.component.scss'],
})
export class DateFilterBarComponent {
  private fb = inject(FormBuilder);

  rangeChange = output<DateRange>();

  today       = new Date();
  activeQuick = signal('Today');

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

  private todayStart(): number { const d = new Date(); d.setHours(0,0,0,0); return d.getTime(); }
  private todayEnd():   number { const d = new Date(); d.setHours(23,59,59,999); return d.getTime(); }

  applyQuickFilter(q: { label: string; days: number }): void {
    this.activeQuick.set(q.label);
    const end   = new Date(); end.setHours(23, 59, 59, 999);
    const start = new Date(); start.setDate(start.getDate() - q.days); start.setHours(0, 0, 0, 0);
    this.rangeForm.setValue({ start, end });
    this.rangeChange.emit({ from: start.getTime(), to: end.getTime() });
  }

  onPickerClosed(): void {
    const { start, end } = this.rangeForm.value;
    if (!start || !end) return;
    this.activeQuick.set('');
    this.rangeChange.emit({
      from: new Date(start).setHours(0,0,0,0),
      to:   new Date(end).setHours(23,59,59,999),
    });
  }
}
