import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface OccupancyBucket { utc: number; local: string; avg: number; }
export interface OccupancyResponse  { buckets: OccupancyBucket[]; }
export interface FootfallResponse   { footfall: number; }
export interface AvgDwellResponse   { avgDwellMinutes: number; }
export interface DemographicsBucket { utc: number; local: string; male: number; female: number; }
export interface DemographicsResponse { buckets: DemographicsBucket[]; }
export interface EntryRecord {
  personId:     string;
  personName:   string;
  gender:       'male' | 'female';
  zoneId:       string;
  zoneName:     string;
  severity:     'low' | 'medium' | 'high';
  entryUtc:     number;
  entryLocal:   string;
  exitUtc:      number | null;
  exitLocal:    string | null;
  dwellMinutes: number | null;
}
export interface EntriesResponse {
  records:      EntryRecord[];
  totalRecords: number;
  totalPages:   number;
  pageNumber:   number;
  pageSize:     number;
}

@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  private http   = inject(HttpClient);
  private readonly API = environment.apiUrl;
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
    return this.http.post<EntriesResponse>(
      `${this.API}/api/analytics/entry-exit`,
      { ...this.body(from, to), page, pageSize: 20 },
    );
  }
}
