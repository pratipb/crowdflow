import { Component, inject, signal, OnInit } from '@angular/core';
import { AlertToastComponent } from './alert-toast.component';
import { AlertService } from '../../../core/services/alert.service';
import { AlertPayload } from '../../../core/services/socket.service';

@Component({
  selector: 'app-alert-toast-container',
  standalone: true,
  imports: [AlertToastComponent],
  template: `
    <div class="toast-stack">
      @for (alert of toasts(); track alert.timestamp) {
        <app-alert-toast [alert]="alert" (dismiss)="remove(alert)" />
      }
    </div>
  `,
  styles: [`
    .toast-stack {
      position: fixed;
      top: 16px;
      right: 16px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      z-index: 1000;
    }
    @media (max-width: 767px) {
      .toast-stack {
        top: auto;
        bottom: 0;
        right: 0;
        left: 0;
      }
    }
  `],
})
export class AlertToastContainerComponent implements OnInit {
  private alertService = inject(AlertService);
  toasts = signal<AlertPayload[]>([]);

  ngOnInit(): void {
    this.alertService.toast$.subscribe(alert => {
      this.toasts.update(t => [alert, ...t].slice(0, 3));
    });
  }

  remove(alert: AlertPayload): void {
    this.toasts.update(t => t.filter(a => a.timestamp !== alert.timestamp));
  }
}
