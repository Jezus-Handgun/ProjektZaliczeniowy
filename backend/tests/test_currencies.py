from decimal import Decimal

from app import nbp_client


def test_fetch_and_get_currencies(client, monkeypatch):
    def fake_fetch_rates_for_date(_target_date):
        return [
            {"code": "USD", "name": "US Dollar", "rate": Decimal("4.00")},
            {"code": "EUR", "name": "Euro", "rate": Decimal("4.30")},
        ]

    monkeypatch.setattr(
        nbp_client, "fetch_rates_for_date", fake_fetch_rates_for_date
    )

    response = client.post("/currencies/fetch",
                           json={"start_date": "2024-01-02"})
    assert response.status_code == 200

    response = client.get("/currencies")
    assert response.status_code == 200
    assert response.json() == ["EUR", "USD"]

    response = client.get("/currencies/2024-01-02")
    assert response.status_code == 200
    assert len(response.json()) == 2

    response = client.get(
        "/rates", params={"start_date": "2024-01-02", "end_date": "2024-01-02"}
    )
    assert response.status_code == 200
    assert len(response.json()) == 2
