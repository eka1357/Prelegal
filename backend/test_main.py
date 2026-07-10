import pytest
from fastapi.testclient import TestClient
from main import app, get_db, Base, engine, SessionLocal
from sqlalchemy.orm import sessionmaker

from sqlalchemy import create_engine
from sqlalchemy.pool import StaticPool

# Setup a test database
SQLALCHEMY_DATABASE_URL = "sqlite:///:memory:"
test_engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}, poolclass=StaticPool)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=test_engine)

Base.metadata.create_all(bind=test_engine)

def override_get_db():
    try:
        db = TestingSessionLocal()
        yield db
    finally:
        db.close()

app.dependency_overrides[get_db] = override_get_db
client = TestClient(app)

def test_signup():
    response = client.post("/api/signup", json={"email": "test@example.com", "password": "testpassword"})
    assert response.status_code == 200
    assert response.json() == {"message": "User created successfully"}

def test_login():
    response = client.post("/api/login", json={"email": "test@example.com", "password": "testpassword"})
    assert response.status_code == 200
    assert "token" in response.json()

def test_login_wrong_password():
    response = client.post("/api/login", json={"email": "test@example.com", "password": "wrongpassword"})
    assert response.status_code == 400

def test_get_template():
    response = client.get("/api/template/Mutual-NDA")
    assert response.status_code == 200
    content = response.json()["content"]
    assert "Mutual Non-Disclosure Agreement" in content
    assert "Standard Terms" in content

