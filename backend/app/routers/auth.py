from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, ConfigDict, EmailStr, Field
from sqlalchemy.orm import Session
from app.auth.security import hash_password, verify_password, create_access_token
from app.database.session import get_db
from app.models.student import Student
from app.auth.dependencies import get_current_student

router = APIRouter(prefix="/auth", tags=["Authentication"])

class RegisterPayload(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    university: str | None = Field(default=None, max_length=160)
    course: str | None = Field(default=None, max_length=120)

class LoginPayload(BaseModel):
    email: EmailStr
    password: str

class StudentPublic(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    full_name: str
    email: EmailStr
    university: str | None = None
    course: str | None = None

class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    student: StudentPublic

@router.post("/register", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
def register(payload: RegisterPayload, db: Session = Depends(get_db)):
    email = str(payload.email).lower()
    if db.query(Student).filter(Student.email == email).first():
        raise HTTPException(status_code=409, detail="An account with this email already exists.")
    student = Student(
        email=email,
        password_hash=hash_password(payload.password),
        full_name=payload.full_name.strip(),
        university=payload.university,
        course=payload.course,
    )
    db.add(student)
    db.commit()
    db.refresh(student)
    return AuthResponse(access_token=create_access_token(student.id), student=student)

@router.post("/login", response_model=AuthResponse)
def login(payload: LoginPayload, db: Session = Depends(get_db)):
    student = db.query(Student).filter(Student.email == str(payload.email).lower()).first()
    if student is None or not verify_password(payload.password, student.password_hash):
        raise HTTPException(status_code=401, detail="Email or password is incorrect.")
    if not student.is_active:
        raise HTTPException(status_code=403, detail="This account is currently inactive.")
    return AuthResponse(access_token=create_access_token(student.id), student=student)

@router.get("/me", response_model=StudentPublic)
def me(student: Student = Depends(get_current_student)):
    return student
