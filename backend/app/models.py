from sqlalchemy import Column, Date, Integer, Numeric, String, UniqueConstraint

from .db import Base


class CurrencyRate(Base):
    __tablename__ = "currency_rates"

    id = Column(Integer, primary_key=True, index=True)
    code = Column(String(3), index=True, nullable=False)
    name = Column(String(128), nullable=False)
    rate = Column(Numeric(12, 6), nullable=False)
    effective_date = Column(Date, index=True, nullable=False)

    __table_args__ = (
        UniqueConstraint("code", "effective_date", name="uq_currency_date"),
    )
