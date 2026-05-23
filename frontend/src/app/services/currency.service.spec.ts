import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';

import { CurrencyService } from './currency.service';

describe('CurrencyService', () => {
  let service: CurrencyService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        CurrencyService,
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });

    service = TestBed.inject(CurrencyService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('requests rates range from the API', () => {
    service.getRatesRange('2024-01-01', '2024-01-02').subscribe((rates) => {
      expect(rates.length).toBe(0);
    });

    const req = httpMock.expectOne((request) => request.url.endsWith('/rates'));
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('start_date')).toBe('2024-01-01');
    expect(req.request.params.get('end_date')).toBe('2024-01-02');

    req.flush([]);
  });

  it('posts a fetch request to the API', () => {
    service.fetchRates('2024-01-05', '2024-01-06').subscribe((response) => {
      expect(response.inserted).toBe(1);
    });

    const req = httpMock.expectOne((request) =>
      request.url.endsWith('/currencies/fetch'),
    );
    expect(req.request.method).toBe('POST');
    expect(req.request.body.start_date).toBe('2024-01-05');
    expect(req.request.body.end_date).toBe('2024-01-06');

    req.flush({
      start_date: '2024-01-05',
      end_date: '2024-01-06',
      requested_dates: 2,
      inserted: 1,
      updated: 0,
      skipped: 0,
    });
  });
});
