
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, EmailStr
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models import User, Profile, College, Quiz, QuizAttempt
from app.utils.security import hash_password, verify_password
from app.core.auth import get_current_user
from app.core.config import (
    SECRET_KEY,
    ALGORITHM,
    ACCESS_TOKEN_EXPIRE_MINUTES,
)
from jose import jwt


router = APIRouter(prefix="/api/auth", tags=["Authentication"])


class RegisterRequest(BaseModel):
    name: str
    username: str
    email: EmailStr
    password: str
    college_id: int | None = None


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class UpdateProfileRequest(BaseModel):
    name: str
    username: str
    email: EmailStr


def create_access_token(user_id: int):
    expire = datetime.now(timezone.utc) + timedelta(
        minutes=ACCESS_TOKEN_EXPIRE_MINUTES
    )
    payload = {"sub": str(user_id), "exp": expire}
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


def serialize_user(user, db):
    profile = db.query(Profile).filter(
        Profile.user_id == user.id
    ).first()

    total_xp = profile.total_xp if profile else 0
    current_streak = profile.current_streak if profile else 0

    quizzes_played = db.query(QuizAttempt).filter(
        QuizAttempt.user_id == user.id
    ).count()

    recent_attempts = (
        db.query(QuizAttempt, Quiz.title)
        .join(Quiz, Quiz.id == QuizAttempt.quiz_id)
        .filter(QuizAttempt.user_id == user.id)
        .order_by(QuizAttempt.completed_at.desc())
        .limit(5)
        .all()
    )

    recent_activity = [
        {
            "attempt_id": attempt.id,
            "quiz_title": quiz_title,
            "score": attempt.score,
            "accuracy": attempt.accuracy,
            "correct_answers": attempt.correct_answers,
            "total_questions": attempt.total_questions,
            "completed_at": (
                attempt.completed_at.isoformat()
                if attempt.completed_at else None
            ),
        }
        for attempt, quiz_title in recent_attempts
    ]

    return {
        "id": user.id,
        "username": user.username,
        "email": user.email,
        "full_name": profile.full_name if profile else None,
        "college_id": user.college_id,
        "total_xp": total_xp,
        "current_streak": current_streak,
        "quizzes_played": quizzes_played,
        "level": max(1, total_xp // 100 + 1),
        "recent_activity": recent_activity,
    }


@router.post("/register")
def register(data: RegisterRequest, db: Session = Depends(get_db)):
    existing = db.query(User).filter(
        (User.email == data.email) |
        (User.username == data.username)
    ).first()

    if existing:
        raise HTTPException(
            status_code=409,
            detail="Email or username already exists"
        )

    if data.college_id and not db.get(College, data.college_id):
        raise HTTPException(
            status_code=404,
            detail="College not found"
        )

    user = User(
        username=data.username,
        email=data.email,
        hashed_password=hash_password(data.password),
        college_id=data.college_id,
    )

    db.add(user)
    db.flush()

    profile = Profile(
        user_id=user.id,
        full_name=data.name,
    )

    db.add(profile)
    db.commit()
    db.refresh(user)

    return serialize_user(user, db)


@router.post("/login")
def login(data: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(
        User.email == data.email
    ).first()

    if not user or not verify_password(
        data.password, user.hashed_password
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    if not user.is_active:
        raise HTTPException(
            status_code=403,
            detail="Account is inactive"
        )

    return {
        "access_token": create_access_token(user.id),
        "token_type": "bearer",
    }


@router.get("/me")
def get_me(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return serialize_user(current_user, db)


@router.put("/profile")
def update_profile(
    data: UpdateProfileRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    name = data.name.strip()
    username = data.username.strip()
    email = str(data.email).strip()

    if not name or not username:
        raise HTTPException(
            status_code=422,
            detail="Name and username cannot be empty"
        )

    existing_username = db.query(User).filter(
        User.username == username,
        User.id != current_user.id
    ).first()

    if existing_username:
        raise HTTPException(
            status_code=409,
            detail="Username already exists"
        )

    existing_email = db.query(User).filter(
        User.email == email,
        User.id != current_user.id
    ).first()

    if existing_email:
        raise HTTPException(
            status_code=409,
            detail="Email already exists"
        )

    profile = db.query(Profile).filter(
        Profile.user_id == current_user.id
    ).first()

    if not profile:
        profile = Profile(
            user_id=current_user.id,
            full_name=name
        )
        db.add(profile)
    else:
        profile.full_name = name

    current_user.username = username
    current_user.email = email

    db.commit()
    db.refresh(current_user)

    return serialize_user(current_user, db)
