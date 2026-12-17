import os
from pathlib import Path

from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

ENV_PATH = Path(__file__).resolve().parent.parent / ".env"
load_dotenv(dotenv_path=ENV_PATH)

DATABASE_URL = os.getenv("DATABASE_URL")


def require_database_url() -> str:
    url = os.getenv("DATABASE_URL") or DATABASE_URL
    if not url:
        raise RuntimeError(
            "DATABASE_URL is missing. Check your backend/.env file."
        )
    return url


def _build_engine_and_session(url: str):
    connect_args = {"check_same_thread": False} if url.startswith("sqlite") else {}
    eng = create_engine(
        url,
        pool_pre_ping=True,
        connect_args=connect_args,
    )
    session_factory = sessionmaker(
        autocommit=False,
        autoflush=False,
        bind=eng,
    )
    return eng, session_factory


engine, SessionLocal = (
    _build_engine_and_session(DATABASE_URL) if DATABASE_URL else (None, None)
)

Base = declarative_base()


def get_session_local():
    if SessionLocal is not None:
        return SessionLocal
    url = require_database_url()
    _, session_factory = _build_engine_and_session(url)
    return session_factory


def get_db():
    session_factory = get_session_local()
    db = session_factory()
    try:
        yield db
    finally:
        db.close()
