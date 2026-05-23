Feature: Fetch currency rates
  Scenario: Fetch rates for a date
    Given database is empty
    When I fetch rates for "2024-01-02"
    Then the response status is 200
    And currencies are available for "2024-01-02"
