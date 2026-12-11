
from datetime import datetime, date

from sqlalchemy import (
    String,
    Integer,
    Boolean,
    DateTime,
    Date,
    ForeignKey,
    Text,
    Float,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.session import Base


# ==========================================
# 1. COLLEGES
# ==========================================

class College(Base):
    __tablename__ = "colleges"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(200), unique=True)
    city: Mapped[str | None] = mapped_column(String(100), nullable=True)

    users = relationship("User", back_populates="college")


# ==========================================
# 2. USERS
# ==========================================

class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    username: Mapped[str] = mapped_column(
        String(50), unique=True, index=True
    )
    email: Mapped[str] = mapped_column(
        String(255), unique=True, index=True
    )
    hashed_password: Mapped[str] = mapped_column(String(255))
    role: Mapped[str] = mapped_column(String(20), default="student")
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    is_verified: Mapped[bool] = mapped_column(Boolean, default=False)

    college_id: Mapped[int | None] = mapped_column(
        ForeignKey("colleges.id"), nullable=True
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow
    )

    college = relationship("College", back_populates="users")

    profile = relationship(
        "Profile",
        back_populates="user",
        uselist=False,
        cascade="all, delete-orphan",
    )

    attempts = relationship("QuizAttempt", back_populates="user")


# ==========================================
# 3. USER PROFILES
# ==========================================

class Profile(Base):
    __tablename__ = "profiles"

    id: Mapped[int] = mapped_column(primary_key=True)

    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id"), unique=True
    )

    full_name: Mapped[str | None] = mapped_column(
        String(150), nullable=True
    )
    avatar_url: Mapped[str | None] = mapped_column(
        String(500), nullable=True
    )
    bio: Mapped[str | None] = mapped_column(
        Text, nullable=True
    )

    total_xp: Mapped[int] = mapped_column(Integer, default=0)
    current_streak: Mapped[int] = mapped_column(Integer, default=0)

    user = relationship("User", back_populates="profile")


# ==========================================
# 4. QUIZ CATEGORIES
# ==========================================

class Category(Base):
    __tablename__ = "categories"

    id: Mapped[int] = mapped_column(primary_key=True)

    name: Mapped[str] = mapped_column(
        String(100), unique=True
    )

    description: Mapped[str | None] = mapped_column(
        Text, nullable=True
    )

    quizzes = relationship("Quiz", back_populates="category")


# ==========================================
# 5. QUIZZES
# ==========================================

class Quiz(Base):
    __tablename__ = "quizzes"

    id: Mapped[int] = mapped_column(primary_key=True)

    title: Mapped[str] = mapped_column(String(200))

    description: Mapped[str | None] = mapped_column(
        Text, nullable=True
    )

    difficulty: Mapped[str] = mapped_column(
        String(20), default="easy"
    )

    duration_minutes: Mapped[int] = mapped_column(
        Integer, default=30
    )

    is_published: Mapped[bool] = mapped_column(
        Boolean, default=False
    )

    category_id: Mapped[int] = mapped_column(
        ForeignKey("categories.id")
    )

    category = relationship("Category", back_populates="quizzes")

    questions = relationship(
        "Question",
        back_populates="quiz",
        cascade="all, delete-orphan",
    )


# ==========================================
# 6. QUESTIONS
# ==========================================

class Question(Base):
    __tablename__ = "questions"

    id: Mapped[int] = mapped_column(primary_key=True)

    quiz_id: Mapped[int] = mapped_column(
        ForeignKey("quizzes.id")
    )

    question_text: Mapped[str] = mapped_column(Text)

    question_type: Mapped[str] = mapped_column(
        String(30), default="mcq"
    )

    image_url: Mapped[str | None] = mapped_column(
        String(500), nullable=True
    )

    points: Mapped[int] = mapped_column(Integer, default=10)

    explanation: Mapped[str | None] = mapped_column(
        Text, nullable=True
    )

    position: Mapped[int] = mapped_column(Integer, default=1)

    quiz = relationship("Quiz", back_populates="questions")

    options = relationship(
        "QuestionOption",
        back_populates="question",
        cascade="all, delete-orphan",
    )


# ==========================================
# 7. QUESTION OPTIONS
# ==========================================

class QuestionOption(Base):
    __tablename__ = "question_options"

    id: Mapped[int] = mapped_column(primary_key=True)

    question_id: Mapped[int] = mapped_column(
        ForeignKey("questions.id")
    )

    option_text: Mapped[str] = mapped_column(Text)

    is_correct: Mapped[bool] = mapped_column(
        Boolean, default=False
    )

    question = relationship("Question", back_populates="options")


# ==========================================
# 8. QUIZ ATTEMPTS
# ==========================================

class QuizAttempt(Base):
    __tablename__ = "quiz_attempts"

    id: Mapped[int] = mapped_column(primary_key=True)

    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id")
    )

    quiz_id: Mapped[int] = mapped_column(
        ForeignKey("quizzes.id")
    )

    score: Mapped[int] = mapped_column(Integer, default=0)

    total_questions: Mapped[int] = mapped_column(
        Integer, default=0
    )

    correct_answers: Mapped[int] = mapped_column(
        Integer, default=0
    )

    accuracy: Mapped[float] = mapped_column(
        Float, default=0
    )

    completed_at: Mapped[datetime | None] = mapped_column(
        DateTime, nullable=True
    )

    user = relationship("User", back_populates="attempts")

    answers = relationship(
        "UserAnswer",
        back_populates="attempt",
        cascade="all, delete-orphan",
    )


# ==========================================
# 9. USER ANSWERS
# ==========================================

class UserAnswer(Base):
    __tablename__ = "user_answers"

    id: Mapped[int] = mapped_column(primary_key=True)

    attempt_id: Mapped[int] = mapped_column(
        ForeignKey("quiz_attempts.id")
    )

    question_id: Mapped[int] = mapped_column(
        ForeignKey("questions.id")
    )

    selected_option_id: Mapped[int | None] = mapped_column(
        ForeignKey("question_options.id"), nullable=True
    )

    is_correct: Mapped[bool] = mapped_column(
        Boolean, default=False
    )

    attempt = relationship("QuizAttempt", back_populates="answers")

    __table_args__ = (
        UniqueConstraint(
            "attempt_id",
            "question_id",
            name="uq_attempt_question",
        ),
    )


# ==========================================
# 10. CHALLENGES
# ==========================================

class Challenge(Base):
    __tablename__ = "challenges"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)

    code: Mapped[str] = mapped_column(
        String(100), unique=True, index=True
    )

    title: Mapped[str] = mapped_column(String(200))

    description: Mapped[str] = mapped_column(Text)

    frequency: Mapped[str] = mapped_column(String(20))

    metric: Mapped[str] = mapped_column(String(50))

    target_value: Mapped[int] = mapped_column(Integer)

    xp_reward: Mapped[int] = mapped_column(Integer)

    is_active: Mapped[bool] = mapped_column(
        Boolean, default=True
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow
    )


# ==========================================
# 11. USER CHALLENGE PROGRESS
# ==========================================

class UserChallenge(Base):
    __tablename__ = "user_challenges"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)

    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id"), index=True
    )

    challenge_id: Mapped[int] = mapped_column(
        ForeignKey("challenges.id"), index=True
    )

    period_start: Mapped[date] = mapped_column(Date)

    progress: Mapped[int] = mapped_column(Integer, default=0)

    is_completed: Mapped[bool] = mapped_column(
        Boolean, default=False
    )

    reward_claimed: Mapped[bool] = mapped_column(
        Boolean, default=False
    )

    completed_at: Mapped[datetime | None] = mapped_column(
        DateTime, nullable=True
    )

    __table_args__ = (
        UniqueConstraint(
            "user_id",
            "challenge_id",
            "period_start",
            name="uq_user_challenge_period",
        ),
    )
