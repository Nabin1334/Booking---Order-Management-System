def test_services_are_public_but_management_is_admin_only(client, customer):
    services = client.get("/api/v1/services")
    assert services.status_code == 200
    assert services.json()[0]["name"] == "Home Cleaning"

    unauthorized = client.post("/api/v1/services", json={
        "name": "Window Care",
        "description": "Bright windows without the hassle.",
        "category": "Home",
        "price_cents": 4000,
        "duration_minutes": 60,
    }, headers={"Authorization": f"Bearer {customer['access_token']}"})
    assert unauthorized.status_code == 403


def test_admin_can_create_and_deactivate_service(client, admin_user):
    headers = {"Authorization": f"Bearer {admin_user['access_token']}"}
    created = client.post("/api/v1/services", json={
        "name": "Window Care",
        "description": "Bright windows without the hassle.",
        "category": "Home",
        "price_cents": 4000,
        "duration_minutes": 60,
        "active": True,
    }, headers=headers)
    assert created.status_code == 201
    assert created.json()["name"] == "Window Care"

    deleted = client.delete(f"/api/v1/services/{created.json()['id']}", headers=headers)
    assert deleted.status_code == 204
    assert all(service["name"] != "Window Care" for service in client.get("/api/v1/services").json())
