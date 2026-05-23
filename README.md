# ProjektZaliczeniowy

Backend (FastAPI + PostgreSQL) jest gotowy do uruchomienia lokalnie lub w Dockerze.

## Backend

### Uruchomienie lokalne

1. Wejdz do folderu backend.
2. Zainstaluj zaleznosci: `pip install -r requirements.txt`
3. Uruchom API: `uvicorn app.main:app --reload`

### Testy

Uruchom testy: `pytest`

### Endpointy

- `GET /health`
- `GET /currencies`
- `GET /currencies/{date}` (format: YYYY-MM-DD)
- `GET /rates?start_date=YYYY-MM-DD&end_date=YYYY-MM-DD`
- `POST /currencies/fetch` (body: `{ "start_date": "YYYY-MM-DD", "end_date": "YYYY-MM-DD" }`)

## Frontend (Angular)

### Uruchomienie lokalne

1. Wejdz do folderu frontend.
2. Zainstaluj zaleznosci: `npm install`
3. Uruchom aplikacje: `npm start`

### Testy

Uruchom testy: `npm test`

## Docker

Uruchom uslugi: `docker compose up --build`

Frontend bedzie dostepny na porcie 4200, a backend na porcie 8000.

Frontend (Angular) dodamy jako osobny modul w kolejnym kroku.
