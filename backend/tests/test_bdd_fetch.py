from decimal import Decimal

from pytest_bdd import given, parsers, scenarios, then, when

from app import nbp_client

scenarios("features/fetch_currencies.feature")


@given("database is empty")
def database_is_empty():
    return None


@when(parsers.parse('I fetch rates for "{target_date}"'), target_fixture="response")
def fetch_rates(client, monkeypatch, target_date):
    def fake_fetch_rates_for_date(_target_date):
        return [{"code": "USD", "name": "US Dollar", "rate": Decimal("4.00")}]

    monkeypatch.setattr(
        nbp_client, "fetch_rates_for_date", fake_fetch_rates_for_date
    )
    return client.post("/currencies/fetch", json={"start_date": target_date})


@then("the response status is 200")
def response_status_is_ok(response):
    assert response.status_code == 200


@then(parsers.parse('currencies are available for "{target_date}"'))
def currencies_available(client, target_date):
    response = client.get(f"/currencies/{target_date}")
    assert response.status_code == 200
    assert len(response.json()) == 1
