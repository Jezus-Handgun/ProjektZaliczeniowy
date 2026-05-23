from datetime import date, timedelta

from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from . import crud, models, nbp_client, schemas
from .db import engine, get_db

app = FastAPI(title="Currency Rates API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup() -> None:
    models.Base.metadata.create_all(bind=engine)


@app.get("/health")
def health() -> dict:
    return {"status": "ok"}


@app.get("/currencies", response_model=list[str])
def list_currencies(db: Session = Depends(get_db)) -> list[str]:
    return crud.list_currency_codes(db)


@app.get("/currencies/{target_date}", response_model=list[schemas.CurrencyRateOut])
def get_currencies_by_date(
    target_date: date, db: Session = Depends(get_db)
) -> list[schemas.CurrencyRateOut]:
    rates = crud.get_rates_by_date(db, target_date)
    if not rates:
        raise HTTPException(status_code=404, detail="No rates for given date")
    return rates


@app.get("/rates", response_model=list[schemas.CurrencyRateOut])
def get_rates_range(
    start_date: date, end_date: date, db: Session = Depends(get_db)
) -> list[schemas.CurrencyRateOut]:
    if end_date < start_date:
        raise HTTPException(
            status_code=400, detail="end_date must be >= start_date")

    rates = crud.get_rates_in_range(db, start_date, end_date)
    if not rates:
        raise HTTPException(status_code=404, detail="No rates for given range")
    return rates


@app.post("/currencies/fetch", response_model=schemas.FetchResponse)
def fetch_currencies(
    request: schemas.FetchRequest, db: Session = Depends(get_db)
) -> schemas.FetchResponse:
    start = request.start_date
    end = request.end_date or request.start_date
    if end < start:
        raise HTTPException(
            status_code=400, detail="end_date must be >= start_date")

    requested_dates = (end - start).days + 1
    inserted = 0
    updated = 0
    skipped = 0

    current = start
    for _ in range(requested_dates):
        rates = nbp_client.fetch_rates_for_date(current)
        if rates:
            day_inserted, day_updated, day_skipped = crud.upsert_rates(
                db, current, rates
            )
            inserted += day_inserted
            updated += day_updated
            skipped += day_skipped
        current += timedelta(days=1)

    return schemas.FetchResponse(
        start_date=start,
        end_date=end,
        requested_dates=requested_dates,
        inserted=inserted,
        updated=updated,
        skipped=skipped,
    )
