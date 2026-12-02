from pydantic import BaseModel, ConfigDict, Field, field_validator


class ServiceInput(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    description: str = Field(min_length=10, max_length=3000)
    category: str = Field(min_length=2, max_length=80)
    price_cents: int = Field(ge=0, le=100_000_000)
    duration_minutes: int = Field(ge=15, le=1440)
    active: bool = True

    @field_validator("name", "category")
    @classmethod
    def required_text_must_not_be_blank(cls, value: str) -> str:
        normalized = value.strip()
        if not normalized:
            raise ValueError("This field cannot be blank.")
        return normalized

    @field_validator("description")
    @classmethod
    def description_must_not_be_blank(cls, value: str) -> str:
        normalized = value.strip()
        if not normalized:
            raise ValueError("Add a short service description.")
        return normalized


class ServiceResponse(ServiceInput):
    id: int

    model_config = ConfigDict(from_attributes=True)
