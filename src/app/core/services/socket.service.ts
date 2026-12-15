import { Injectable, OnDestroy } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';
import { io, Socket } from 'socket.io-client';

export interface LiveOccupancyPayload { count: number; }  // TODO_OCCUPANCY_PAYLOAD: adjust shape
export interface AlertPayload {
  zone: string;
  action: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH';
  site: string;
  timestamp: number;
}  // TODO_ALERT_PAYLOAD: adjust shape

// TODO_SOCKET_EVENT: replace event name strings below once confirmed from staging
const OCCUPANCY_EVENT = 'occupancy';
const ALERT_EVENT     = 'alert';

@Injectable({ providedIn: 'root' })
export class SocketService implements OnDestroy {
  private socket!: Socket;

  connected$  = new BehaviorSubject<boolean>(false);
  occupancy$  = new Subject<LiveOccupancyPayload>();
  alerts$     = new Subject<AlertPayload>();

  constructor() {
    const token = sessionStorage.getItem('token');
    if (!token) return;
    this.socket = io('https://hiring-dev.internal.kloudspot.com', {
      auth: { token },
      reconnection: true,
    });

    this.socket.on('connect',    () => this.connected$.next(true));
    this.socket.on('disconnect', () => this.connected$.next(false));

    this.socket.on(OCCUPANCY_EVENT, (data: LiveOccupancyPayload) => this.occupancy$.next(data));
    this.socket.on(ALERT_EVENT,     (data: AlertPayload)         => this.alerts$.next(data));
  }

  disconnect(): void {
    this.socket?.disconnect();
  }

  ngOnDestroy(): void {
    this.disconnect();
  }
}
