export interface CurrencyRate {
  id: number;
  code: string;
  name: string;
  rate: number | string;
  effective_date: string;
}

export interface FetchResponse {
  start_date: string;
  end_date: string;
  requested_dates: number;
  inserted: number;
  updated: number;
  skipped: number;
}
