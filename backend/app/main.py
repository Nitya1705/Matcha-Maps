import os
from typing import Optional

from fastapi import Depends, FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import String, cast, exists, func, literal_column, or_, select
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Cafe
from app.schemas import (
    CafeListResponse,
    CafeResponse,
    CategoryListResponse,
    CityListResponse,
)

app = FastAPI(
    title="Matcha Maps API",
    description="Discover aesthetic cafes across India.",
    version="1.1.0",
)

_default_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]
_env_origins = os.getenv("ALLOWED_ORIGINS")
allowed_origins = (
    [origin.strip() for origin in _env_origins.split(",") if origin.strip()]
    if _env_origins
    else _default_origins
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def cafe_to_dict(cafe: Cafe) -> dict:
    coords = (
        [cafe.latitude, cafe.longitude]
        if cafe.latitude is not None and cafe.longitude is not None
        else None
    )
    return {
        "id": cafe.id,
        "slug": cafe.slug,
        "name": cafe.name,
        "city": cafe.city,
        "area": cafe.area,
        "address": cafe.address,
        "latitude": cafe.latitude,
        "longitude": cafe.longitude,
        "coords": coords,
        "categories": cafe.categories or [],
        "vibes": cafe.vibes or [],
        "tag": cafe.tag,
        "description": cafe.description or "",
        "image_url": cafe.image_url,
        "gallery": cafe.gallery or [],
        "opening_hours": cafe.opening_hours,
        "price_range": cafe.price_range,
        "amenities": cafe.amenities,
        "rating": cafe.rating,
        "is_verified": bool(cafe.is_verified),
        "created_at": cafe.created_at,
        "updated_at": cafe.updated_at,
    }


def _json_array_contains_ci(column, value: str, dialect_name: str):
    target = value.strip().casefold()
    if dialect_name == "postgresql":
        return exists(
            select(1)
            .select_from(
                func.jsonb_array_elements_text(cast(column, JSONB)).alias("item")
            )
            .where(func.lower(literal_column("item")) == target)
        )
    return exists(
        select(1)
        .select_from(func.json_each(column).alias("item"))
        .where(func.lower(literal_column("item.value")) == target)
    )


@app.get("/")
def home():
    return {
        "message": "Welcome to Matcha Maps API!",
        "status": "running",
        "docs": "/docs",
    }


@app.get("/health")
def health_check():
    return {"status": "healthy"}


@app.get("/api/cafes", response_model=CafeListResponse)
def get_cafes(
    search: Optional[str] = Query(default=None, min_length=1),
    city: Optional[str] = None,
    category: Optional[str] = None,
    vibe: Optional[str] = None,
    verified_only: bool = False,
    sort_by: str = Query(default="name", pattern="^(name|city|id)$"),
    limit: int = Query(default=50, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
):
    bind = db.get_bind()
    dialect_name = bind.dialect.name if bind is not None else "sqlite"

    query = db.query(Cafe)

    if search and search.strip():
        keyword = search.strip().casefold()
        query = query.filter(
            or_(
                func.lower(Cafe.name).contains(keyword, autoescape=True),
                func.lower(Cafe.city).contains(keyword, autoescape=True),
                func.lower(func.coalesce(Cafe.area, "")).contains(
                    keyword, autoescape=True
                ),
                func.lower(func.coalesce(Cafe.address, "")).contains(
                    keyword, autoescape=True
                ),
                func.lower(func.coalesce(Cafe.description, "")).contains(
                    keyword, autoescape=True
                ),
                func.lower(func.coalesce(Cafe.tag, "")).contains(
                    keyword, autoescape=True
                ),
                func.lower(cast(Cafe.categories, String)).contains(
                    keyword, autoescape=True
                ),
                func.lower(cast(Cafe.vibes, String)).contains(
                    keyword, autoescape=True
                ),
            )
        )

    if city and city.strip():
        query = query.filter(func.lower(Cafe.city) == city.strip().casefold())

    if category and category.strip():
        query = query.filter(
            _json_array_contains_ci(Cafe.categories, category, dialect_name)
        )

    if vibe and vibe.strip():
        query = query.filter(_json_array_contains_ci(Cafe.vibes, vibe, dialect_name))

    if verified_only:
        query = query.filter(Cafe.is_verified.is_(True))

    total = query.count()

    if sort_by == "city":
        order_clauses = (
            func.lower(Cafe.city).asc(),
            func.lower(Cafe.name).asc(),
            Cafe.id.asc(),
        )
    elif sort_by == "id":
        order_clauses = (Cafe.id.asc(),)
    else:
        order_clauses = (func.lower(Cafe.name).asc(), Cafe.id.asc())

    results = query.order_by(*order_clauses).offset(offset).limit(limit).all()

    return {
        "total": total,
        "limit": limit,
        "offset": offset,
        "cafes": [cafe_to_dict(cafe) for cafe in results],
    }


@app.get("/api/cafes/{cafe_id}", response_model=CafeResponse)
def get_cafe(
    cafe_id: int,
    db: Session = Depends(get_db),
):
    cafe = db.query(Cafe).filter(Cafe.id == cafe_id).first()

    if cafe is None:
        raise HTTPException(
            status_code=404,
            detail="Cafe not found",
        )

    return cafe_to_dict(cafe)


@app.get("/api/cities", response_model=CityListResponse)
def get_cities(db: Session = Depends(get_db)):
    cities = {
        city
        for (city,) in db.query(Cafe.city).distinct().all()
        if city
    }

    return {"cities": sorted(cities)}


@app.get("/api/categories", response_model=CategoryListResponse)
def get_categories(db: Session = Depends(get_db)):
    categories = {
        category
        for (category_list,) in db.query(Cafe.categories).all()
        for category in (category_list or [])
    }

    return {"categories": sorted(categories)}
