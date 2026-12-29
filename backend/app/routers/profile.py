from fastapi import APIRouter, Depends
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy.orm import Session
from app.auth.dependencies import get_current_student
from app.database.session import get_db
from app.models.profile import StudentProfile
from app.models.student import Student

router = APIRouter(prefix="/profile", tags=["Profile"])

class ProfilePayload(BaseModel):
    model_config = ConfigDict(extra="forbid", from_attributes=True)
    name: str = Field(min_length=1, max_length=120)
    headline: str = Field(default="", max_length=240)
    college: str = Field(default="", max_length=160)
    course: str = Field(default="", max_length=160)
    year: str = Field(default="", max_length=80)
    location: str = Field(default="", max_length=160)
    about: str = Field(default="")
    strengths: list[str] = Field(default_factory=list)
    learning: list[str] = Field(default_factory=list)
    interests: list[str] = Field(default_factory=list)
    availability: str = Field(default="", max_length=120)
    partnerPreference: str = Field(default="", max_length=120)


def profile_for(student: Student, db: Session) -> StudentProfile:
    profile = (
        db.query(StudentProfile)
        .filter(StudentProfile.student_id == student.id)
        .first()
    )

    if profile is None:
        profile = StudentProfile(
            student_id=student.id,
            name=student.full_name,
            headline="",
            college=student.university or "",
            course=student.course or "",
            year="",
            location="",
            about="",
            strengths=[],
            learning=[],
            interests=[],
            availability="",
            partnerPreference="",
        )
        db.add(profile)
        db.commit()
        db.refresh(profile)

    return profile


@router.get("", response_model=ProfilePayload)
def get_profile(student: Student = Depends(get_current_student), db: Session = Depends(get_db)):
    return profile_for(student, db)

@router.put("", response_model=ProfilePayload)
def save_profile(payload: ProfilePayload, student: Student = Depends(get_current_student), db: Session = Depends(get_db)):
    profile = profile_for(student, db)
    for key, value in payload.model_dump().items():
        setattr(profile, key, value)
    db.commit()
    db.refresh(profile)
    return profile
