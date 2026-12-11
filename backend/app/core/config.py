"""Environment-driven application settings."""

import re
from functools import lru_cache
from typing import Annotated, Literal
from urllib.parse import urlsplit

from pydantic import Field, field_validator, model_validator
from pydantic_settings import BaseSettings, NoDecode, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=("../.env", ".env"), extra="ignore")

    app_env: Literal["development", "production", "test"] = "development"
    database_url: str = "postgresql+psycopg://portfolio:portfolio_dev@localhost:5433/portfolio"
    cors_origins: Annotated[list[str], NoDecode] = Field(
        default_factory=lambda: ["http://localhost:4200"]
    )
    log_level: Literal["DEBUG", "INFO", "WARNING", "ERROR"] = "INFO"
    ai_base_url: str | None = None
    ai_api_key: str | None = None
    ai_chat_model: str | None = None
    ai_embedding_model: str | None = None
    rag_chunk_chars: int = Field(default=700, ge=200, le=1600)
    rag_chunk_overlap: int = Field(default=100, ge=0, le=300)
    contact_smtp_host: str | None = None
    contact_smtp_port: Literal[465, 587] = 465
    contact_smtp_user: str | None = None
    contact_smtp_password: str | None = None
    contact_from_email: str | None = None
    contact_to_email: str | None = None

    @field_validator("cors_origins", mode="before")
    @classmethod
    def parse_origins(cls, value: object) -> object:
        if isinstance(value, str):
            return [item.strip() for item in value.split(",") if item.strip()]
        return value

    @model_validator(mode="after")
    def validate_security(self) -> "Settings":
        if self.rag_chunk_overlap >= self.rag_chunk_chars:
            raise ValueError("RAG_CHUNK_OVERLAP must be smaller than RAG_CHUNK_CHARS")
        if self.ai_base_url:
            endpoint = urlsplit(self.ai_base_url)
            if (
                endpoint.scheme != "https"
                or not endpoint.hostname
                or endpoint.username
                or endpoint.password
                or endpoint.query
                or endpoint.fragment
            ):
                raise ValueError(
                    "AI_BASE_URL must be an HTTPS origin or base path without credentials"
                )
        if any(
            (self.ai_base_url, self.ai_api_key, self.ai_chat_model, self.ai_embedding_model)
        ) and not all(
            (self.ai_base_url, self.ai_api_key, self.ai_chat_model, self.ai_embedding_model)
        ):
            raise ValueError(
                "AI provider configuration requires base URL, key, chat and embedding models"
            )
        mail_fields = (
            self.contact_smtp_host,
            self.contact_smtp_user,
            self.contact_smtp_password,
            self.contact_from_email,
            self.contact_to_email,
        )
        if any(mail_fields) and not all(mail_fields):
            raise ValueError("Contact delivery requires SMTP host, user, password, from and to")
        if self.contact_smtp_host and not re.fullmatch(
            r"[A-Za-z0-9](?:[A-Za-z0-9.-]{0,251}[A-Za-z0-9])?", self.contact_smtp_host
        ):
            raise ValueError("Contact SMTP host must be a hostname")
        for address in (self.contact_from_email, self.contact_to_email):
            if address and ("@" not in address or "\n" in address or "\r" in address):
                raise ValueError("Contact sender and recipient must be email addresses")
        if not self.database_url.startswith("postgresql+psycopg://"):
            raise ValueError("DATABASE_URL must use the PostgreSQL psycopg driver")
        if not self.cors_origins or any("*" in origin for origin in self.cors_origins):
            raise ValueError("CORS_ORIGINS must contain explicit origins")
        for origin in self.cors_origins:
            parsed = urlsplit(origin)
            if (
                parsed.scheme not in {"http", "https"}
                or not parsed.hostname
                or parsed.username
                or parsed.password
                or parsed.path
                or parsed.query
                or parsed.fragment
            ):
                raise ValueError("CORS_ORIGINS must contain valid scheme-and-host origins")
        if self.app_env == "production":
            if "portfolio_dev" in self.database_url:
                raise ValueError("Production requires a non-development database password")
            if any(urlsplit(origin).scheme != "https" for origin in self.cors_origins):
                raise ValueError("Production CORS origins must use HTTPS")
            if any(
                urlsplit(origin).hostname in {"localhost", "127.0.0.1", "::1"}
                for origin in self.cors_origins
            ):
                raise ValueError("Production CORS origins must not use localhost")
        return self


@lru_cache
def get_settings() -> Settings:
    return Settings()
