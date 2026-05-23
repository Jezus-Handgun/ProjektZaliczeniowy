from dataclasses import dataclass
import os


@dataclass(frozen=True)
class Settings:
    database_url: str = os.getenv(
        "DATABASE_URL", "sqlite+pysqlite:///./app.db")
    nbp_base_url: str = os.getenv("NBP_BASE_URL", "https://api.nbp.pl/api")


settings = Settings()
