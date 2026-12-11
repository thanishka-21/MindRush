
from datetime import datetime, timezone, date, timedelta

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session, joinedload

from app.database.session import get_db
from app.models import (
    User,
    Profile,
    Quiz,
    Question,
    QuestionOption,
    QuizAttempt,
    UserAnswer,
    Challenge,
    UserChallenge,
)
from app.core.auth import get_current_user


router = APIRouter(prefix="/api/quizzes", tags=["Quizzes"])


# -----------------------------
# REQUEST SCHEMAS
# -----------------------------

class AnswerSubmission(BaseModel):
    question_id: int = Field(gt=0)
    selected_option_id: int | None = Field(default=None, gt=0)


class QuizSubmission(BaseModel):
    answers: list[AnswerSubmission] = Field(default_factory=list)


# -----------------------------
# HELPER: FIND PUBLISHED QUIZ
# -----------------------------

def get_published_quiz(db: Session, quiz_id: int):
    quiz = (
        db.query(Quiz)
        .options(
            joinedload(Quiz.category),
            joinedload(Quiz.questions).joinedload(Question.options),
        )
        .filter(
            Quiz.id == quiz_id,
            Quiz.is_published.is_(True),
        )
        .first()
    )

    if not quiz:
        raise HTTPException(
            status_code=404,
            detail="Quiz not found",
        )

    return quiz


# -----------------------------
# HELPER: UPDATE DAILY STREAK
# -----------------------------

def update_daily_streak(
    db: Session,
    profile: Profile,
    user_id: int,
    today: date,
):
    last_attempt = (
        db.query(QuizAttempt)
        .filter(
            QuizAttempt.user_id == user_id,
            QuizAttempt.completed_at.isnot(None),
        )
        .order_by(QuizAttempt.completed_at.desc())
        .first()
    )

    if not last_attempt:
        profile.current_streak = 1
        return

    last_date = last_attempt.completed_at.date()

    if last_date == today:
        # Already completed a quiz today.
        return

    elif last_date == today - timedelta(days=1):
        # Continue the previous day's streak.
        profile.current_streak = (profile.current_streak or 0) + 1

    else:
        # A day was missed.
        profile.current_streak = 1


# -----------------------------
# HELPER: UPDATE CHALLENGES
# -----------------------------

def update_user_challenges(
    db: Session,
    user_id: int,
    accuracy: float,
    xp_earned: int,
    today: date,
):
    week_start = today - timedelta(days=today.weekday())

    challenges = (
        db.query(Challenge)
        .filter(Challenge.is_active.is_(True))
        .all()
    )

    completed_challenges = []
    bonus_xp = 0

    for challenge in challenges:

        if challenge.frequency == "daily":
            period_start = today

        elif challenge.frequency == "weekly":
            period_start = week_start

        else:
            continue

        progress_record = (
            db.query(UserChallenge)
            .filter(
                UserChallenge.user_id == user_id,
                UserChallenge.challenge_id == challenge.id,
                UserChallenge.period_start == period_start,
            )
            .with_for_update()
            .first()
        )

        if not progress_record:
            progress_record = UserChallenge(
                user_id=user_id,
                challenge_id=challenge.id,
                period_start=period_start,
                progress=0,
                is_completed=False,
                reward_claimed=False,
            )
            db.add(progress_record)
            db.flush()

        # Never award a completed challenge twice.
        if progress_record.reward_claimed:
            continue

        # Update progress.
        if challenge.metric == "attempts":
            progress_record.progress += 1

        elif challenge.metric == "accuracy":
            progress_record.progress = max(
                progress_record.progress,
                int(accuracy),
            )

        elif challenge.metric == "xp":
            progress_record.progress += xp_earned

        # Check completion.
        if (
            progress_record.progress >= challenge.target_value
            and not progress_record.is_completed
        ):
            progress_record.is_completed = True
            progress_record.reward_claimed = True
            progress_record.completed_at = datetime.now(timezone.utc)

            reward = challenge.xp_reward or 0
            bonus_xp += reward

            completed_challenges.append({
                "challenge_id": challenge.id,
                "title": challenge.title,
                "frequency": challenge.frequency,
                "xp_reward": reward,
            })

    return bonus_xp, completed_challenges


# -----------------------------
# 1. LIST PUBLISHED QUIZZES
# -----------------------------

@router.get("/")
def get_quizzes(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    quizzes = (
        db.query(Quiz)
        .options(
            joinedload(Quiz.category),
            joinedload(Quiz.questions),
        )
        .filter(Quiz.is_published.is_(True))
        .order_by(Quiz.id.desc())
        .all()
    )

    return [
        {
            "id": quiz.id,
            "title": quiz.title,
            "description": quiz.description,
            "difficulty": quiz.difficulty,
            "duration_minutes": quiz.duration_minutes,
            "category": quiz.category.name if quiz.category else None,
            "question_count": len(quiz.questions),
        }
        for quiz in quizzes
    ]


# -----------------------------
# 2. GET QUIZ QUESTIONS
# -----------------------------

@router.get("/{quiz_id}")
def get_quiz(
    quiz_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    quiz = get_published_quiz(db, quiz_id)

    questions = sorted(
        quiz.questions,
        key=lambda question: question.position,
    )

    return {
        "id": quiz.id,
        "title": quiz.title,
        "description": quiz.description,
        "difficulty": quiz.difficulty,
        "duration_minutes": quiz.duration_minutes,
        "question_count": len(questions),
        "questions": [
            {
                "id": question.id,
                "question_text": question.question_text,
                "question_type": question.question_type,
                "image_url": question.image_url,
                "points": question.points,
                "options": [
                    {
                        "id": option.id,
                        "option_text": option.option_text,
                    }
                    for option in question.options
                ],
            }
            for question in questions
        ],
    }


# -----------------------------
# 3. SUBMIT QUIZ AND UPDATE XP
# -----------------------------

@router.post("/{quiz_id}/submit")
def submit_quiz(
    quiz_id: int,
    data: QuizSubmission,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        quiz = get_published_quiz(db, quiz_id)

        questions = sorted(
            quiz.questions,
            key=lambda question: question.position,
        )

        if not questions:
            raise HTTPException(
                status_code=400,
                detail="This quiz has no questions",
            )

        # Validate submitted question IDs.
        question_map = {
            question.id: question
            for question in questions
        }

        submitted_ids = [
            answer.question_id
            for answer in data.answers
        ]

        if len(submitted_ids) != len(set(submitted_ids)):
            raise HTTPException(
                status_code=400,
                detail="Duplicate question answers",
            )

        if any(
            question_id not in question_map
            for question_id in submitted_ids
        ):
            raise HTTPException(
                status_code=400,
                detail="Invalid question submitted",
            )

        submitted_answers = {
            answer.question_id: answer.selected_option_id
            for answer in data.answers
        }

        # Validate selected options.
        for question_id, option_id in submitted_answers.items():

            if option_id is None:
                continue

            question = question_map[question_id]

            valid_option_ids = {
                option.id
                for option in question.options
            }

            if option_id not in valid_option_ids:
                raise HTTPException(
                    status_code=400,
                    detail="Invalid option for question",
                )

        # Create quiz attempt.
        attempt = QuizAttempt(
            user_id=current_user.id,
            quiz_id=quiz.id,
            total_questions=len(questions),
        )

        db.add(attempt)
        db.flush()

        score = 0
        correct_count = 0

        # Evaluate and save answers.
        for question in questions:

            selected_id = submitted_answers.get(question.id)

            selected_option = next(
                (
                    option
                    for option in question.options
                    if option.id == selected_id
                ),
                None,
            )

            is_correct = bool(
                selected_option and selected_option.is_correct
            )

            if is_correct:
                correct_count += 1
                score += question.points

            db.add(
                UserAnswer(
                    attempt_id=attempt.id,
                    question_id=question.id,
                    selected_option_id=selected_id,
                    is_correct=is_correct,
                )
            )

        # Calculate quiz results.
        accuracy = round(
            (correct_count / len(questions)) * 100,
            2,
        )

        quiz_xp = correct_count * 10

        attempt.score = score
        attempt.correct_answers = correct_count
        attempt.accuracy = accuracy
        attempt.completed_at = datetime.now(timezone.utc)

        # Lock user's profile.
        profile = (
            db.query(Profile)
            .filter(Profile.user_id == current_user.id)
            .with_for_update()
            .first()
        )

        today = datetime.now(timezone.utc).date()

        # Update daily streak.
        if profile:
            update_daily_streak(
                db=db,
                profile=profile,
                user_id=current_user.id,
                today=today,
            )

        # Update daily and weekly challenges.
        challenge_xp, completed_challenges = update_user_challenges(
            db=db,
            user_id=current_user.id,
            accuracy=accuracy,
            xp_earned=quiz_xp,
            today=today,
        )

        # Update total XP.
        if profile:
            profile.total_xp = (
                (profile.total_xp or 0)
                + quiz_xp
                + challenge_xp
            )

        db.commit()
        db.refresh(attempt)

        return {
            "message": "Quiz submitted successfully!",
            "attempt_id": attempt.id,
            "quiz_id": quiz.id,
            "score": score,
            "correct_answers": correct_count,
            "total_questions": len(questions),
            "accuracy": accuracy,
            "xp_earned": quiz_xp,
            "challenge_xp_earned": challenge_xp,
            "total_xp_earned": quiz_xp + challenge_xp,
            "current_streak": profile.current_streak if profile else 0,
            "completed_challenges": completed_challenges,
        }

    except HTTPException:
        db.rollback()
        raise

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to submit quiz. Please try again.",
        )
