from typing import Literal
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from app.auth.dependencies import get_current_student
from app.models.student import Student
from app.dsa.interview_decision_tree import InterviewReadinessTree

router = APIRouter(prefix="/interviews/practice-path", tags=["Interview Preparation"])

class DecisionAnswer(BaseModel):
    node_id: str
    answer: Literal["yes", "no"]

@router.get("")
def start_practice_path(student: Student = Depends(get_current_student)):
    """Return the first decision in the DSA readiness pathway."""
    return InterviewReadinessTree().start()

@router.post("/answer")
def answer_practice_path(
    payload: DecisionAnswer,
    student: Student = Depends(get_current_student),
):
    """Traverse the binary tree using the student's yes/no answer."""
    try:
        return InterviewReadinessTree().answer(payload.node_id, payload.answer == "yes")
    except ValueError as error:
        raise HTTPException(status_code=422, detail=str(error)) from error
