from datetime import date
from decimal import Decimal

from pydantic import BaseModel, Field


class CurrencyRateBase(BaseModel):
    code: str = Field(min_length=3, max_length=3)
    name: str
    rate: Decimal
    effective_date: date


class CurrencyRateOut(CurrencyRateBase):
    id: int

    class Config:
        from_attributes = True


class FetchRequest(BaseModel):
    start_date: date
    end_date: date | None = None


class FetchResponse(BaseModel):
    start_date: date
    end_date: date
    requested_dates: int
    inserted: int
    updated: int
    skipped: int
