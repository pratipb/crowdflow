import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface OccupancyResponse  { count: number; timeseries?: { time: number; count: number }[]; }
export interface FootfallResponse   { total: number; delta?: number; }
export interface AvgDwellResponse   { avgDwellMinutes: number; delta?: number; }
export interface DemographicsHour   { hour: number; male: number; female: number; }
export interface DemographicsResponse { hourly: DemographicsHour[]; }
export interface EntryRecord {
  name: string;
  gender: 'male' | 'female';
  entryTime: number;   // epoch ms
  exitTime:  number;   // epoch ms
  dwellMinutes: number; // TODO: confirm field name from API
}
export interface EntriesResponse    { data: EntryRecord[]; total: number; }

@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  private http   = inject(HttpClient);
  private readonly API = 'https://hiring-dev.internal.kloudspot.com';
  private get siteId() { return sessionStorage.getItem('siteId') ?? ''; }

  private body(from: number, to: number) {
    return { siteId: this.siteId, from, to };
  }

  getLiveOccupancy(from: number, to: number): Observable<OccupancyResponse> {
    return this.http.post<OccupancyResponse>(`${this.API}/api/analytics/occupancy`, this.body(from, to));
  }

  getFootfall(from: number, to: number): Observable<FootfallResponse> {
    return this.http.post<FootfallResponse>(`${this.API}/api/analytics/footfall`, this.body(from, to));
  }

  getAvgDwell(from: number, to: number): Observable<AvgDwellResponse> {
    return this.http.post<AvgDwellResponse>(`${this.API}/api/analytics/dwell`, this.body(from, to));
  }

  getDemographics(from: number, to: number): Observable<DemographicsResponse> {
    return this.http.post<DemographicsResponse>(`${this.API}/api/analytics/demographics`, this.body(from, to));
  }

  getEntries(from: number, to: number, page = 1): Observable<EntriesResponse> {
    const params = new HttpParams()
      .set('siteId',   this.siteId)
      .set('from',     from)
      .set('to',       to)
      .set('pageSize', 20)
      .set('page',     page);
    return this.http.get<EntriesResponse>(`${this.API}/api/entry-exit`, { params });
  }
}
