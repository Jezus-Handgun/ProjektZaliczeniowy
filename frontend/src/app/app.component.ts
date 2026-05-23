import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs/operators';

import { CurrencyRate, FetchResponse } from './models/currency.model';
import { CurrencyService } from './services/currency.service';

type DayGroup = {
  date: string;
  rates: CurrencyRate[];
  count: number;
};

type MonthGroup = {
  month: number;
  days: DayGroup[];
  count: number;
};

type QuarterGroup = {
  quarter: number;
  months: MonthGroup[];
  count: number;
};

type YearGroup = {
  year: number;
  quarters: QuarterGroup[];
  count: number;
};

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  startDate = this.formatDate(this.addDays(new Date(), -7));
  endDate = this.formatDate(new Date());
  codeFilter = '';

  isFetching = false;
  isLoading = false;
  errorMessage = '';

  lastFetchSummary: FetchResponse | null = null;

  groupedYears: YearGroup[] = [];
  filteredRates: CurrencyRate[] = [];

  private allRates: CurrencyRate[] = [];

  constructor(private currencyService: CurrencyService) {}

  fetchFromNbp(): void {
    if (!this.startDate) {
      this.errorMessage = 'Start date is required.';
      return;
    }

    if (this.endDate && this.endDate < this.startDate) {
      this.errorMessage = 'End date must be after start date.';
      return;
    }

    this.errorMessage = '';
    this.isFetching = true;

    this.currencyService
      .fetchRates(this.startDate, this.endDate || undefined)
      .pipe(finalize(() => (this.isFetching = false)))
      .subscribe({
        next: (summary) => {
          this.lastFetchSummary = summary;
          this.loadRates();
        },
        error: (error) => {
          this.errorMessage = this.formatError(
            error,
            'Fetch failed. Please try again.',
          );
        },
      });
  }

  loadRates(): void {
    if (!this.startDate) {
      this.errorMessage = 'Start date is required.';
      return;
    }

    if (this.endDate && this.endDate < this.startDate) {
      this.errorMessage = 'End date must be after start date.';
      return;
    }

    const endDate = this.endDate || this.startDate;
    this.errorMessage = '';
    this.isLoading = true;

    this.currencyService
      .getRatesRange(this.startDate, endDate)
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: (rates) => {
          this.allRates = rates;
          this.applyFilterAndGroup();
        },
        error: (error) => {
          this.allRates = [];
          this.filteredRates = [];
          this.groupedYears = [];
          this.errorMessage = this.formatError(
            error,
            'No data available for the selected range.',
          );
        },
      });
  }

  onFilterChange(): void {
    this.applyFilterAndGroup();
  }

  monthLabel(month: number): string {
    const names = [
      'January',
      'February',
      'March',
      'April',
      'May',
      'June',
      'July',
      'August',
      'September',
      'October',
      'November',
      'December',
    ];
    return names[month - 1] || `Month ${month}`;
  }

  quarterLabel(quarter: number): string {
    return `Q${quarter}`;
  }

  trackYear(_index: number, item: YearGroup): number {
    return item.year;
  }

  trackQuarter(_index: number, item: QuarterGroup): number {
    return item.quarter;
  }

  trackMonth(_index: number, item: MonthGroup): number {
    return item.month;
  }

  trackDay(_index: number, item: DayGroup): string {
    return item.date;
  }

  trackRate(_index: number, item: CurrencyRate): string {
    return item.code;
  }

  private applyFilterAndGroup(): void {
    const filter = this.codeFilter.trim().toUpperCase();
    const filtered = filter
      ? this.allRates.filter((rate) => rate.code.toUpperCase().includes(filter))
      : [...this.allRates];

    this.filteredRates = filtered;
    this.groupedYears = this.buildGroups(filtered);
  }

  private buildGroups(rates: CurrencyRate[]): YearGroup[] {
    const yearMap = new Map<
      number,
      Map<number, Map<number, Map<string, CurrencyRate[]>>>
    >();

    const sortedRates = [...rates].sort((a, b) => {
      if (a.effective_date === b.effective_date) {
        return a.code.localeCompare(b.code);
      }
      return a.effective_date.localeCompare(b.effective_date);
    });

    for (const rate of sortedRates) {
      const { year, month } = this.parseDate(rate.effective_date);
      const quarter = Math.floor((month - 1) / 3) + 1;

      if (!yearMap.has(year)) {
        yearMap.set(year, new Map());
      }
      const quarterMap = yearMap.get(year) as Map<
        number,
        Map<number, Map<string, CurrencyRate[]>>
      >;
      if (!quarterMap.has(quarter)) {
        quarterMap.set(quarter, new Map());
      }
      const monthMap = quarterMap.get(quarter) as Map<
        number,
        Map<string, CurrencyRate[]>
      >;
      if (!monthMap.has(month)) {
        monthMap.set(month, new Map());
      }
      const dayMap = monthMap.get(month) as Map<string, CurrencyRate[]>;
      if (!dayMap.has(rate.effective_date)) {
        dayMap.set(rate.effective_date, []);
      }
      dayMap.get(rate.effective_date)?.push(rate);
    }

    return [...yearMap.entries()]
      .sort((a, b) => a[0] - b[0])
      .map(([year, quarterMap]) => {
        const quarters = [...quarterMap.entries()]
          .sort((a, b) => a[0] - b[0])
          .map(([quarter, monthMap]) => {
            const months = [...monthMap.entries()]
              .sort((a, b) => a[0] - b[0])
              .map(([month, dayMap]) => {
                const days = [...dayMap.entries()]
                  .sort((a, b) => a[0].localeCompare(b[0]))
                  .map(([dateKey, dayRates]) => ({
                    date: dateKey,
                    rates: dayRates,
                    count: dayRates.length,
                  }));

                const monthCount = days.reduce(
                  (total, day) => total + day.count,
                  0,
                );

                return {
                  month,
                  days,
                  count: monthCount,
                };
              });

            const quarterCount = months.reduce(
              (total, monthGroup) => total + monthGroup.count,
              0,
            );

            return {
              quarter,
              months,
              count: quarterCount,
            };
          });

        const yearCount = quarters.reduce(
          (total, quarterGroup) => total + quarterGroup.count,
          0,
        );

        return {
          year,
          quarters,
          count: yearCount,
        };
      });
  }

  private parseDate(dateValue: string): {
    year: number;
    month: number;
    day: number;
  } {
    const [year, month, day] = dateValue
      .split('-')
      .map((value) => Number(value));
    return { year, month, day };
  }

  private addDays(date: Date, days: number): Date {
    const copy = new Date(date.getTime());
    copy.setDate(copy.getDate() + days);
    return copy;
  }

  private formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  private formatError(error: unknown, fallback: string): string {
    const detail = (error as { error?: { detail?: string } })?.error?.detail;
    if (typeof detail === 'string' && detail.trim().length > 0) {
      return detail;
    }
    return fallback;
  }
}
