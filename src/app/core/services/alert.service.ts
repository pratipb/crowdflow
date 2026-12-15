import { Injectable, signal, computed } from '@angular/core';
import { Subject } from 'rxjs';
import { AlertPayload } from './socket.service';

@Injectable({ providedIn: 'root' })
export class AlertService {
  private _history  = signal<AlertPayload[]>([]);
  private _unread   = signal<number>(0);

  toast$ = new Subject<AlertPayload>();

  history  = computed(() => [...this._history()].sort((a, b) => b.ts - a.ts));
  unreadCount = computed(() => this._unread());

  push(alert: AlertPayload): void {
    this._history.update(h => [...h, alert]);
    this._unread.update(n => n + 1);
    this.toast$.next(alert);
  }

  clearUnread(): void {
    this._unread.set(0);
  }

  clearAll(): void {
    this._history.set([]);
    this._unread.set(0);
  }
}
