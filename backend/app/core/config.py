from functools import lru_cache

from pydantic import model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "Service Booking"
    environment: str = "development"
    secret_key: str = "development-only-change-this-secret-key"
    access_token_expire_minutes: int = 60
    database_url: str = "sqlite:///./service_booking.db"
    cors_origins: str = "http://localhost:5173"
    admin_email: str | None = None
    admin_password: str | None = None

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    @model_validator(mode="after")
    def production_requires_a_private_secret(self) -> "Settings":
        if self.environment.lower() == "production" and (
            self.secret_key == "development-only-change-this-secret-key" or len(self.secret_key) < 32
        ):
            raise ValueError("Set a unique SECRET_KEY of at least 32 characters in production.")
        return self

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
