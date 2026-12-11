
from datetime import datetime, timezone, timedelta

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models import Challenge, UserChallenge, User
from app.core.auth import get_current_user


router = APIRouter(
    prefix="/api/challenges",
    tags=["Challenges"],
)


# ==========================================
# HELPER: GET CURRENT CHALLENGE PERIOD
# ==========================================

def get_period_start(frequency: str, today):
    if frequency == "daily":
        return today

    if frequency == "weekly":
        return today - timedelta(days=today.weekday())

    return today


# ==========================================
# 1. GET DAILY AND WEEKLY CHALLENGES
# ==========================================

@router.get("/")
def get_challenges(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    today = datetime.now(timezone.utc).date()

    challenges = (
        db.query(Challenge)
        .filter(Challenge.is_active.is_(True))
        .order_by(Challenge.id.asc())
        .all()
    )

    results = []

    for challenge in challenges:
        period_start = get_period_start(
            challenge.frequency,
            today,
        )

        progress_record = (
            db.query(UserChallenge)
            .filter(
                UserChallenge.user_id == current_user.id,
                UserChallenge.challenge_id == challenge.id,
                UserChallenge.period_start == period_start,
            )
            .first()
        )

        progress = progress_record.progress if progress_record else 0

        target = challenge.target_value or 1

        results.append({
            "id": challenge.id,
            "code": challenge.code,
            "title": challenge.title,
            "description": challenge.description,
            "frequency": challenge.frequency,
            "metric": challenge.metric,
            "target_value": target,
            "xp_reward": challenge.xp_reward,
            "progress": progress,
            "progress_percentage": min(
                round((progress / target) * 100),
                100,
            ),
            "is_completed": (
                progress_record.is_completed
                if progress_record else False
            ),
            "reward_claimed": (
                progress_record.reward_claimed
                if progress_record else False
            ),
            "completed_at": (
                progress_record.completed_at.isoformat()
                if progress_record and progress_record.completed_at
                else None
            ),
            "period_start": period_start.isoformat(),
        })

    return {
        "daily": [
            item for item in results
            if item["frequency"] == "daily"
        ],
        "weekly": [
            item for item in results
            if item["frequency"] == "weekly"
        ],
        "total_challenges": len(results),
        "completed_count": sum(
            1 for item in results if item["is_completed"]
        ),
    }


# ==========================================
# 2. GET COMPLETED CHALLENGE HISTORY
# ==========================================

@router.get("/history")
def get_challenge_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    records = (
        db.query(UserChallenge, Challenge)
        .join(
            Challenge,
            Challenge.id == UserChallenge.challenge_id,
        )
        .filter(
            UserChallenge.user_id == current_user.id,
            UserChallenge.is_completed.is_(True),
        )
        .order_by(
            UserChallenge.completed_at.desc(),
            UserChallenge.id.desc(),
        )
        .all()
    )

    return [
        {
            "id": record.id,
            "challenge_id": challenge.id,
            "title": challenge.title,
            "description": challenge.description,
            "frequency": challenge.frequency,
            "xp_reward": challenge.xp_reward,
            "progress": record.progress,
            "completed": record.is_completed,
            "reward_claimed": record.reward_claimed,
            "period_start": record.period_start.isoformat(),
            "completed_at": (
                record.completed_at.isoformat()
                if record.completed_at else None
            ),
        }
        for record, challenge in records
    ]
