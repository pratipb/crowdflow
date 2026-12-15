import { Injectable, OnDestroy } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';
import { io, Socket } from 'socket.io-client';
import { environment } from '../../../environments/environment';

export interface LiveOccupancyPayload {
  ts: number;
  siteId: string;
  siteOccupancy: number;
  zoneId: string;
  zoneOccupancy: number;
  genderCount: { male: number; female: number };
}

export interface AlertPayload {
  ts: number;
  eventId: string;
  direction: string;
  personName: string;
  severity: 'low' | 'medium' | 'high';
  zoneName: string;
  zoneId: string;
  siteName: string;
  siteId: string;
}

@Injectable({ providedIn: 'root' })
export class SocketService implements OnDestroy {
  private socket!: Socket;

  connected$  = new BehaviorSubject<boolean>(false);
  occupancy$  = new Subject<LiveOccupancyPayload>();
  alerts$     = new Subject<AlertPayload>();

  constructor() {
    const token = sessionStorage.getItem('token');
    if (!token) return;
    this.socket = io(environment.apiUrl, {
      auth: { token },
      reconnection: true,
    });

    this.socket.on('connect',    () => this.connected$.next(true));
    this.socket.on('disconnect', () => this.connected$.next(false));

    this.socket.on('live_occupancy', (data: LiveOccupancyPayload) => {
      if (data.siteId === sessionStorage.getItem('siteId')) this.occupancy$.next(data);
    });
    this.socket.on('alert', (data: AlertPayload) => {
      if (data.siteId === sessionStorage.getItem('siteId')) this.alerts$.next(data);
    });
  }

  disconnect(): void {
    this.socket?.disconnect();
  }

  ngOnDestroy(): void {
    this.disconnect();
  }
}
