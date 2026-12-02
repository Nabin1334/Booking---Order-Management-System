from datetime import datetime, timedelta, timezone


def test_customer_can_book_and_cancel(client, customer):
    headers = {"Authorization": f"Bearer {customer['access_token']}"}
    response = client.post("/api/v1/bookings", headers=headers, json={
        "service_id": 1,
        "scheduled_for": (datetime.now(timezone.utc) + timedelta(days=2)).isoformat(),
        "address": "123 Example Street, Springfield",
        "notes": "Please ring the bell.",
    })
    assert response.status_code == 201
    booking_id = response.json()["id"]
    assert response.json()["status"] == "pending"

    assert len(client.get("/api/v1/bookings", headers=headers).json()) == 1
    cancelled = client.post(f"/api/v1/bookings/{booking_id}/cancel", headers=headers)
    assert cancelled.status_code == 200
    assert cancelled.json()["status"] == "cancelled"


def test_booking_requires_auth_and_timezone(client, customer):
    payload = {
        "service_id": 1,
        "scheduled_for": (datetime.now(timezone.utc) + timedelta(days=2)).isoformat(),
        "address": "123 Example Street, Springfield",
    }
    assert client.post("/api/v1/bookings", json=payload).status_code == 401
    payload["scheduled_for"] = (datetime.now(timezone.utc) + timedelta(days=2)).replace(tzinfo=None).isoformat()
    assert client.post("/api/v1/bookings", headers={"Authorization": f"Bearer {customer['access_token']}"}, json=payload).status_code == 422


def test_only_admin_can_update_booking_status(client, customer, admin_user):
    headers = {"Authorization": f"Bearer {customer['access_token']}"}
    booking = client.post("/api/v1/bookings", headers=headers, json={
        "service_id": 1,
        "scheduled_for": (datetime.now(timezone.utc) + timedelta(days=2)).isoformat(),
        "address": "123 Example Street, Springfield",
    }).json()
    path = f"/api/v1/bookings/{booking['id']}/status"
    assert client.patch(path, headers=headers, json={"status": "confirmed"}).status_code == 403
    admin_headers = {"Authorization": f"Bearer {admin_user['access_token']}"}
    changed = client.patch(path, headers=admin_headers, json={"status": "confirmed"})
    assert changed.status_code == 200
    assert changed.json()["status"] == "confirmed"
    completed = client.patch(path, headers=admin_headers, json={"status": "completed"})
    assert completed.status_code == 200
    reopened = client.patch(path, headers=admin_headers, json={"status": "pending"})
    assert reopened.status_code == 409
