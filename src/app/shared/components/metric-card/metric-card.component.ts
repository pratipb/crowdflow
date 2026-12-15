import { Component, input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';

export type StatusColor = 'safe' | 'warn' | 'alert' | 'default';

@Component({
  selector: 'app-metric-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './metric-card.component.html',
  styleUrls: ['./metric-card.component.scss'],
})
export class MetricCardComponent {
  title    = input.required<string>();
  value    = input<string | number | null>('—');
  label    = input<string>('');
  delta    = input<number | null>(null);
  status   = input<StatusColor>('default');
  showLive = input<boolean>(false);
  loading  = input<boolean>(false);

  borderColor = computed(() => {
    const map: Record<StatusColor, string> = {
      safe:    'var(--status-safe)',
      warn:    'var(--status-warn)',
      alert:   'var(--status-alert)',
      default: 'var(--accent-primary)',
    };
    return map[this.status()];
  });
}
