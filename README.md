# Goodhands — Service Booking

A straightforward service-booking app with customer accounts, an admin-managed service catalogue, booking requests, and booking status updates.

## Run the whole app

1. Copy `.env.example` to `.env` and set a unique `SECRET_KEY` and `ADMIN_PASSWORD`.
2. From the project root, run:

   ```sh
   docker compose up --build
   ```

3. Visit [http://localhost:5173](http://localhost:5173). The API and interactive API docs are at [http://localhost:8000/docs](http://localhost:8000/docs).
4. Sign in as the admin using the `ADMIN_EMAIL` and `ADMIN_PASSWORD` values in `.env`, or create a customer account.

The database schema is applied with Alembic when the backend starts. A small set of sample services and the configured admin account are seeded when the database is empty. The PostgreSQL data is kept in a named Docker volume.

## Local development

Start PostgreSQL with `docker compose up -d db`, then run each application in its own terminal:

```sh
cd backend
python -m venv .venv
# Activate .venv using the command for your shell.
pip install -r requirements-dev.txt
alembic upgrade head
python -m app.db.init_db
uvicorn app.main:app --reload
```

Run backend tests from the `backend` directory with `python -m pytest`.

```sh
cd frontend
npm install
npm run dev
```

Set `DATABASE_URL`, `SECRET_KEY`, `CORS_ORIGINS`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in the environment or a backend `.env` file. Frontend configuration is in `frontend/.env` (`VITE_API_URL`). A local SQLite URL can be used for backend development, for example `sqlite:///./service_booking.db`.

## Features

- Email-validated sign-up, password confirmation in the interface, password hashing, bearer-token sign-in, and sign-out.
- Customer dashboard, searchable service catalogue, service details, upcoming appointment requests, and cancellation of pending or confirmed bookings.
- Admin role protection, service creation/editing/soft-deactivation, booking overview, and status updates.
- PostgreSQL persistence, Alembic migrations, API validation, CORS configuration, health endpoint, and API docs.

See [docs/architecture.md](docs/architecture.md) and [docs/api.md](docs/api.md) for implementation and API details.
