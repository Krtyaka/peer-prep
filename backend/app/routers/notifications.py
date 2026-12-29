from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, ConfigDict
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.auth.dependencies import get_current_student
from app.database.session import get_db
from app.models.notification import Notification
from app.models.student import Student

router = APIRouter(prefix="/notifications", tags=["Notifications"])

class NotificationRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    type: str
    title: str
    message: str
    destination: str
    entity_id: int | None
    is_read: bool
    created_at: datetime

@router.get("", response_model=list[NotificationRead])
def list_notifications(student: Student = Depends(get_current_student), db: Session = Depends(get_db)):
    return db.scalars(select(Notification).where(Notification.recipient_id == student.id).order_by(Notification.created_at.desc(), Notification.id.desc()).limit(100)).all()

@router.post("/{notification_id}/read", response_model=NotificationRead)
def mark_read(notification_id: int, student: Student = Depends(get_current_student), db: Session = Depends(get_db)):
    item = db.scalar(select(Notification).where(Notification.id == notification_id, Notification.recipient_id == student.id))
    if item is None:
        raise HTTPException(404, "Notification not found.")
    item.is_read = True
    db.commit(); db.refresh(item)
    return item

@router.post("/read-all")
def mark_all_read(student: Student = Depends(get_current_student), db: Session = Depends(get_db)):
    rows = db.scalars(select(Notification).where(Notification.recipient_id == student.id, Notification.is_read.is_(False))).all()
    for item in rows: item.is_read = True
    db.commit()
    return {"updated": len(rows)}
