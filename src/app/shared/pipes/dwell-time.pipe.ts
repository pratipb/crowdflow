import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'dwellTime', standalone: true })
export class DwellTimePipe implements PipeTransform {
  transform(minutes: number): string {
    if (minutes < 60) return `${minutes}m`;
    return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
  }
}
