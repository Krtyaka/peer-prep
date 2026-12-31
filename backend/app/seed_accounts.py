"""Idempotently seed the four standard PeerPrep student accounts."""
from sqlalchemy.orm import Session

from app.auth.security import hash_password
from app.database.session import SessionLocal
from app.models.student import Student
from app.models.profile import StudentProfile


# These are ordinary student accounts in the application. Keep credentials here
# on the backend only; never expose them through the frontend or API responses.
# Startup re-applies the known password hashes so the owner can always log in.
STUDENT_ACCOUNTS = [
    {
        "email": "aarav.sharma@peerprep.app",
        "password": "Aarav@PeerPrep27",
        "name": "Aarav Sharma",
        "university": "Panjab University",
        "course": "MCA",
        "headline": "Full-Stack Developer | Exploring Java Backend",
        "year": "2027",
        "location": "Chandigarh",
        "about": "Full-stack developer interested in building practical products. Happy to exchange frontend and Java backend knowledge and practise placement-focused DSA.",
        "strengths": ["React", "JavaScript", "HTML", "CSS", "Node.js", "Tailwind CSS"],
        "learning": ["Java", "Spring Boot", "DSA"],
        "interests": ["SDE", "Full-Stack Development", "Technical Interviews"],
        "availability": "Evenings",
        "partnerPreference": "Skill Exchange",
    },
    {
        "email": "riya.verma@peerprep.app",
        "password": "Riya@PeerPrep27",
        "name": "Riya Verma",
        "university": "Panjab University",
        "course": "MCA",
        "headline": "Java Developer | DSA Enthusiast",
        "year": "2027",
        "location": "Chandigarh",
        "about": "Focused on Java, object-oriented programming and data structures. Looking to strengthen backend development while helping peers with Java and problem solving.",
        "strengths": ["Java", "OOP", "DSA", "SQL"],
        "learning": ["React", "Node.js", "MongoDB"],
        "interests": ["SDE", "Backend Development", "Problem Solving"],
        "availability": "Evenings",
        "partnerPreference": "Skill Exchange",
    },
    {
        "email": "kabir.malhotra@peerprep.app",
        "password": "Kabir@PeerPrep27",
        "name": "Kabir Malhotra",
        "university": "Panjab University",
        "course": "MCA",
        "headline": "AI/ML Learner | Python Developer",
        "year": "2027",
        "location": "Chandigarh",
        "about": "Interested in applied machine learning and data-driven projects. Preparing for software roles and looking for consistent placement preparation partners.",
        "strengths": ["Python", "Machine Learning", "NumPy", "Pandas", "SQL"],
        "learning": ["Java", "DSA", "Backend Development", "React"],
        "interests": ["AI/ML", "SDE", "Data Science"],
        "availability": "Afternoons",
        "partnerPreference": "Preparation Partners",
    },
    {
        "email": "mehak.gupta@peerprep.app",
        "password": "Mehak@PeerPrep27",
        "name": "Mehak Gupta",
        "university": "Panjab University",
        "course": "MCA",
        "headline": "Frontend Developer | UI/UX Enthusiast",
        "year": "2027",
        "location": "Chandigarh",
        "about": "Enjoys creating clean, accessible interfaces and thoughtful user experiences. Currently improving React and backend fundamentals through collaborative learning.",
        "strengths": ["HTML", "CSS", "JavaScript", "Figma"],
        "learning": ["React", "Python", "MongoDB", "Backend Development"],
        "interests": ["Frontend Development", "UI/UX", "Product Design"],
        "availability": "Evenings",
        "partnerPreference": "Skill Exchange",
    },
]


def seed_student_accounts(db: Session) -> None:
    for item in STUDENT_ACCOUNTS:
        student = db.query(Student).filter(Student.email == item["email"]).first()
        if student is None:
            student = Student(
                email=item["email"],
                full_name=item["name"],
                university=item["university"],
                course=item["course"],
                password_hash=hash_password(item["password"]),
                is_active=True,
            )
            db.add(student)
            db.flush()
        else:
            # Keep these accounts available and their owner-known credentials stable.
            student.password_hash = hash_password(item["password"])
            student.is_active = True
            student.full_name = item["name"]
            student.university = item["university"]
            student.course = item["course"]

        profile = db.query(StudentProfile).filter(
            StudentProfile.student_id == student.id
        ).first()
        if profile is None:
            db.add(StudentProfile(
                student_id=student.id,
                name=item["name"],
                headline=item["headline"],
                college=item["university"],
                course=item["course"],
                year=item["year"],
                location=item["location"],
                about=item["about"],
                strengths=item["strengths"],
                learning=item["learning"],
                interests=item["interests"],
                availability=item["availability"],
                partnerPreference=item["partnerPreference"],
            ))
    db.commit()


def seed_accounts_on_startup() -> None:
    db = SessionLocal()
    try:
        seed_student_accounts(db)
    finally:
        db.close()
