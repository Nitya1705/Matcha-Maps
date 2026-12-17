from pathlib import Path
import sys

import pytest
from alembic import command
from alembic.config import Config
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, inspect
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.database import Base, get_db  # noqa: E402
from app.main import app  # noqa: E402
from app.models import Cafe  # noqa: E402
from seed_data import seed_database, verified_kanpur_places  # noqa: E402


@pytest.fixture
def db_session_factory():
    test_engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )

    TestingSessionLocal = sessionmaker(
        autocommit=False,
        autoflush=False,
        bind=test_engine,
    )

    Base.metadata.create_all(bind=test_engine)

    db = TestingSessionLocal()
    try:
        test_cafes = [
            Cafe(
                id=1,
                slug="the-matcha-room",
                name="The Matcha Room",
                city="Delhi",
                area="Hauz Khas, Delhi",
                address="Test address, Delhi",
                latitude=28.5494,
                longitude=77.2001,
                categories=["matcha", "study-friendly"],
                vibes=["Study sessions", "Solo date"],
                tag="CALM MATCHA",
                description="A calm corner for matcha lovers.",
                image_url="https://example.com/matcha-room.jpg",
                gallery=[],
                opening_hours=None,
                price_range="₹₹",
                amenities=None,
                rating=4.5,
                is_verified=False,
            ),
            Cafe(
                id=2,
                slug="bloom-cafe",
                name="Bloom Cafe",
                city="Mumbai",
                area="Bandra, Mumbai",
                address="Test address, Mumbai",
                latitude=19.0596,
                longitude=72.8295,
                categories=["bakery", "date night"],
                vibes=["Coffee dates", "Weekend outings"],
                tag="SWEET TREATS",
                description="A beautiful bakery cafe.",
                image_url=None,
                gallery=[],
                opening_hours=None,
                price_range="₹₹",
                amenities=None,
                rating=4.2,
                is_verified=False,
            ),
            Cafe(
                id=3,
                slug="little-leaf-coffee",
                name="Little Leaf Coffee",
                city="Bengaluru",
                area="Indiranagar, Bengaluru",
                address="Test address, Bengaluru",
                latitude=12.9784,
                longitude=77.6408,
                categories=["study-friendly", "coffee"],
                vibes=["Study sessions", "Coffee dates"],
                tag="STUDY SPOT",
                description="A peaceful place to enjoy coffee.",
                image_url=None,
                gallery=[],
                opening_hours=None,
                price_range="₹",
                amenities=None,
                rating=4.3,
                is_verified=False,
            ),
            Cafe(
                id=4,
                slug="sakura-matcha",
                name="Sakura Matcha",
                city="Delhi",
                area="Khan Market, Delhi",
                address="Test address, Delhi",
                latitude=28.6001,
                longitude=77.227,
                categories=["matcha", "date night"],
                vibes=["Weekend outings"],
                tag="AESTHETIC",
                description="Japanese-inspired matcha cafe.",
                image_url=None,
                gallery=[],
                opening_hours=None,
                price_range="₹₹₹",
                amenities=None,
                rating=4.7,
                is_verified=False,
            ),
        ]
        db.add_all(test_cafes)
        db.commit()
    finally:
        db.close()

    yield TestingSessionLocal

    Base.metadata.drop_all(bind=test_engine)
    test_engine.dispose()


@pytest.fixture
def client(db_session_factory):
    def override_get_db():
        db = db_session_factory()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db

    with TestClient(app) as test_client:
        yield test_client

    app.dependency_overrides.clear()


def test_home_endpoint(client):
    response = client.get("/")

    assert response.status_code == 200
    assert response.json()["status"] == "running"


def test_health_endpoint(client):
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {"status": "healthy"}


def test_get_all_cafes(client):
    response = client.get("/api/cafes")

    assert response.status_code == 200
    data = response.json()
    assert data["total"] == 4
    assert data["limit"] == 50
    assert data["offset"] == 0
    assert len(data["cafes"]) == 4


def test_cafe_extended_response_schema(client):
    response = client.get("/api/cafes/1")

    assert response.status_code == 200
    data = response.json()
    assert data["slug"] == "the-matcha-room"
    assert data["area"] == "Hauz Khas, Delhi"
    assert data["latitude"] == 28.5494
    assert data["longitude"] == 77.2001
    assert data["coords"] == [28.5494, 77.2001]
    assert data["vibes"] == ["Study sessions", "Solo date"]
    assert data["tag"] == "CALM MATCHA"
    assert data["image_url"] == "https://example.com/matcha-room.jpg"
    assert data["gallery"] == []
    assert data["opening_hours"] is None
    assert data["amenities"] is None
    assert data["is_verified"] is False
    assert data["created_at"] is not None
    assert data["updated_at"] is not None


def test_filter_cafes_by_city(client):
    response = client.get("/api/cafes?city=Delhi")

    assert response.status_code == 200
    data = response.json()
    assert data["total"] == 2
    for cafe in data["cafes"]:
        assert cafe["city"] == "Delhi"


def test_filter_cafes_by_category(client):
    response = client.get("/api/cafes?category=matcha")

    assert response.status_code == 200
    data = response.json()
    assert data["total"] == 2


def test_filter_cafes_by_vibe(client):
    response = client.get("/api/cafes?vibe=study%20sessions")

    assert response.status_code == 200
    data = response.json()
    assert data["total"] == 2
    assert {cafe["name"] for cafe in data["cafes"]} == {
        "The Matcha Room",
        "Little Leaf Coffee",
    }


def test_search_cafes(client):
    by_name = client.get("/api/cafes?search=Little%20Leaf")
    assert by_name.status_code == 200
    assert by_name.json()["total"] == 1
    assert by_name.json()["cafes"][0]["name"] == "Little Leaf Coffee"

    by_keyword_and_vibe = client.get("/api/cafes?search=coffee")
    assert by_keyword_and_vibe.status_code == 200
    data = by_keyword_and_vibe.json()
    assert data["total"] == 2
    assert {cafe["name"] for cafe in data["cafes"]} == {
        "Bloom Cafe",
        "Little Leaf Coffee",
    }


def test_search_matches_area_and_tag(client):
    response = client.get("/api/cafes?search=Hauz%20Khas")
    assert response.status_code == 200
    assert response.json()["total"] == 1
    assert response.json()["cafes"][0]["name"] == "The Matcha Room"


def test_pagination_and_stable_sorting(client):
    page1 = client.get("/api/cafes?sort_by=name&limit=2&offset=0").json()
    page2 = client.get("/api/cafes?sort_by=name&limit=2&offset=2").json()

    assert page1["total"] == 4
    assert page1["limit"] == 2
    assert page1["offset"] == 0
    assert len(page1["cafes"]) == 2

    assert page2["total"] == 4
    assert page2["limit"] == 2
    assert page2["offset"] == 2
    assert len(page2["cafes"]) == 2

    combined_names = [c["name"] for c in page1["cafes"] + page2["cafes"]]
    assert combined_names == [
        "Bloom Cafe",
        "Little Leaf Coffee",
        "Sakura Matcha",
        "The Matcha Room",
    ]


def test_sort_cafes_by_id(client):
    response = client.get("/api/cafes?sort_by=id")
    assert response.status_code == 200
    ids = [cafe["id"] for cafe in response.json()["cafes"]]
    assert ids == [1, 2, 3, 4]


def test_sort_cafes_by_city(client):
    response = client.get("/api/cafes?sort_by=city")

    assert response.status_code == 200
    cafes = response.json()["cafes"]
    cities = [cafe["city"] for cafe in cafes]
    assert cities == sorted(cities, key=str.casefold)


def test_get_single_cafe(client):
    response = client.get("/api/cafes/1")

    assert response.status_code == 200
    assert response.json()["name"] == "The Matcha Room"


def test_cafe_not_found(client):
    response = client.get("/api/cafes/9999")

    assert response.status_code == 404
    assert response.json()["detail"] == "Cafe not found"


def test_get_cities(client):
    response = client.get("/api/cities")

    assert response.status_code == 200
    assert response.json()["cities"] == [
        "Bengaluru",
        "Delhi",
        "Mumbai",
    ]


def test_get_categories(client):
    response = client.get("/api/categories")

    assert response.status_code == 200
    categories = response.json()["categories"]
    assert "matcha" in categories
    assert "coffee" in categories


def test_invalid_sort_parameter(client):
    response = client.get("/api/cafes?sort_by=rating")
    assert response.status_code == 422


def test_invalid_pagination_parameters(client):
    assert client.get("/api/cafes?limit=0").status_code == 422
    assert client.get("/api/cafes?limit=201").status_code == 422
    assert client.get("/api/cafes?offset=-1").status_code == 422


def test_empty_search_query(client):
    response = client.get("/api/cafes?search=")
    assert response.status_code == 422


def test_city_filter_is_case_insensitive(client):
    response = client.get("/api/cafes?city=DELHI")

    assert response.status_code == 200
    data = response.json()
    assert data["total"] == 2
    for cafe in data["cafes"]:
        assert cafe["city"].lower() == "delhi"


def test_category_filter_is_case_insensitive(client):
    response = client.get("/api/cafes?category=MATCHA")

    assert response.status_code == 200
    data = response.json()
    assert data["total"] == 2
    for cafe in data["cafes"]:
        assert "matcha" in [category.lower() for category in cafe["categories"]]


def test_search_with_no_matching_results(client):
    response = client.get("/api/cafes?search=Dragon Palace")

    assert response.status_code == 200
    data = response.json()
    assert data["total"] == 0
    assert data["cafes"] == []


def test_cafe_with_optional_fields_missing(client, db_session_factory):
    db = db_session_factory()
    cafe = Cafe(
        id=5,
        name="Simple Cafe",
        city="Kanpur",
        categories=[],
        address=None,
        description=None,
        price_range=None,
        rating=None,
    )
    db.add(cafe)
    db.commit()
    db.close()

    response = client.get("/api/cafes/5")

    assert response.status_code == 200
    data = response.json()
    assert data["name"] == "Simple Cafe"
    assert data["address"] is None
    assert data["coords"] is None
    assert data["description"] == ""
    assert data["price_range"] is None
    assert data["opening_hours"] is None
    assert data["amenities"] is None
    assert data["rating"] is None


def test_invalid_cafe_id_format(client):
    response = client.get("/api/cafes/abc")
    assert response.status_code == 422


def test_negative_cafe_id(client):
    response = client.get("/api/cafes/-1")
    assert response.status_code == 404
    assert response.json()["detail"] == "Cafe not found"


def test_search_ignores_extra_spaces(client):
    response = client.get("/api/cafes?search=%20%20Delhi%20%20")
    assert response.status_code == 200
    assert response.json()["total"] == 2


def test_sort_cafes_by_name(client):
    response = client.get("/api/cafes?sort_by=name")
    assert response.status_code == 200
    cafe_names = [cafe["name"] for cafe in response.json()["cafes"]]
    assert cafe_names == sorted(cafe_names)


def test_seed_idempotency_and_kanpur_preservation():
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()
    try:
        first_run = seed_database(db)
        assert first_run["inserted"] == len(verified_kanpur_places) + 4
        assert db.query(Cafe).count() == 13

        kanpur_rows = (
            db.query(Cafe)
            .filter(Cafe.city == "Kanpur")
            .order_by(Cafe.id.asc())
            .all()
        )
        assert len(kanpur_rows) == 9
        assert [row.id for row in kanpur_rows] == list(range(1, 10))
        assert kanpur_rows[0].slug == "the-hazelnut-factory"
        assert kanpur_rows[0].latitude == pytest.approx(26.47834990085343)
        assert kanpur_rows[0].longitude == pytest.approx(80.34786768895468)
        assert kanpur_rows[0].opening_hours is None
        assert kanpur_rows[0].price_range is None
        assert kanpur_rows[0].amenities is None
        assert kanpur_rows[0].is_verified is True

        second_run = seed_database(db)
        assert second_run["inserted"] == 0
        assert second_run["updated"] == 0
        assert db.query(Cafe).count() == 13
    finally:
        db.close()
        Base.metadata.drop_all(bind=engine)
        engine.dispose()


def test_alembic_incremental_migration_preserves_existing_records(tmp_path):
    db_file = tmp_path / "migration_test.sqlite"
    db_url = f"sqlite:///{db_file}"

    cfg = Config(str(BACKEND_DIR / "alembic.ini"))
    cfg.set_main_option("script_location", str(BACKEND_DIR / "alembic"))
    cfg.set_main_option("sqlalchemy.url", db_url)

    # Upgrade to baseline 0001 and insert a legacy record
    command.upgrade(cfg, "0001_initial_cafes_table")
    eng = create_engine(db_url)
    with eng.begin() as conn:
        conn.exec_driver_sql(
            "INSERT INTO cafes (id, name, city, address, categories, description, price_range, rating) "
            "VALUES (1, 'Legacy Spot', 'Kanpur', 'Civil Lines', '[\"Cafe\"]', 'Old note', NULL, 4.5)"
        )

    # Incremental upgrade to head must add new columns without losing the row
    command.upgrade(cfg, "head")
    inspector = inspect(eng)
    columns = {col["name"] for col in inspector.get_columns("cafes")}
    assert {
        "slug",
        "area",
        "latitude",
        "longitude",
        "image_url",
        "gallery",
        "tag",
        "vibes",
        "opening_hours",
        "amenities",
        "is_verified",
        "created_at",
        "updated_at",
    }.issubset(columns)

    with eng.connect() as conn:
        row = conn.exec_driver_sql(
            "SELECT id, name, city, is_verified FROM cafes WHERE id = 1"
        ).fetchone()
        assert row is not None
        assert row[1] == "Legacy Spot"
        assert row[2] == "Kanpur"
        assert row[3] in (0, False)

    # Rollback to 0001 cleanly removes new columns while preserving legacy data
    command.downgrade(cfg, "0001_initial_cafes_table")
    columns_after_downgrade = {col["name"] for col in inspect(eng).get_columns("cafes")}
    assert "slug" not in columns_after_downgrade
    with eng.connect() as conn:
        row = conn.exec_driver_sql("SELECT name FROM cafes WHERE id = 1").fetchone()
        assert row[0] == "Legacy Spot"
    eng.dispose()
