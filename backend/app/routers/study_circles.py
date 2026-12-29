from datetime import date, datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import select, delete
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.auth.dependencies import get_current_student
from app.models.student import Student
from app.models.study_circle import StudyCircle, CircleMembership, CircleJoinRequest, CircleSession
from app.notifications import notify

router = APIRouter(prefix="/study-circles", tags=["Study Circles"])


class CircleCreate(BaseModel):
    name: str = Field(min_length=2, max_length=60)
    topic: str = Field(min_length=2, max_length=60)
    description: str = Field(default="", max_length=220)
    privacy: str = "public"
    capacity: int = Field(default=10, ge=2, le=50)


class SessionCreate(BaseModel):
    title: str = Field(min_length=2, max_length=120)
    date: str
    time: str
    duration: int = Field(default=60, ge=15, le=240)


def require_circle(db: Session, circle_id: int):
    circle = db.get(StudyCircle, circle_id)
    if not circle:
        raise HTTPException(404, "Study circle not found.")
    return circle


def is_member(db: Session, circle_id: int, student_id: int):
    return db.scalar(
        select(CircleMembership).where(
            CircleMembership.circle_id == circle_id,
            CircleMembership.student_id == student_id,
        )
    ) is not None


def require_admin(circle: StudyCircle, student: Student):
    if circle.creator_id != student.id:
        raise HTTPException(403, "Only the circle creator can perform this action.")


def serialize(db: Session, circle: StudyCircle, me: Student):
    is_creator = circle.creator_id == me.id
    member = is_member(db, circle.id, me.id)
    is_private_nonmember = circle.privacy.upper() == "PRIVATE" and not member

    memberships = db.scalars(
        select(CircleMembership).where(CircleMembership.circle_id == circle.id)
    ).all() if not is_private_nonmember else []

    requests = db.scalars(
        select(CircleJoinRequest).where(
            CircleJoinRequest.circle_id == circle.id,
            CircleJoinRequest.status == "PENDING",
        )
    ).all() if is_creator else []

    # A private-circle applicant may see only their own pending request status.
    my_request = None
    if is_private_nonmember and not is_creator:
        my_request = db.scalar(
            select(CircleJoinRequest).where(
                CircleJoinRequest.circle_id == circle.id,
                CircleJoinRequest.student_id == me.id,
                CircleJoinRequest.status == "PENDING",
            )
        )

    sessions = db.scalars(
        select(CircleSession)
        .where(CircleSession.circle_id == circle.id)
        .order_by(CircleSession.session_date, CircleSession.session_time)
    ).all() if member else []

    members = []
    for membership in memberships:
        person = db.get(Student, membership.student_id)
        if person:
            members.append({"id": person.id, "name": person.full_name})

    pending = []
    for request in requests:
        person = db.get(Student, request.student_id)
        if person:
            pending.append({"id": request.id, "studentId": person.id, "name": person.full_name})

    creator = db.get(Student, circle.creator_id)
    return {
        "id": circle.id,
        "name": circle.name,
        "topic": circle.topic,
        "description": circle.description,
        "privacy": circle.privacy.lower(),
        "capacity": circle.capacity,
        "creatorId": circle.creator_id,
        "creator": "you" if is_creator else (creator.full_name if creator else "Student"),
        "members": ["you" if m["id"] == me.id else m["name"] for m in members],
        "requests": ["you" if r["studentId"] == me.id else r["name"] for r in pending],
        "requestRecords": [
            {**r, "name": "you" if r["studentId"] == me.id else r["name"]}
            for r in pending
        ],
        "sessions": [
            {
                "id": s.id,
                "title": s.title,
                "date": s.session_date,
                "time": s.session_time,
                "duration": s.duration_minutes,
                "completed": s.completed,
                "completedAt": s.completed_at,
            }
            for s in sessions
        ],
        "isMember": member,
        "myRequestPending": my_request is not None,
    }


@router.get("")
def list_circles(db: Session = Depends(get_db), student: Student = Depends(get_current_student)):
    circles = db.scalars(select(StudyCircle).order_by(StudyCircle.created_at.desc())).all()
    return [serialize(db, circle, student) for circle in circles]


@router.post("", status_code=201)
def create_circle(
    payload: CircleCreate,
    db: Session = Depends(get_db),
    student: Student = Depends(get_current_student),
):
    privacy = payload.privacy.upper()
    if privacy not in {"PUBLIC", "PRIVATE"}:
        raise HTTPException(422, "Privacy must be public or private.")

    circle = StudyCircle(
        creator_id=student.id,
        name=payload.name.strip(),
        topic=payload.topic.strip(),
        description=payload.description.strip(),
        privacy=privacy,
        capacity=payload.capacity,
    )
    try:
        db.add(circle)
        db.flush()

        # SQLite may reuse a deleted row's integer primary key. If foreign-key
        # cascades were not enabled on the connection that deleted the old
        # circle, its child rows can remain and collide with this new circle.
        # The ID is newly allocated and no circle with it existed before this
        # transaction, so any child rows for it are orphans from an older row.
        db.execute(delete(CircleMembership).where(CircleMembership.circle_id == circle.id))
        db.execute(delete(CircleJoinRequest).where(CircleJoinRequest.circle_id == circle.id))
        db.execute(delete(CircleSession).where(CircleSession.circle_id == circle.id))

        db.add(CircleMembership(circle_id=circle.id, student_id=student.id))
        db.commit()
        db.refresh(circle)
    except Exception:
        db.rollback()
        raise

    return serialize(db, circle, student)


@router.put("/{circle_id}")
def update_circle(circle_id: int, payload: CircleCreate, db: Session = Depends(get_db), student: Student = Depends(get_current_student)):
    circle = require_circle(db, circle_id)
    require_admin(circle, student)
    member_count = len(db.scalars(select(CircleMembership).where(CircleMembership.circle_id == circle_id)).all())
    if payload.capacity < member_count:
        raise HTTPException(409, "Capacity cannot be lower than the current member count.")
    if payload.privacy.lower() not in {"public", "private"}:
        raise HTTPException(422, "Invalid privacy setting.")
    circle.name = payload.name.strip()
    circle.topic = payload.topic.strip()
    circle.description = payload.description.strip()
    circle.privacy = payload.privacy.upper()
    circle.capacity = payload.capacity
    db.commit()
    db.refresh(circle)
    return serialize(db, circle, student)


@router.delete("/{circle_id}")
def delete_circle(circle_id: int, db: Session = Depends(get_db), student: Student = Depends(get_current_student)):
    circle = require_circle(db, circle_id)
    require_admin(circle, student)
    # Explicitly remove children so stale rows cannot survive if SQLite FK
    # enforcement is disabled on an existing local database connection.
    db.execute(delete(CircleMembership).where(CircleMembership.circle_id == circle_id))
    db.execute(delete(CircleJoinRequest).where(CircleJoinRequest.circle_id == circle_id))
    db.execute(delete(CircleSession).where(CircleSession.circle_id == circle_id))
    db.delete(circle)
    db.commit()
    return {"message": "Study circle deleted."}


@router.post("/{circle_id}/join")
def join_circle(circle_id: int, db: Session = Depends(get_db), student: Student = Depends(get_current_student)):
    circle = require_circle(db, circle_id)
    if circle.privacy.upper() != "PUBLIC":
        raise HTTPException(403, "Private circles require an invitation request.")
    if is_member(db, circle_id, student.id):
        return serialize(db, circle, student)
    count = len(db.scalars(select(CircleMembership).where(CircleMembership.circle_id == circle_id)).all())
    if count >= circle.capacity:
        raise HTTPException(409, "This circle is full.")
    db.add(CircleMembership(circle_id=circle_id, student_id=student.id))
    db.commit()
    return serialize(db, circle, student)


@router.post("/{circle_id}/requests")
def request_join(circle_id: int, db: Session = Depends(get_db), student: Student = Depends(get_current_student)):
    circle = require_circle(db, circle_id)
    if circle.privacy.upper() != "PRIVATE":
        raise HTTPException(400, "Public circles can be joined directly.")
    if is_member(db, circle_id, student.id):
        raise HTTPException(409, "You are already a member.")
    # The database enforces one request row per (circle_id, student_id),
    # regardless of status. Reuse that row when a previous request was
    # rejected or cancelled instead of inserting a second row.
    existing = db.scalar(
        select(CircleJoinRequest).where(
            CircleJoinRequest.circle_id == circle_id,
            CircleJoinRequest.student_id == student.id,
        )
    )
    if existing and existing.status == "PENDING":
        raise HTTPException(409, "Your membership request is already pending.")

    count = len(
        db.scalars(
            select(CircleMembership).where(CircleMembership.circle_id == circle_id)
        ).all()
    )
    if count >= circle.capacity:
        raise HTTPException(409, "This circle is full.")

    if existing:
        existing.status = "PENDING"
        existing.created_at = datetime.now(timezone.utc)
    else:
        existing = CircleJoinRequest(
            circle_id=circle_id,
            student_id=student.id,
            status="PENDING",
        )
        db.add(existing)

    try:
        db.commit()
    except Exception:
        db.rollback()
        raise

    notify(
        db,
        circle.creator_id,
        "circle_join_request",
        "Study circle join request",
        f"{student.full_name} requested to join {circle.name}.",
        "Study circles",
        student.id,
        existing.id,
    )
    # The join request was committed above; persist the owner's notification too.
    db.commit()
    return serialize(db, circle, student)

@router.delete("/{circle_id}/requests/me")
def cancel_request(circle_id: int, db: Session = Depends(get_db), student: Student = Depends(get_current_student)):
    request = db.scalar(
        select(CircleJoinRequest).where(
            CircleJoinRequest.circle_id == circle_id,
            CircleJoinRequest.student_id == student.id,
            CircleJoinRequest.status == "PENDING",
        )
    )
    if not request:
        raise HTTPException(404, "Pending membership request not found.")
    request.status = "CANCELLED"
    db.commit()
    return {"message": "Request cancelled."}


@router.post("/{circle_id}/requests/{request_id}/approve")
def approve_request(circle_id: int, request_id: int, db: Session = Depends(get_db), student: Student = Depends(get_current_student)):
    circle = require_circle(db, circle_id)
    require_admin(circle, student)
    request = db.scalar(
        select(CircleJoinRequest).where(
            CircleJoinRequest.id == request_id,
            CircleJoinRequest.circle_id == circle_id,
            CircleJoinRequest.status == "PENDING",
        )
    )
    if not request:
        raise HTTPException(404, "Pending request not found.")
    count = len(db.scalars(select(CircleMembership).where(CircleMembership.circle_id == circle_id)).all())
    if count >= circle.capacity:
        raise HTTPException(409, "This circle is full.")
    if not is_member(db, circle_id, request.student_id):
        db.add(CircleMembership(circle_id=circle_id, student_id=request.student_id))
    request.status = "APPROVED"
    notify(db, request.student_id, "circle_request_approved", "Membership request approved", f"Your request to join {circle.name} was approved.", "Study circles", student.id, request.id)
    db.commit()
    return serialize(db, circle, student)


@router.post("/{circle_id}/requests/{request_id}/reject")
def reject_request(circle_id: int, request_id: int, db: Session = Depends(get_db), student: Student = Depends(get_current_student)):
    circle = require_circle(db, circle_id)
    require_admin(circle, student)
    request = db.scalar(
        select(CircleJoinRequest).where(
            CircleJoinRequest.id == request_id,
            CircleJoinRequest.circle_id == circle_id,
            CircleJoinRequest.status == "PENDING",
        )
    )
    if not request:
        raise HTTPException(404, "Pending request not found.")
    request.status = "REJECTED"
    notify(db, request.student_id, "circle_request_rejected", "Membership request declined", f"Your request to join {circle.name} was declined.", "Study circles", student.id, request.id)
    db.commit()
    return serialize(db, circle, student)


@router.post("/{circle_id}/leave")
def leave_circle(circle_id: int, db: Session = Depends(get_db), student: Student = Depends(get_current_student)):
    circle = require_circle(db, circle_id)
    membership = db.scalar(
        select(CircleMembership).where(
            CircleMembership.circle_id == circle_id,
            CircleMembership.student_id == student.id,
        )
    )
    if not membership:
        raise HTTPException(404, "You are not a member of this circle.")
    if circle.creator_id == student.id:
        others = db.scalars(
            select(CircleMembership)
            .where(CircleMembership.circle_id == circle_id, CircleMembership.student_id != student.id)
            .order_by(CircleMembership.joined_at)
        ).all()
        if not others:
            db.execute(delete(CircleMembership).where(CircleMembership.circle_id == circle_id))
            db.execute(delete(CircleJoinRequest).where(CircleJoinRequest.circle_id == circle_id))
            db.execute(delete(CircleSession).where(CircleSession.circle_id == circle_id))
            db.delete(circle)
            db.commit()
            return {"message": "Empty circle deleted."}
        circle.creator_id = others[0].student_id
    db.delete(membership)
    db.commit()
    return {"message": "You left the circle."}


@router.post("/{circle_id}/sessions", status_code=201)
def add_session(circle_id: int, payload: SessionCreate, db: Session = Depends(get_db), student: Student = Depends(get_current_student)):
    circle = require_circle(db, circle_id)
    require_admin(circle, student)
    try:
        date.fromisoformat(payload.date)
    except ValueError:
        raise HTTPException(422, "Session date must use YYYY-MM-DD.")
    item = CircleSession(
        circle_id=circle_id,
        title=payload.title.strip(),
        session_date=payload.date,
        session_time=payload.time,
        duration_minutes=payload.duration,
    )
    db.add(item)
    db.flush()
    member_ids = db.scalars(select(CircleMembership.student_id).where(CircleMembership.circle_id == circle_id)).all()
    for member_id in member_ids:
        notify(db, member_id, "circle_session_created", "New study session", f"{payload.title} was scheduled in {circle.name}.", "Study circles", student.id, item.id)
    db.commit()
    db.refresh(item)
    return {"id": item.id}


@router.post("/{circle_id}/sessions/{session_id}/complete")
def complete_session(circle_id: int, session_id: int, db: Session = Depends(get_db), student: Student = Depends(get_current_student)):
    circle = require_circle(db, circle_id)
    require_admin(circle, student)
    item = db.scalar(
        select(CircleSession).where(
            CircleSession.id == session_id,
            CircleSession.circle_id == circle_id,
        )
    )
    if not item:
        raise HTTPException(404, "Session not found.")
    item.completed = True
    item.completed_at = date.today().isoformat()
    member_ids = db.scalars(select(CircleMembership.student_id).where(CircleMembership.circle_id == circle_id)).all()
    for member_id in member_ids:
        notify(db, member_id, "circle_session_completed", "Study session completed", f"{item.title} in {circle.name} was marked complete.", "Study circles", student.id, item.id)
    db.commit()
    return {"message": "Session completed."}
