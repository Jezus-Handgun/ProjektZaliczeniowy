from datetime import date
from decimal import Decimal

import httpx

from .settings import settings


def fetch_rates_for_date(target_date: date) -> list[dict]:
    url = (
        f"{settings.nbp_base_url}/exchangerates/tables/A/"
        f"{target_date.isoformat()}/?format=json"
    )
    response = httpx.get(url, timeout=10.0)
    if response.status_code == 404:
        return []
    response.raise_for_status()

    payload = response.json()
    rates = payload[0].get("rates", [])
    return [
        {
            "code": rate["code"],
            "name": rate["currency"],
            "rate": Decimal(str(rate["mid"])),
        }
        for rate in rates
    ]
