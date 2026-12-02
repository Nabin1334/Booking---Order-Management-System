from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.api.deps import get_current_user, require_admin
from app.db.session import get_db
from app.models.booking import Booking
from app.models.service import Service
from app.models.user import User
from app.schemas.booking import BookingCreate, BookingResponse, BookingStatusUpdate

router = APIRouter()
ALLOWED_STATUSES = {"pending", "confirmed", "completed", "cancelled"}
STATUS_TRANSITIONS = {
    "pending": {"confirmed", "cancelled"},
    "confirmed": {"completed", "cancelled"},
    "completed": set(),
    "cancelled": set(),
}


@router.post("", response_model=BookingResponse, status_code=status.HTTP_201_CREATED)
def create_booking(payload: BookingCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)) -> Booking:
    if payload.scheduled_for <= datetime.now(timezone.utc):
        raise HTTPException(status_code=422, detail="Choose a date and time in the future.")
    service = db.get(Service, payload.service_id)
    if service is None or not service.active:
        raise HTTPException(status_code=404, detail="This service is not available.")
    booking = Booking(
        customer_id=user.id,
        service_id=service.id,
        scheduled_for=payload.scheduled_for,
        address=payload.address.strip(),
        notes=payload.notes.strip() if payload.notes else None,
    )
    db.add(booking)
    db.commit()
    return db.scalar(
        select(Booking).where(Booking.id == booking.id).options(joinedload(Booking.service), joinedload(Booking.customer))
    )


@router.get("", response_model=list[BookingResponse])
def list_bookings(db: Session = Depends(get_db), user: User = Depends(get_current_user)) -> list[Booking]:
    query = select(Booking).options(joinedload(Booking.service), joinedload(Booking.customer)).order_by(Booking.created_at.desc())
    if user.role != "admin":
        query = query.where(Booking.customer_id == user.id)
    return list(db.scalars(query).unique())


@router.patch("/{booking_id}/status", response_model=BookingResponse)
def update_booking_status(
    booking_id: int,
    payload: BookingStatusUpdate,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
) -> Booking:
    if payload.status not in ALLOWED_STATUSES:
        raise HTTPException(status_code=422, detail="Choose a valid booking status.")
    booking = db.scalar(
        select(Booking).where(Booking.id == booking_id).options(joinedload(Booking.service), joinedload(Booking.customer))
    )
    if booking is None:
        raise HTTPException(status_code=404, detail="Booking not found.")
    if payload.status != booking.status and payload.status not in STATUS_TRANSITIONS[booking.status]:
        raise HTTPException(status_code=409, detail=f"A {booking.status} booking cannot be changed to {payload.status}.")
    booking.status = payload.status
    db.commit()
    db.refresh(booking)
    return booking


@router.post("/{booking_id}/cancel", response_model=BookingResponse)
def cancel_booking(booking_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)) -> Booking:
    booking = db.scalar(
        select(Booking).where(Booking.id == booking_id).options(joinedload(Booking.service), joinedload(Booking.customer))
    )
    if booking is None or (user.role != "admin" and booking.customer_id != user.id):
        raise HTTPException(status_code=404, detail="Booking not found.")
    if booking.status not in {"pending", "confirmed"}:
        raise HTTPException(status_code=409, detail="This booking can no longer be cancelled.")
    booking.status = "cancelled"
    db.commit()
    db.refresh(booking)
    return booking
