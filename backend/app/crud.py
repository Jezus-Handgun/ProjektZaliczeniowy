from datetime import date

from sqlalchemy import select
from sqlalchemy.orm import Session

from .models import CurrencyRate


def list_currency_codes(db: Session) -> list[str]:
    rows = db.execute(
        select(CurrencyRate.code).distinct().order_by(CurrencyRate.code)
    ).all()
    return [row[0] for row in rows]


def get_rates_by_date(db: Session, target_date: date) -> list[CurrencyRate]:
    stmt = (
        select(CurrencyRate)
        .where(CurrencyRate.effective_date == target_date)
        .order_by(CurrencyRate.code)
    )
    return list(db.scalars(stmt))


def get_rates_in_range(
    db: Session, start_date: date, end_date: date
) -> list[CurrencyRate]:
    stmt = (
        select(CurrencyRate)
        .where(CurrencyRate.effective_date.between(start_date, end_date))
        .order_by(CurrencyRate.effective_date, CurrencyRate.code)
    )
    return list(db.scalars(stmt))


def upsert_rates(db: Session, target_date: date, rates: list[dict]) -> tuple[int, int, int]:
    inserted = 0
    updated = 0
    skipped = 0
    for rate in rates:
        existing = db.execute(
            select(CurrencyRate).where(
                CurrencyRate.code == rate["code"],
                CurrencyRate.effective_date == target_date,
            )
        ).scalar_one_or_none()
        if existing:
            if existing.rate != rate["rate"] or existing.name != rate["name"]:
                existing.rate = rate["rate"]
                existing.name = rate["name"]
                updated += 1
            else:
                skipped += 1
        else:
            db.add(
                CurrencyRate(
                    code=rate["code"],
                    name=rate["name"],
                    rate=rate["rate"],
                    effective_date=target_date,
                )
            )
            inserted += 1
    db.commit()
    return inserted, updated, skipped
