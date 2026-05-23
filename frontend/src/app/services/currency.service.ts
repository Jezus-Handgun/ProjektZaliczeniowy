import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { CurrencyRate, FetchResponse } from '../models/currency.model';

declare global {
  interface Window {
    __API_BASE_URL__?: string;
  }
}

@Injectable({ providedIn: 'root' })
export class CurrencyService {
  private readonly baseUrl =
    typeof window !== 'undefined' && window.__API_BASE_URL__
      ? window.__API_BASE_URL__
      : 'http://localhost:8000';

  constructor(private http: HttpClient) {}

  fetchRates(startDate: string, endDate?: string): Observable<FetchResponse> {
    const payload: { start_date: string; end_date?: string } = {
      start_date: startDate,
    };
    if (endDate) {
      payload.end_date = endDate;
    }
    return this.http.post<FetchResponse>(
      `${this.baseUrl}/currencies/fetch`,
      payload,
    );
  }

  getRatesRange(
    startDate: string,
    endDate: string,
  ): Observable<CurrencyRate[]> {
    const params = new HttpParams()
      .set('start_date', startDate)
      .set('end_date', endDate);
    return this.http.get<CurrencyRate[]>(`${this.baseUrl}/rates`, { params });
  }
}
