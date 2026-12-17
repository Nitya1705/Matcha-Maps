from datetime import datetime
from typing import Dict, List, Optional

from pydantic import BaseModel, ConfigDict, Field


class CafeResponse(BaseModel):
    id: int
    slug: Optional[str] = None
    name: str
    city: str
    area: Optional[str] = None
    address: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    coords: Optional[List[float]] = None
    categories: List[str] = Field(default_factory=list)
    vibes: List[str] = Field(default_factory=list)
    tag: Optional[str] = None
    description: Optional[str] = None
    image_url: Optional[str] = None
    gallery: List[str] = Field(default_factory=list)
    opening_hours: Optional[str] = None
    price_range: Optional[str] = None
    amenities: Optional[Dict[str, Optional[bool]]] = None
    rating: Optional[float] = None
    is_verified: bool = False
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


class CafeListResponse(BaseModel):
    total: int
    limit: int = 50
    offset: int = 0
    cafes: List[CafeResponse]


class CityListResponse(BaseModel):
    cities: List[str]


class CategoryListResponse(BaseModel):
    categories: List[str]
