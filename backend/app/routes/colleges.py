from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models import College

router = APIRouter(prefix="/api/colleges", tags=["Colleges"])


@router.get("/")
def get_colleges(db: Session = Depends(get_db)):
    colleges = db.query(College).order_by(College.name.asc()).all()

    return [
        {
            "id": college.id,
            "name": college.name,
            "city": college.city,
        }
        for college in colleges
    ]