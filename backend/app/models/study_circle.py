from datetime import datetime, timezone
from sqlalchemy import DateTime, ForeignKey, Integer, String, Text, CheckConstraint, UniqueConstraint, Index
from sqlalchemy.orm import Mapped, mapped_column
from app.database.base import Base


class StudyCircle(Base):
    __tablename__ = "study_circles"
    __table_args__ = (
        CheckConstraint("privacy IN ('PUBLIC', 'PRIVATE')", name="ck_circle_privacy"),
        CheckConstraint("capacity BETWEEN 2 AND 50", name="ck_circle_capacity"),
        Index("ix_study_circles_creator", "creator_id"),
    )
    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    creator_id: Mapped[int] = mapped_column(ForeignKey("students.id", ondelete="CASCADE"), nullable=False)
    name: Mapped[str] = mapped_column(String(60), nullable=False)
    topic: Mapped[str] = mapped_column(String(60), nullable=False)
    description: Mapped[str] = mapped_column(String(220), default="", nullable=False)
    privacy: Mapped[str] = mapped_column(String(10), default="PUBLIC", nullable=False)
    capacity: Mapped[int] = mapped_column(Integer, default=10, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False)


class CircleMembership(Base):
    __tablename__ = "circle_memberships"
    __table_args__ = (UniqueConstraint("circle_id", "student_id", name="uq_circle_member"),)
    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    circle_id: Mapped[int] = mapped_column(ForeignKey("study_circles.id", ondelete="CASCADE"), nullable=False, index=True)
    student_id: Mapped[int] = mapped_column(ForeignKey("students.id", ondelete="CASCADE"), nullable=False, index=True)
    joined_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False)


class CircleJoinRequest(Base):
    __tablename__ = "circle_join_requests"
    __table_args__ = (
        UniqueConstraint("circle_id", "student_id", name="uq_circle_join_request"),
        CheckConstraint("status IN ('PENDING', 'APPROVED', 'REJECTED', 'CANCELLED')", name="ck_circle_request_status"),
    )
    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    circle_id: Mapped[int] = mapped_column(ForeignKey("study_circles.id", ondelete="CASCADE"), nullable=False, index=True)
    student_id: Mapped[int] = mapped_column(ForeignKey("students.id", ondelete="CASCADE"), nullable=False, index=True)
    status: Mapped[str] = mapped_column(String(12), default="PENDING", nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False)


class CircleSession(Base):
    __tablename__ = "circle_sessions"
    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    circle_id: Mapped[int] = mapped_column(ForeignKey("study_circles.id", ondelete="CASCADE"), nullable=False, index=True)
    title: Mapped[str] = mapped_column(String(120), nullable=False)
    session_date: Mapped[str] = mapped_column(String(10), nullable=False)
    session_time: Mapped[str] = mapped_column(String(5), nullable=False)
    duration_minutes: Mapped[int] = mapped_column(Integer, default=60, nullable=False)
    completed: Mapped[bool] = mapped_column(default=False, nullable=False)
    completed_at: Mapped[str | None] = mapped_column(String(10), nullable=True)
