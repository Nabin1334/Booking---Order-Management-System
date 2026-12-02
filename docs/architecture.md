# Architecture

```mermaid
flowchart LR
  Browser[React + TypeScript SPA] -->|HTTPS / JSON, bearer token| API[FastAPI REST API]
  API --> ORM[SQLAlchemy]
  ORM --> DB[(PostgreSQL)]
  API --> Migrations[Alembic migrations]
```

The Vite-built single-page app uses React Router for customer and admin screens. The API is versioned under `/api/v1`; Pydantic validates request and response data, SQLAlchemy owns persistence, and Alembic applies database schema changes. The default development ports are 5173 (web) and 8000 (API).

## Authentication and roles

Passwords are hashed with Argon2. Successful registration and login return a short-lived JWT access token. The frontend keeps the token in browser local storage and sends it as a bearer token. `/auth/me` restores the session on reload; signing out removes the local token. The API resolves the user from the token for every protected request. Customers can only view and cancel their own bookings. Admin-only operations use the admin role provisioned through `ADMIN_EMAIL` and `ADMIN_PASSWORD` at startup.

## Data model

![Goodhands entity relationship diagram](./ER-diagram.png)

```mermaid
erDiagram
  USERS ||--o{ BOOKINGS : requests
  SERVICES ||--o{ BOOKINGS : fulfils
  USERS {
    int id PK
    string name
    string email UK
    string hashed_password
    string role
  }
  SERVICES {
    int id PK
    string name UK
    string category
    int price_cents
    int duration_minutes
    boolean active
  }
  BOOKINGS {
    int id PK
    int customer_id FK
    int service_id FK
    datetime scheduled_for
    string address
    string status
  }
```

Service deletion is a soft deactivation so existing bookings retain their service relationship. All appointment times must include a timezone. Prices are stored as integer cents.

## Production notes

Set a strong random `SECRET_KEY`, unique database credentials, and exact allowed frontend origins before deployment. Serve the app and API behind HTTPS. Configure backups and monitoring for PostgreSQL and API health. JWTs are bearer tokens, so protect the browser session and never log token values.
