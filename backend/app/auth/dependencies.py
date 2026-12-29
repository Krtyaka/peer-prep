import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from app.auth.security import JWT_SECRET, JWT_ALGORITHM
from app.database.session import get_db
from app.models.student import Student

bearer = HTTPBearer(auto_error=False)

def get_current_student(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer),
    db: Session = Depends(get_db),
) -> Student:
    unauthorized = HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Please log in to continue.")
    if credentials is None:
        raise unauthorized
    try:
        payload = jwt.decode(credentials.credentials, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        student_id = int(payload.get("sub", ""))
    except (jwt.PyJWTError, ValueError, TypeError):
        raise unauthorized
    student = db.get(Student, student_id)
    if student is None or not student.is_active:
        raise unauthorized
    return student
