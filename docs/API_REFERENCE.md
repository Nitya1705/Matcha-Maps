
# Matcha Maps - Backend API Reference

## 1. Project Overview

Matcha Maps is a café discovery platform that helps users discover cafés across India based on location, categories, and preferences.

The backend is developed using:
- Python
- FastAPI
- PostgreSQL
- SQLAlchemy
- Pydantic

## 2. Base URL

Local development:

http://127.0.0.1:8000

Interactive API documentation:

http://127.0.0.1:8000/docs

## 3. Available Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | / | API welcome message |
| GET | /health | Check API health |
| GET | /api/cafes | Retrieve and filter cafés |
| GET | /api/cafes/{cafe_id} | Retrieve one café |
| GET | /api/cities | Retrieve available cities |
| GET | /api/categories | Retrieve available categories |

## 4. Café Listing

### GET /api/cafes

Returns all cafés or filtered café results.

Query parameters:

| Parameter | Type | Description |
|---|---|---|
| search | string | Case-insensitive search across name, city, area, address, description, tag, categories, and vibes |
| city | string | Filter by city (SQL-level, case-insensitive) |
| category | string | Filter by category (SQL-level, case-insensitive) |
| vibe | string | Filter by vibe tag (SQL-level, case-insensitive) |
| verified_only | boolean | Filter to verified spots only (`false` by default) |
| sort_by | string | Sort by `name`, `city`, or `id` (with stable `id` tie-breaker) |
| limit | integer | Page size (`1`–`200`, default `50`) |
| offset | integer | Zero-based pagination offset (default `0`) |

Example:

/api/cafes?city=Kanpur&limit=10&offset=0

Response:

{
  "total": 9,
  "limit": 10,
  "offset": 0,
  "cafes": [
    {
      "id": 1,
      "slug": "the-hazelnut-factory",
      "name": "The Hazelnut Factory",
      "city": "Kanpur",
      "area": "Civil Lines, Kanpur",
      "address": "Civil Lines, Kanpur",
      "latitude": 26.47834990085343,
      "longitude": 80.34786768895468,
      "coords": [26.47834990085343, 80.34786768895468],
      "categories": ["Cafe"],
      "vibes": ["Solo date", "Coffee dates", "Weekend outings"],
      "tag": "THE MATCHA GIRL",
      "description": "Matcha, slow mornings and main-character energy.",
      "image_url": "https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&w=800&q=85",
      "gallery": [],
      "opening_hours": null,
      "price_range": null,
      "amenities": null,
      "rating": null,
      "is_verified": true,
      "created_at": "2026-12-15T04:30:00Z",
      "updated_at": "2026-12-15T04:30:00Z"
    }
  ]
}

## 5. Individual Café

### GET /api/cafes/{cafe_id}

Returns details of a specific café.

Example:

/api/cafes/1

Possible error:

404 Not Found

{
  "detail": "Cafe not found"
}

## 6. Cities

### GET /api/cities

Returns all unique cities available in the database.

Example response:

{
  "cities": ["Bengaluru", "Delhi", "Mumbai"]
}

## 7. Categories

### GET /api/categories

Returns all unique café categories.

Example response:

{
  "categories": [
    "bakery",
    "coffee",
    "date night",
    "matcha",
    "study-friendly"
  ]
}

## 8. Health Check

### GET /health

Checks whether the backend is running.

Response:

{
  "status": "healthy"
}

## 9. Status Codes

| Code | Meaning |
|---|---|
| 200 | Successful request |
| 404 | Café not found |
| 422 | Request validation error |
| 500 | Internal server error |

## 10. Running the Backend & Migrations

Navigate to the backend directory:

```bash
cd backend
```

Create a virtual environment and install dependencies:

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

Configure `backend/.env` from `backend/.env.example`, then run database migrations:

```bash
# Fresh database:
alembic upgrade head

# Existing database that already created the initial `cafes` table before Alembic:
alembic stamp 0001_initial_cafes_table
alembic upgrade head

# Rollback the schema extension without deleting legacy rows:
alembic downgrade 0001_initial_cafes_table

# Seed verified Kanpur places + sample multi-city records (idempotent):
python seed_data.py
```

Start the development server:

```bash
python -m uvicorn app.main:app --reload
```

The API will be available at:

http://127.0.0.1:8000

## 11. Frontend Integration

The React frontend can communicate with the backend using HTTP requests.

Base API URL:

http://127.0.0.1:8000

Example JavaScript request:

fetch("http://127.0.0.1:8000/api/cafes")
  .then(response => response.json())
  .then(data => console.log(data));

Note:
The backend currently contains sample café records.
