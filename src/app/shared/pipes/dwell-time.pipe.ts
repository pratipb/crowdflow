import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'dwellTime', standalone: true })
export class DwellTimePipe implements PipeTransform {
  transform(minutes: number | null): string {
    if (minutes == null) return '—';
    if (minutes < 60) return `${minutes}m`;
    return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
  }
}
