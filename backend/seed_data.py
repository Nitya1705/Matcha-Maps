from typing import Optional

from sqlalchemy import text
from sqlalchemy.orm import Session

from app.database import get_session_local
from app.models import Cafe


# Verified Kanpur spots mirrored from src/data/places.js.
# Unavailable fields (opening_hours, price_range, amenities, gallery) remain None / [].
verified_kanpur_places = [
    {
        "id": 1,
        "slug": "the-hazelnut-factory",
        "name": "The Hazelnut Factory",
        "city": "Kanpur",
        "area": "Civil Lines, Kanpur",
        "address": "Civil Lines, Kanpur",
        "latitude": 26.47834990085343,
        "longitude": 80.34786768895468,
        "categories": ["Cafe"],
        "vibes": ["Solo date", "Coffee dates", "Weekend outings"],
        "tag": "THE MATCHA GIRL",
        "description": "Matcha, slow mornings and main-character energy.",
        "image_url": "https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&w=800&q=85",
        "gallery": [],
        "opening_hours": None,
        "price_range": None,
        "amenities": None,
        "rating": None,
        "is_verified": True,
    },
    {
        "id": 2,
        "slug": "the-reading-room",
        "name": "The Reading Room",
        "city": "Kanpur",
        "area": "Govind Nagar, Kanpur",
        "address": "Govind Nagar, Kanpur",
        "latitude": 26.483,
        "longitude": 80.33,
        "categories": ["Study"],
        "vibes": ["Study sessions", "Solo date"],
        "tag": "LOCK IN, BABE",
        "description": "For locked-in study dates and romanticising your routine.",
        "image_url": "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=800&q=85",
        "gallery": [],
        "opening_hours": None,
        "price_range": None,
        "amenities": None,
        "rating": 4.7,
        "is_verified": True,
    },
    {
        "id": 3,
        "slug": "little-fern-cafe",
        "name": "Little Fern Café",
        "city": "Kanpur",
        "area": "Green Park, Kanpur",
        "address": "Green Park, Kanpur",
        "latitude": 26.465,
        "longitude": 80.34,
        "categories": ["Nature"],
        "vibes": ["Green escapes", "Weekend outings", "Solo date"],
        "tag": "TOUCH GRASS",
        "description": "A little green escape when the city gets too loud.",
        "image_url": "https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?auto=format&fit=crop&w=800&q=85",
        "gallery": [],
        "opening_hours": None,
        "price_range": None,
        "amenities": None,
        "rating": 4.9,
        "is_verified": True,
    },
    {
        "id": 4,
        "slug": "sunday-crumbs",
        "name": "Sunday Crumbs",
        "city": "Kanpur",
        "area": "Mall Road, Kanpur",
        "address": "Mall Road, Kanpur",
        "latitude": 26.48,
        "longitude": 80.36,
        "categories": ["Cafe"],
        "vibes": ["Coffee dates", "Weekend outings", "Solo date"],
        "tag": "A LITTLE TREAT",
        "description": "Pastries, pretty plates and absolutely no rush.",
        "image_url": "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=85",
        "gallery": [],
        "opening_hours": None,
        "price_range": None,
        "amenities": None,
        "rating": 4.6,
        "is_verified": True,
    },
    {
        "id": 5,
        "slug": "canvas-and-coffee",
        "name": "Canvas & Coffee",
        "city": "Kanpur",
        "area": "Swaroop Nagar, Kanpur",
        "address": "Swaroop Nagar, Kanpur",
        "latitude": 26.47,
        "longitude": 80.32,
        "categories": ["Study"],
        "vibes": ["Study sessions", "Coffee dates", "Solo date"],
        "tag": "CREATIVE ENERGY",
        "description": "Bring your journal, your laptop and your big ideas.",
        "image_url": "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=800&q=85",
        "gallery": [],
        "opening_hours": None,
        "price_range": None,
        "amenities": None,
        "rating": 4.8,
        "is_verified": True,
    },
    {
        "id": 6,
        "slug": "botanica-garden-bistro",
        "name": "Botanica Garden Bistro",
        "city": "Kanpur",
        "area": "Tilak Nagar, Kanpur",
        "address": "Tilak Nagar, Kanpur",
        "latitude": 26.46,
        "longitude": 80.335,
        "categories": ["Nature"],
        "vibes": ["Green escapes", "Weekend outings"],
        "tag": "SOFT LIFE",
        "description": "Leafy corners and a little break from everything.",
        "image_url": "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=85",
        "gallery": [],
        "opening_hours": None,
        "price_range": None,
        "amenities": None,
        "rating": 4.9,
        "is_verified": True,
    },
    {
        "id": 7,
        "slug": "aviary",
        "name": "Aviary",
        "city": "Kanpur",
        "area": "Kanpur",
        "address": "Kanpur",
        "latitude": 26.464390800524253,
        "longitude": 80.30362822710067,
        "categories": ["Cafe"],
        "vibes": ["Coffee dates", "Weekend outings"],
        "tag": "COFFEE & CATCH-UPS",
        "description": "Your next pretty little coffee date.",
        "image_url": "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=800&q=85",
        "gallery": [],
        "opening_hours": None,
        "price_range": None,
        "amenities": None,
        "rating": None,
        "is_verified": True,
    },
    {
        "id": 8,
        "slug": "seezen",
        "name": "Seezen",
        "city": "Kanpur",
        "area": "Civil Lines, Kanpur",
        "address": "Civil Lines, Kanpur",
        "latitude": 26.485534530819166,
        "longitude": 80.33988843593976,
        "categories": ["Cafe"],
        "vibes": ["Coffee dates", "Solo date", "Weekend outings"],
        "tag": "SLOW MORNING CLUB",
        "description": "Slow sips, good company, softer mornings.",
        "image_url": "https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=800&q=85",
        "gallery": [],
        "opening_hours": None,
        "price_range": None,
        "amenities": None,
        "rating": None,
        "is_verified": True,
    },
    {
        "id": 9,
        "slug": "sidewalk",
        "name": "Sidewalk",
        "city": "Kanpur",
        "area": "Swaroop Nagar, Kanpur",
        "address": "Swaroop Nagar, Kanpur",
        "latitude": 26.48610584103369,
        "longitude": 80.31813849454213,
        "categories": ["Cafe"],
        "vibes": ["Coffee dates", "Weekend outings"],
        "tag": "MEET ME HERE",
        "description": "A little city stroll deserves a café stop.",
        "image_url": "https://images.unsplash.com/photo-1511988617509-a57c8a288659?auto=format&fit=crop&w=800&q=85",
        "gallery": [],
        "opening_hours": None,
        "price_range": None,
        "amenities": None,
        "rating": None,
        "is_verified": True,
    },
]

# Legacy multi-city sample records preserved without fabricated coordinates.
sample_cafes = [
    {
        "slug": "the-matcha-room-delhi",
        "name": "The Matcha Room",
        "city": "Delhi",
        "area": "Delhi",
        "address": "Demo address, Delhi",
        "latitude": None,
        "longitude": None,
        "categories": ["matcha", "study-friendly"],
        "vibes": ["Study sessions", "Solo date"],
        "tag": None,
        "description": "A calm corner for matcha lovers.",
        "image_url": None,
        "gallery": [],
        "opening_hours": None,
        "price_range": "₹₹",
        "amenities": None,
        "rating": None,
        "is_verified": False,
    },
    {
        "slug": "bloom-cafe-mumbai",
        "name": "Bloom Cafe",
        "city": "Mumbai",
        "area": "Mumbai",
        "address": "Demo address, Mumbai",
        "latitude": None,
        "longitude": None,
        "categories": ["bakery", "date night"],
        "vibes": ["Coffee dates", "Weekend outings"],
        "tag": None,
        "description": "A cozy cafe with pretty desserts.",
        "image_url": None,
        "gallery": [],
        "opening_hours": None,
        "price_range": "₹₹",
        "amenities": None,
        "rating": None,
        "is_verified": False,
    },
    {
        "slug": "little-leaf-coffee-bengaluru",
        "name": "Little Leaf Coffee",
        "city": "Bengaluru",
        "area": "Bengaluru",
        "address": "Demo address, Bengaluru",
        "latitude": None,
        "longitude": None,
        "categories": ["study-friendly", "coffee"],
        "vibes": ["Study sessions", "Coffee dates"],
        "tag": None,
        "description": "A peaceful spot to work and unwind.",
        "image_url": None,
        "gallery": [],
        "opening_hours": None,
        "price_range": "₹",
        "amenities": None,
        "rating": None,
        "is_verified": False,
    },
    {
        "slug": "sakura-matcha-delhi",
        "name": "Sakura Matcha",
        "city": "Delhi",
        "area": "Delhi",
        "address": "Demo address, Delhi",
        "latitude": None,
        "longitude": None,
        "categories": ["matcha", "date night"],
        "vibes": ["Weekend outings"],
        "tag": None,
        "description": "A sample listing for matcha enthusiasts.",
        "image_url": None,
        "gallery": [],
        "opening_hours": None,
        "price_range": "₹₹₹",
        "amenities": None,
        "rating": None,
        "is_verified": False,
    },
]

ALL_SEED_RECORDS = [*verified_kanpur_places, *sample_cafes]


def _sync_postgres_sequence(db: Session) -> None:
    bind = db.get_bind()
    if bind is not None and bind.dialect.name == "postgresql":
        db.execute(
            text(
                "SELECT setval(pg_get_serial_sequence('cafes', 'id'), "
                "COALESCE((SELECT MAX(id) FROM cafes), 1), true)"
            )
        )


def seed_database(session: Optional[Session] = None) -> dict:
    owns_session = session is None
    db = get_session_local()() if owns_session else session

    inserted = 0
    updated = 0
    skipped = 0

    try:
        existing_rows = db.query(Cafe).all()
        by_slug = {row.slug: row for row in existing_rows if row.slug}
        by_name_city = {
            (row.name.casefold(), row.city.casefold()): row for row in existing_rows
        }
        used_ids = {row.id for row in existing_rows}

        for record in ALL_SEED_RECORDS:
            existing = by_slug.get(record["slug"]) or by_name_city.get(
                (record["name"].casefold(), record["city"].casefold())
            )

            if existing is not None:
                changed = False
                for field in (
                    "slug",
                    "area",
                    "latitude",
                    "longitude",
                    "tag",
                    "image_url",
                ):
                    if getattr(existing, field) is None and record[field] is not None:
                        setattr(existing, field, record[field])
                        changed = True
                if not existing.vibes and record["vibes"]:
                    existing.vibes = list(record["vibes"])
                    changed = True
                if not existing.is_verified and record["is_verified"]:
                    existing.is_verified = True
                    changed = True

                if changed:
                    updated += 1
                else:
                    skipped += 1
                continue

            payload = dict(record)
            desired_id = payload.get("id")
            if desired_id is not None and desired_id in used_ids:
                payload.pop("id")

            cafe = Cafe(**payload)
            db.add(cafe)
            if desired_id is not None and "id" in payload:
                used_ids.add(desired_id)
            inserted += 1

        db.flush()
        _sync_postgres_sequence(db)
        db.commit()

        summary = {"inserted": inserted, "updated": updated, "skipped": skipped}
        print(
            f"Seed complete: {inserted} inserted, {updated} updated, {skipped} skipped."
        )
        return summary

    except Exception:
        db.rollback()
        raise

    finally:
        if owns_session:
            db.close()


if __name__ == "__main__":
    seed_database()
