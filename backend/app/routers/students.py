from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, ConfigDict, EmailStr, Field
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.student import Student
from app.models.profile import StudentProfile
from app.auth.dependencies import get_current_student
from app.dsa.student_bst import StudentBST

router = APIRouter(prefix="/students", tags=["Students"])


class StudentRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    email: EmailStr
    full_name: str
    university: str | None
    course: str | None
    is_active: bool


class StudentDirectoryRead(BaseModel):
    """Public peer-directory fields; private account credentials are excluded."""
    id: int
    full_name: str
    university: str | None = None
    course: str | None = None
    profile_name: str | None = None
    headline: str = ""
    college: str = ""
    year: str = ""
    location: str = ""
    about: str = ""
    strengths: list[str] = Field(default_factory=list)
    learning: list[str] = Field(default_factory=list)
    interests: list[str] = Field(default_factory=list)
    availability: str = ""
    partnerPreference: str = ""


def directory_record(record: Student, profile: StudentProfile | None):
    return StudentDirectoryRead(
        id=record.id,
        full_name=record.full_name,
        university=record.university,
        course=record.course,
        profile_name=profile.name if profile else None,
        headline=profile.headline if profile else "",
        college=(profile.college if profile and profile.college else record.university or ""),
        year=profile.year if profile else "",
        location=profile.location if profile else "",
        about=profile.about if profile else "",
        strengths=profile.strengths if profile else [],
        learning=profile.learning if profile else [],
        interests=profile.interests if profile else [],
        availability=profile.availability if profile else "",
        partnerPreference=profile.partnerPreference if profile else "",
    )


@router.get("/me", response_model=StudentRead)
def current_student(student: Student = Depends(get_current_student)):
    return student


@router.get("", response_model=list[StudentDirectoryRead])
def list_students(db: Session = Depends(get_db), student: Student = Depends(get_current_student)):
    # Keep the BST as the app-level student index, then enrich its ordered
    # records with each student's public profile fields from SQLite.
    records = db.query(Student).filter(Student.is_active.is_(True)).all()
    student_index = StudentBST.from_records(records)
    ordered_students = student_index.inorder()
    profiles = db.query(StudentProfile).filter(StudentProfile.student_id.is_not(None)).all()
    profiles_by_student = {profile.student_id: profile for profile in profiles}
    return [directory_record(record, profiles_by_student.get(record.id)) for record in ordered_students]


@router.get("/{student_id}", response_model=StudentDirectoryRead)
def get_student_by_id(student_id: int, db: Session = Depends(get_db), current_student: Student = Depends(get_current_student)):
    records = db.query(Student).filter(Student.is_active.is_(True)).all()
    student_index = StudentBST.from_records(records)
    result = student_index.search(student_id)
    if result is None:
        raise HTTPException(status_code=404, detail="Student not found.")
    profile = db.query(StudentProfile).filter(StudentProfile.student_id == result.id).first()
    return directory_record(result, profile)
