import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface OccupancyBucket { utc: number; local: string; avg: number; }
export interface OccupancyResponse  { buckets: OccupancyBucket[]; }
export interface FootfallResponse   { footfall: number; }
export interface AvgDwellResponse   { avgDwellMinutes: number; }
export interface DemographicsBucket { utc: number; local: string; male: number; female: number; }
export interface DemographicsResponse { buckets: DemographicsBucket[]; }
export interface EntryRecord {
  name: string;
  gender: 'male' | 'female';
  entryTime: number;
  exitTime:  number;
  dwellMinutes: number;
}
export interface EntriesResponse    { data: EntryRecord[]; total: number; }

@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  private http   = inject(HttpClient);
  private readonly API = 'https://hiring-dev.internal.kloudspot.com';
  private get siteId() { return sessionStorage.getItem('siteId') ?? ''; }

  private body(fromUtc: number, toUtc: number) {
    return { siteId: this.siteId, fromUtc, toUtc };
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
      .set('fromUtc',  from)
      .set('toUtc',    to)
      .set('pageSize', 20)
      .set('page',     page);
    return this.http.get<EntriesResponse>(`${this.API}/api/entry-exit`, { params });
  }
}
