from datetime import datetime, timezone
from typing import Literal
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import or_
from sqlalchemy.orm import Session
from app.auth.dependencies import get_current_student
from app.database.session import get_db
from app.models.connection import ConnectionRequest
from app.models.interview import MockInterview, InterviewFeedback
from app.models.student import Student
from app.notifications import notify
from app.dsa.interview_btree import InterviewBTree

router = APIRouter(prefix="/interviews", tags=["Mock Interviews"])

class InterviewCreate(BaseModel):
    partner_id: int
    title: str = Field(min_length=1, max_length=160)
    category: Literal["DSA", "Technical", "Development", "Aptitude", "HR"]
    scheduled_at: datetime
    duration_minutes: Literal[30, 45, 60, 90]

class FeedbackCreate(BaseModel):
    rating: int = Field(ge=1, le=5)
    comment: str = Field(default="", max_length=2000)

class PeerRead(BaseModel):
    id: int
    full_name: str

class FeedbackRead(BaseModel):
    rating: int
    comment: str

class InterviewRead(BaseModel):
    id: int
    peer_id: int
    peer: PeerRead
    title: str
    category: str
    scheduled_at: datetime
    duration_minutes: int
    status: str
    direction: Literal["incoming", "outgoing"]
    feedback: FeedbackRead | None = None


def _is_connected(db: Session, first: int, second: int) -> bool:
    return db.query(ConnectionRequest.id).filter(
        ConnectionRequest.status == "ACCEPTED",
        or_((ConnectionRequest.sender_id == first) & (ConnectionRequest.receiver_id == second),
            (ConnectionRequest.sender_id == second) & (ConnectionRequest.receiver_id == first)),
    ).first() is not None


def _visible_interviews(db: Session, student_id: int):
    return db.query(MockInterview).filter(or_(MockInterview.organizer_id == student_id, MockInterview.partner_id == student_id)).all()


def _build_index(rows):
    tree = InterviewBTree(minimum_degree=3)
    for row in rows:
        tree.insert(row.id)
    return tree


def _get_visible_interview(interview_id: int, student: Student, db: Session):
    rows = _visible_interviews(db, student.id)
    index = _build_index(rows)
    if index.search(interview_id) is None:
        raise HTTPException(status_code=404, detail="Interview not found.")
    return db.get(MockInterview, interview_id)


def _serialize(item: MockInterview, student: Student, db: Session):
    peer_id = item.partner_id if item.organizer_id == student.id else item.organizer_id
    peer = db.get(Student, peer_id)
    feedback = db.query(InterviewFeedback).filter_by(interview_id=item.id, student_id=student.id).first()
    return InterviewRead(
        id=item.id, peer_id=peer_id,
        peer=PeerRead(id=peer_id, full_name=peer.full_name if peer else "Student"),
        title=item.title, category=item.category, scheduled_at=item.scheduled_at,
        duration_minutes=item.duration_minutes, status=item.status,
        direction="outgoing" if item.organizer_id == student.id else "incoming",
        feedback=FeedbackRead(rating=feedback.rating, comment=feedback.comment) if feedback else None,
    )

@router.post("", response_model=InterviewRead, status_code=201)
def create_interview(payload: InterviewCreate, student: Student = Depends(get_current_student), db: Session = Depends(get_db)):
    if payload.partner_id == student.id:
        raise HTTPException(status_code=400, detail="You cannot schedule an interview with yourself.")
    partner = db.get(Student, payload.partner_id)
    if partner is None or not partner.is_active:
        raise HTTPException(status_code=404, detail="Student not found.")
    if not _is_connected(db, student.id, partner.id):
        raise HTTPException(status_code=403, detail="Mock interviews are only available with accepted connections.")
    if payload.scheduled_at.tzinfo is None:
        raise HTTPException(status_code=422, detail="scheduled_at must include a timezone.")
    if payload.scheduled_at <= datetime.now(timezone.utc):
        raise HTTPException(status_code=422, detail="Choose a future date and time.")
    item = MockInterview(organizer_id=student.id, partner_id=partner.id, title=payload.title.strip(), category=payload.category, scheduled_at=payload.scheduled_at, duration_minutes=payload.duration_minutes, status="PENDING")
    db.add(item); db.flush()
    notify(db, partner.id, "interview_invitation", "Mock interview invitation", f"{student.full_name} invited you to {item.title}.", "Mock interviews", student.id, item.id)
    db.commit(); db.refresh(item)
    return _serialize(item, student, db)

@router.get("", response_model=list[InterviewRead])
def list_interviews(student: Student = Depends(get_current_student), db: Session = Depends(get_db)):
    rows = _visible_interviews(db, student.id)
    tree = _build_index(rows)
    by_id = {row.id: row for row in rows}
    return [_serialize(by_id[key], student, db) for key in tree.traverse()]

@router.post("/{interview_id}/accept", response_model=InterviewRead)
def accept_interview(interview_id: int, student: Student = Depends(get_current_student), db: Session = Depends(get_db)):
    item = _get_visible_interview(interview_id, student, db)
    if item.partner_id != student.id or item.status != "PENDING":
        raise HTTPException(status_code=409, detail="This invitation cannot be accepted.")
    if not _is_connected(db, item.organizer_id, item.partner_id):
        raise HTTPException(status_code=403, detail="You must still be connected to accept this invitation.")
    item.status = "SCHEDULED"; item.updated_at = datetime.now(timezone.utc)
    notify(db, item.organizer_id, "interview_accepted", "Interview invitation accepted", f"{student.full_name} accepted {item.title}.", "Mock interviews", student.id, item.id)
    db.commit(); db.refresh(item)
    return _serialize(item, student, db)

@router.post("/{interview_id}/decline", response_model=InterviewRead)
def decline_interview(interview_id: int, student: Student = Depends(get_current_student), db: Session = Depends(get_db)):
    item = _get_visible_interview(interview_id, student, db)
    if item.partner_id != student.id or item.status != "PENDING":
        raise HTTPException(status_code=409, detail="This invitation cannot be declined.")
    item.status = "DECLINED"; item.updated_at = datetime.now(timezone.utc)
    notify(db, item.organizer_id, "interview_declined", "Interview invitation declined", f"{student.full_name} declined {item.title}.", "Mock interviews", student.id, item.id)
    db.commit(); db.refresh(item)
    return _serialize(item, student, db)

@router.post("/{interview_id}/cancel", response_model=InterviewRead)
def cancel_interview(interview_id: int, student: Student = Depends(get_current_student), db: Session = Depends(get_db)):
    item = _get_visible_interview(interview_id, student, db)
    if student.id not in (item.organizer_id, item.partner_id) or item.status not in ("PENDING", "SCHEDULED"):
        raise HTTPException(status_code=409, detail="This interview cannot be cancelled.")
    item.status = "CANCELLED"; item.updated_at = datetime.now(timezone.utc)
    recipient_id = item.partner_id if student.id == item.organizer_id else item.organizer_id
    notify(db, recipient_id, "interview_cancelled", "Mock interview cancelled", f"{student.full_name} cancelled {item.title}.", "Mock interviews", student.id, item.id)
    db.commit(); db.refresh(item)
    return _serialize(item, student, db)

@router.post("/{interview_id}/complete", response_model=InterviewRead)
def complete_interview(interview_id: int, student: Student = Depends(get_current_student), db: Session = Depends(get_db)):
    item = _get_visible_interview(interview_id, student, db)
    if student.id not in (item.organizer_id, item.partner_id) or item.status != "SCHEDULED":
        raise HTTPException(status_code=409, detail="Only scheduled interviews can be marked completed.")
    item.status = "COMPLETED"; item.updated_at = datetime.now(timezone.utc)
    recipient_id = item.partner_id if student.id == item.organizer_id else item.organizer_id
    notify(db, recipient_id, "interview_completed", "Mock interview completed", f"{student.full_name} marked {item.title} as completed.", "Mock interviews", student.id, item.id)
    db.commit(); db.refresh(item)
    return _serialize(item, student, db)

@router.put("/{interview_id}/feedback", response_model=FeedbackRead)
def save_feedback(interview_id: int, payload: FeedbackCreate, student: Student = Depends(get_current_student), db: Session = Depends(get_db)):
    item = _get_visible_interview(interview_id, student, db)
    if item.status != "COMPLETED":
        raise HTTPException(status_code=409, detail="Feedback is available after an interview is completed.")
    feedback = db.query(InterviewFeedback).filter_by(interview_id=item.id, student_id=student.id).first()
    if feedback is None:
        feedback = InterviewFeedback(interview_id=item.id, student_id=student.id, rating=payload.rating, comment=payload.comment.strip())
        db.add(feedback)
    else:
        feedback.rating = payload.rating; feedback.comment = payload.comment.strip(); feedback.updated_at = datetime.now(timezone.utc)
    recipient_id = item.partner_id if student.id == item.organizer_id else item.organizer_id
    notify(db, recipient_id, "interview_feedback", "New interview feedback", f"{student.full_name} submitted feedback for {item.title}.", "Mock interviews", student.id, item.id)
    db.commit(); db.refresh(feedback)
    return FeedbackRead(rating=feedback.rating, comment=feedback.comment)
