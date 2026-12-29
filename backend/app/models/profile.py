from sqlalchemy import Integer, String, Text, JSON, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column
from app.database.base import Base

class StudentProfile(Base):
    __tablename__ = "student_profiles"
    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    student_id: Mapped[int | None] = mapped_column(ForeignKey("students.id"), unique=True, nullable=True, index=True)
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    headline: Mapped[str] = mapped_column(String(240), default="", nullable=False)
    college: Mapped[str] = mapped_column(String(160), default="", nullable=False)
    course: Mapped[str] = mapped_column(String(160), default="", nullable=False)
    year: Mapped[str] = mapped_column(String(80), default="", nullable=False)
    location: Mapped[str] = mapped_column(String(160), default="", nullable=False)
    about: Mapped[str] = mapped_column(Text, default="", nullable=False)
    strengths: Mapped[list] = mapped_column(JSON, default=list, nullable=False)
    learning: Mapped[list] = mapped_column(JSON, default=list, nullable=False)
    interests: Mapped[list] = mapped_column(JSON, default=list, nullable=False)
    availability: Mapped[str] = mapped_column(String(120), default="", nullable=False)
    partnerPreference: Mapped[str] = mapped_column(String(120), default="", nullable=False)
