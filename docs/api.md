# API

Interactive OpenAPI documentation is available at `/docs` when the backend is running. All routes below are prefixed with `/api/v1`. Protected routes require `Authorization: Bearer <access_token>`.

## Authentication

| Method | Route | Access | Purpose |
|---|---|---|---|
| POST | `/auth/register` | Public | Create a customer account and return a token |
| POST | `/auth/login` | Public | Sign in with email and password |
| GET | `/auth/me` | Signed in | Return the current user |

Registration JSON: `{"name":"Casey Example","email":"casey@example.com","password":"at-least-8-characters"}`. Login JSON: `{"email":"casey@example.com","password":"your-password"}`. Password confirmation is collected and checked by the sign-up form; it is not sent as a second credential to the API.

## Services

| Method | Route | Access | Purpose |
|---|---|---|---|
| GET | `/services` | Public | List active services |
| GET | `/services/{id}` | Public | Get an active service |
| GET | `/services/admin` | Admin | List active and inactive services |
| POST | `/services` | Admin | Create a service |
| PUT | `/services/{id}` | Admin | Update a service |
| DELETE | `/services/{id}` | Admin | Deactivate a service |

Service fields: `name`, `description`, `category`, `price_cents`, `duration_minutes`, `active`.

## Bookings

| Method | Route | Access | Purpose |
|---|---|---|---|
| POST | `/bookings` | Signed in | Request an appointment |
| GET | `/bookings` | Signed in | List own bookings (admins see all) |
| POST | `/bookings/{id}/cancel` | Owner or admin | Cancel a pending or confirmed booking |
| PATCH | `/bookings/{id}/status` | Admin | Set `pending`, `confirmed`, `completed`, or `cancelled` |

Booking request JSON: `{"service_id":1,"scheduled_for":"2027-01-20T09:00:00Z","address":"123 Example Street","notes":"Optional details"}`. Appointment times must be in the future and include a timezone. A customer attempting to access another customer's booking receives a not-found response.

Booking status transitions are `pending` → `confirmed` or `cancelled`, and `confirmed` → `completed` or `cancelled`. Completed and cancelled bookings are terminal.

## Health

`GET /health` returns `{"status":"ok"}`.

Validation errors return HTTP 422, invalid credentials return 401, and forbidden role actions return 403.
