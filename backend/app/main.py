from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import inspect, text
from app.core.config import settings
from app.database.session import engine
from app.database.base import Base
from app.models import student  # noqa: F401
from app.models import profile as profile_model  # noqa: F401
from app.models import connection as connection_model  # noqa: F401
from app.models import study_circle as study_circle_model  # noqa: F401
from app.models import preparation as preparation_model  # noqa: F401
from app.models import interview as interview_model  # noqa: F401
from app.models import notification as notification_model  # noqa: F401
from app.routers.health import router as health_router
from app.routers.students import router as students_router
from app.routers.profile import router as profile_router
from app.routers.auth import router as auth_router
from app.routers.connections import router as connections_router
from app.routers.study_circles import router as study_circles_router
from app.routers.preparation import router as preparation_router
from app.routers.interview_practice import router as interview_practice_router
from app.routers.interviews import router as interviews_router
from app.routers.notifications import router as notifications_router

app = FastAPI(
    title=settings.app_name,
    version="0.2.0",
    description="Backend API for PeerPrep, a peer-learning and placement preparation platform.",
)
# The deployed demo uses bearer-token authentication (not cookie sessions),
# so wildcard origins are safe for this public demo API. Local development
# remains restricted to the configured frontend origin.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"] if settings.app_env == "production" else [settings.frontend_origin],
    allow_credentials=settings.app_env != "production",
    allow_methods=["*"],
    allow_headers=["*"],
)

# Create missing tables, then add the nullable ownership column to existing
# Phase 1/3 SQLite databases without deleting existing profile information.
Base.metadata.create_all(bind=engine)
with engine.begin() as connection:
    columns = {column["name"] for column in inspect(connection).get_columns("student_profiles")} if inspect(connection).has_table("student_profiles") else set()
    if columns and "student_id" not in columns:
        connection.execute(text("ALTER TABLE student_profiles ADD COLUMN student_id INTEGER REFERENCES students(id)"))
    if columns or inspect(connection).has_table("student_profiles"):
        connection.execute(text("CREATE UNIQUE INDEX IF NOT EXISTS ix_student_profiles_student_id ON student_profiles (student_id)"))

# Restore the four standard student accounts and their profiles whenever the
# backend starts. This is additive and does not delete or reset other students.
from app.seed_accounts import seed_accounts_on_startup
seed_accounts_on_startup()

app.include_router(health_router, prefix="/api")
app.include_router(auth_router, prefix="/api")
app.include_router(students_router, prefix="/api")
app.include_router(profile_router, prefix="/api")
app.include_router(connections_router, prefix="/api")
app.include_router(study_circles_router, prefix="/api")
app.include_router(preparation_router, prefix="/api")
app.include_router(interview_practice_router, prefix="/api")
app.include_router(interviews_router, prefix="/api")
app.include_router(notifications_router, prefix="/api")

@app.get("/", tags=["Root"])
def root():
    return {"message": "PeerPrep API is running", "docs": "/docs"}
