from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.api.deps import require_admin
from app.db.session import get_db
from app.models.service import Service
from app.models.user import User
from app.schemas.service import ServiceInput, ServiceResponse

router = APIRouter()


@router.get("", response_model=list[ServiceResponse])
def list_services(db: Session = Depends(get_db)) -> list[Service]:
    return list(db.scalars(select(Service).where(Service.active.is_(True)).order_by(Service.name)))


@router.get("/admin", response_model=list[ServiceResponse])
def list_all_services(db: Session = Depends(get_db), _: User = Depends(require_admin)) -> list[Service]:
    return list(db.scalars(select(Service).order_by(Service.name)))


@router.get("/{service_id}", response_model=ServiceResponse)
def get_service(service_id: int, db: Session = Depends(get_db)) -> Service:
    service = db.get(Service, service_id)
    if service is None or not service.active:
        raise HTTPException(status_code=404, detail="Service not found.")
    return service


@router.post("", response_model=ServiceResponse, status_code=status.HTTP_201_CREATED)
def create_service(payload: ServiceInput, db: Session = Depends(get_db), _: User = Depends(require_admin)) -> Service:
    service = Service(**payload.model_dump())
    db.add(service)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="A service with this name already exists.") from None
    db.refresh(service)
    return service


@router.put("/{service_id}", response_model=ServiceResponse)
def update_service(service_id: int, payload: ServiceInput, db: Session = Depends(get_db), _: User = Depends(require_admin)) -> Service:
    service = db.get(Service, service_id)
    if service is None:
        raise HTTPException(status_code=404, detail="Service not found.")
    for key, value in payload.model_dump().items():
        setattr(service, key, value)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="A service with this name already exists.") from None
    db.refresh(service)
    return service


@router.delete("/{service_id}", status_code=status.HTTP_204_NO_CONTENT)
def deactivate_service(service_id: int, db: Session = Depends(get_db), _: User = Depends(require_admin)) -> Response:
    service = db.get(Service, service_id)
    if service is None:
        raise HTTPException(status_code=404, detail="Service not found.")
    service.active = False
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
