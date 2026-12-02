def test_register_login_and_current_user(client):
    registered = client.post("/api/v1/auth/register", json={
        "name": "Casey Example",
        "email": "Casey@Example.com",
        "password": "secure-password-123",
    })
    assert registered.status_code == 201
    assert registered.json()["user"]["email"] == "casey@example.com"

    login = client.post("/api/v1/auth/login", json={
        "email": "casey@example.com",
        "password": "secure-password-123",
    })
    assert login.status_code == 200
    assert login.json()["access_token"]
    profile = client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {login.json()['access_token']}"})
    assert profile.json()["name"] == "Casey Example"


def test_reject_duplicate_email_and_wrong_password(client, customer):
    duplicate = client.post("/api/v1/auth/register", json={
        "name": "Another Person",
        "email": "CASEY@example.com",
        "password": "another-password-123",
    })
    assert duplicate.status_code == 409

    wrong_password = client.post("/api/v1/auth/login", json={
        "email": "casey@example.com",
        "password": "incorrect-password",
    })
    assert wrong_password.status_code == 401


def test_registration_validates_email_and_password(client):
    response = client.post("/api/v1/auth/register", json={
        "name": "Casey Example",
        "email": "not-an-email",
        "password": "short",
    })
    assert response.status_code == 422
