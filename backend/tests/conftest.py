import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.db.base import Base
from app.db.session import get_db
from app.main import app
from app.models import Service

test_engine = create_engine(
    "sqlite://",
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestSession = sessionmaker(bind=test_engine, autoflush=False, autocommit=False)


@pytest.fixture
def client():
    Base.metadata.create_all(bind=test_engine)

    def override_get_db():
        db = TestSession()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    with TestSession() as db:
        db.add(Service(name="Home Cleaning", description="A thorough refresh for your home.", category="Home", price_cents=8500, duration_minutes=120))
        db.commit()
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()
    Base.metadata.drop_all(bind=test_engine)


@pytest.fixture
def customer(client):
    response = client.post("/api/v1/auth/register", json={
        "name": "Casey Example",
        "email": "casey@example.com",
        "password": "secure-password-123",
    })
    assert response.status_code == 201
    return response.json()


@pytest.fixture
def admin_user(client):
    from app.models.user import User
    from app.core.security import hash_password

    with TestSession() as db:
        admin = User(name="Admin User", email="admin@example.com", hashed_password=hash_password("admin-password-123"), role="admin")
        db.add(admin)
        db.commit()
    response = client.post("/api/v1/auth/login", json={"email": "admin@example.com", "password": "admin-password-123"})
    assert response.status_code == 200
    return response.json()
