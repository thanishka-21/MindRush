
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database.session import get_db
from app.models import User, Profile, College, QuizAttempt

router = APIRouter(
    prefix="/api/leaderboard",
    tags=["Leaderboard"]
)


@router.get("/")
def get_leaderboard(
    college_id: int | None = None,
    db: Session = Depends(get_db),
):
    query = (
        db.query(
            User.id.label("user_id"),
            User.username,
            College.name.label("college_name"),
            Profile.total_xp,
            func.count(QuizAttempt.id).label("total_attempts"),
            func.coalesce(
                func.avg(QuizAttempt.accuracy), 0
            ).label("average_accuracy"),
        )
        .join(Profile, Profile.user_id == User.id)
        .outerjoin(College, College.id == User.college_id)
        .outerjoin(QuizAttempt, QuizAttempt.user_id == User.id)
        .filter(User.is_active == True)
        .group_by(
            User.id,
            User.username,
            College.name,
            Profile.total_xp,
        )
    )

    if college_id is not None:
        query = query.filter(User.college_id == college_id)

    results = query.order_by(
        Profile.total_xp.desc(),
        User.id.asc()
    ).all()

    return [
        {
            "rank": index,
            "user_id": row.user_id,
            "username": row.username,
            "college": row.college_name,
            "total_xp": row.total_xp,
            "total_attempts": row.total_attempts,
            "average_accuracy": round(
                float(row.average_accuracy), 2
            ),
        }
        for index, row in enumerate(results, start=1)
    ]
