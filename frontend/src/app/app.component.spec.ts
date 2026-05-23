import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { of } from 'rxjs';

import { AppComponent } from './app.component';
import { CurrencyService } from './services/currency.service';

describe('AppComponent', () => {
  let currencyServiceSpy: jasmine.SpyObj<CurrencyService>;

  beforeEach(async () => {
    currencyServiceSpy = jasmine.createSpyObj('CurrencyService', [
      'fetchRates',
      'getRatesRange',
    ]);
    currencyServiceSpy.fetchRates.and.returnValue(
      of({
        start_date: '2024-01-01',
        end_date: '2024-01-01',
        requested_dates: 1,
        inserted: 1,
        updated: 0,
        skipped: 0,
      }),
    );
    currencyServiceSpy.getRatesRange.and.returnValue(of([]));

    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [{ provide: CurrencyService, useValue: currencyServiceSpy }],
    }).compileComponents();
  });

  it('creates the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('calls fetchRates when clicking fetch button', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();

    const button = fixture.debugElement.query(
      By.css('[data-testid="fetch-button"]'),
    );
    button.nativeElement.click();

    expect(currencyServiceSpy.fetchRates).toHaveBeenCalled();
  });

  it('calls getRatesRange when clicking load button', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();

    const button = fixture.debugElement.query(
      By.css('[data-testid="load-button"]'),
    );
    button.nativeElement.click();

    expect(currencyServiceSpy.getRatesRange).toHaveBeenCalled();
  });
});
