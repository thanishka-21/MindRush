
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from app.database.session import Base, engine
from app.models import models

from app.routes.auth import router as auth_router
from app.routes.colleges import router as colleges_router
from app.routes.quizzes import router as quizzes_router
from app.routes.leaderboard import router as leaderboard_router
from app.routes.challenges import router as challenges_router


app = FastAPI(
    title="MindRush API",
    description="Backend API for the MindRush quiz platform",
    version="1.0.0",
)


# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5175",
        "http://127.0.0.1:5175",
        "https://mind-rush-navy.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Automatically create database tables
@app.on_event("startup")
def create_tables():
    if engine is not None:
        Base.metadata.create_all(bind=engine)
        print("MindRush database tables created successfully!", flush=True)


# Register existing API routes
app.include_router(auth_router)
app.include_router(colleges_router)
app.include_router(quizzes_router)
app.include_router(leaderboard_router)
app.include_router(challenges_router)


# Root endpoint
@app.get("/")
def root():
    return {
        "message": "Welcome to MindRush API!",
        "status": "running",
    }


# Database health endpoint
@app.get("/api/health")
def health_check():

    if engine is None:
        return {
            "status": "unhealthy",
            "database": "not configured",
            "service": "MindRush API",
        }

    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))

        return {
            "status": "healthy",
            "database": "connected",
            "service": "MindRush API",
        }

    except Exception as e:
        print("DATABASE CONNECTION ERROR:", repr(e), flush=True)

        return {
            "status": "unhealthy",
            "database": "disconnected",
            "service": "MindRush API",
        }
