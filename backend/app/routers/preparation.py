from datetime import datetime, timezone
from pydantic import BaseModel, Field
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import select, desc
from app.auth.dependencies import get_current_student
from app.database.session import get_db
from app.models.student import Student
from app.models.preparation import StudentPreparation, PreparationActivity
from app.dsa.activity_list import DoublyLinkedActivityList

router = APIRouter(prefix="/preparation", tags=["Preparation & Progress"])

class PreparationPayload(BaseModel):
    goals: list[dict] = Field(default_factory=list)
    topics: list[dict] = Field(default_factory=list)
    skills: list[dict] = Field(default_factory=list)

class ActivityPayload(BaseModel):
    title: str = Field(min_length=1, max_length=180)
    detail: str = Field(default="App-recorded activity", max_length=240)
    activity_type: str = Field(default="preparation", max_length=40)

@router.get("")
def get_preparation(db: Session = Depends(get_db), student: Student = Depends(get_current_student)):
    record = db.scalar(select(StudentPreparation).where(StudentPreparation.student_id == student.id))
    if record is None:
        return {"goals": [], "topics": [], "skills": [], "updated_at": None, "is_initialized": False}
    return {"goals": record.goals or [], "topics": record.topics or [], "skills": record.skills or [], "updated_at": record.updated_at, "is_initialized": True}

@router.put("")
def update_preparation(payload: PreparationPayload, db: Session = Depends(get_db), student: Student = Depends(get_current_student)):
    record = db.scalar(select(StudentPreparation).where(StudentPreparation.student_id == student.id))
    if record is None:
        record = StudentPreparation(student_id=student.id)
        db.add(record)
    record.goals = payload.goals
    record.topics = payload.topics
    record.skills = payload.skills
    db.commit()
    db.refresh(record)
    return {"goals": record.goals, "topics": record.topics, "skills": record.skills, "updated_at": record.updated_at, "is_initialized": True}

@router.post("/activity", status_code=201)
def add_activity(payload: ActivityPayload, db: Session = Depends(get_db), student: Student = Depends(get_current_student)):
    item = PreparationActivity(student_id=student.id, title=payload.title.strip(), detail=payload.detail, activity_type=payload.activity_type)
    db.add(item)
    db.commit()
    db.refresh(item)
    return {"id": item.id, "title": item.title, "detail": item.detail, "type": item.activity_type, "created_at": item.created_at}

@router.get("/activity")
def list_activity(limit: int = 100, db: Session = Depends(get_db), student: Student = Depends(get_current_student)):
    rows = db.scalars(select(PreparationActivity).where(PreparationActivity.student_id == student.id).order_by(desc(PreparationActivity.created_at), desc(PreparationActivity.id)).limit(max(1, min(limit, 250)))).all()
    timeline = DoublyLinkedActivityList()
    for row in reversed(rows):
        timeline.append({"id": row.id, "title": row.title, "detail": row.detail, "type": row.activity_type, "date": row.created_at.isoformat()})
    # Return newest first; reverse traversal exercises the DLL's previous links.
    return timeline.backward()
