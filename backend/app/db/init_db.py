from sqlalchemy import select

from app.core.config import settings
from app.core.security import hash_password
from app.db.session import SessionLocal
from app.models import Service, User


def seed_data() -> None:
    with SessionLocal() as db:
        if db.scalar(select(Service.id).limit(1)) is None:
            db.add_all(
                [
                    Service(name="Home Cleaning", description="A thorough refresh for your home, handled by a trusted professional.", category="Home", price_cents=8500, duration_minutes=120),
                    Service(name="Handyman Visit", description="Friendly help with household repairs, fittings, and small improvement jobs.", category="Repairs", price_cents=6500, duration_minutes=90),
                    Service(name="Garden Care", description="Seasonal garden tidying, lawn care, and thoughtful outdoor maintenance.", category="Outdoor", price_cents=7000, duration_minutes=90),
                ]
            )
        if settings.admin_email and settings.admin_password:
            admin_email = settings.admin_email.lower()
            admin = db.scalar(select(User).where(User.email == admin_email))
            if admin is None:
                db.add(User(name="Administrator", email=admin_email, hashed_password=hash_password(settings.admin_password), role="admin"))
            else:
                admin.role = "admin"
        db.commit()


if __name__ == "__main__":
    seed_data()
