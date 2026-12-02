from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.schemas.service import ServiceResponse
from app.schemas.auth import UserResponse


class BookingCreate(BaseModel):
    service_id: int = Field(gt=0)
    scheduled_for: datetime
    address: str = Field(min_length=5, max_length=300)
    notes: str | None = Field(default=None, max_length=2000)

    @field_validator("scheduled_for")
    @classmethod
    def scheduled_for_must_include_timezone(cls, value: datetime) -> datetime:
        if value.tzinfo is None or value.utcoffset() is None:
            raise ValueError("Include a timezone when choosing a booking time.")
        return value


class BookingStatusUpdate(BaseModel):
    status: str


class BookingResponse(BaseModel):
    id: int
    customer_id: int
    service_id: int
    scheduled_for: datetime
    address: str
    notes: str | None
    status: str
    service: ServiceResponse
    customer: UserResponse

    model_config = ConfigDict(from_attributes=True)
