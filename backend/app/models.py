from datetime import datetime, timezone

from sqlalchemy import Boolean, Column, DateTime, Float, Integer, JSON, String, func

from app.database import Base


def _utc_now():
    return datetime.now(timezone.utc)


class Cafe(Base):
    __tablename__ = "cafes"

    id = Column(Integer, primary_key=True, index=True)
    slug = Column(String(180), nullable=True, unique=True, index=True)
    name = Column(String(150), nullable=False)
    city = Column(String(100), nullable=False, index=True)
    area = Column(String(200), nullable=True)
    address = Column(String(300), nullable=True)
    latitude = Column(Float, nullable=True, index=True)
    longitude = Column(Float, nullable=True, index=True)
    categories = Column(JSON, nullable=False, default=list)
    vibes = Column(JSON, nullable=False, default=list)
    tag = Column(String(120), nullable=True)
    description = Column(String(500), nullable=True)
    image_url = Column(String(500), nullable=True)
    gallery = Column(JSON, nullable=False, default=list)
    opening_hours = Column(String(250), nullable=True)
    price_range = Column(String(20), nullable=True)
    amenities = Column(JSON, nullable=True)
    rating = Column(Float, nullable=True)
    is_verified = Column(Boolean, nullable=False, default=False)
    created_at = Column(
        DateTime(timezone=True),
        nullable=False,
        default=_utc_now,
        server_default=func.now(),
    )
    updated_at = Column(
        DateTime(timezone=True),
        nullable=False,
        default=_utc_now,
        onupdate=_utc_now,
        server_default=func.now(),
    )
