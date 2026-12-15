import { Component, inject, signal, HostListener, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { MatIconModule } from '@angular/material/icon';
import { AlertService } from '../../../core/services/alert.service';

@Component({
  selector: 'app-bell-icon',
  standalone: true,
  imports: [CommonModule, ScrollingModule, MatIconModule],
  templateUrl: './bell-icon.component.html',
  styleUrls: ['./bell-icon.component.scss'],
})
export class BellIconComponent {
  alertService = inject(AlertService);
  open         = signal(false);
  private el   = inject(ElementRef);

  toggle(): void {
    this.open.update(v => !v);
    if (this.open()) this.alertService.clearUnread();
  }

  trackByTs(_: number, alert: { ts: number }) { return alert.ts; }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (this.open() && !this.el.nativeElement.contains(event.target)) {
      this.open.set(false);
    }
  }
}
