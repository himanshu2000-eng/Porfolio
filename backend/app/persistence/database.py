"""Database connectivity and readiness probing."""

from sqlalchemy import Engine, text
from sqlalchemy import create_engine as sqlalchemy_create_engine

from app.core.config import Settings, get_settings


def create_engine(settings: Settings) -> Engine:
    return sqlalchemy_create_engine(settings.database_url, pool_pre_ping=True)


def get_engine() -> Engine:
    return _engine


def check_database(engine: Engine) -> None:
    with engine.connect() as connection:
        connection.execute(text("SELECT 1"))


_engine = create_engine(get_settings())
