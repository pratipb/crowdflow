import { Component, input, output, OnInit, OnDestroy } from '@angular/core';
import { AlertPayload } from '../../../core/services/socket.service';

@Component({
  selector: 'app-alert-toast',
  standalone: true,
  templateUrl: './alert-toast.component.html',
  styleUrls: ['./alert-toast.component.scss'],
})
export class AlertToastComponent implements OnInit, OnDestroy {
  alert   = input.required<AlertPayload>();
  dismiss = output<void>();

  private timer!: ReturnType<typeof setTimeout>;

  ngOnInit(): void {
    this.timer = setTimeout(() => this.dismiss.emit(), 8000);
  }

  ngOnDestroy(): void {
    clearTimeout(this.timer);
  }
}
