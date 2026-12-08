from fastapi.middleware.cors import CORSMiddleware

from typing import Literal

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from app.generator import generate_exercise
from app.session_manager import (
    create_training_session,
    get_session_results,
    submit_session_answer,
)

app = FastAPI(
    title="Math Trainer", description="API для тренажёра устного счёта", version="1.0.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://annkerz.github.io",
    ],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


class ExerciseResponse(BaseModel):
    first_number: int
    second_number: int
    operation: str
    symbol: str


class SessionCreateRequest(BaseModel):
    operation: Literal[
        "addition", "subtraction", "multiplication", "division", "all"
    ] = "all"

    difficulty: Literal["easy", "medium", "hard"] = "easy"

    total_exercises: int = Field(default=10, ge=1, le=50)


class SessionCreateResponse(BaseModel):
    session_id: str
    operation: str
    difficulty: str
    total_exercises: int
    completed_exercises: int
    current_exercise: ExerciseResponse
    is_finished: bool


class SessionAnswerRequest(BaseModel):
    user_answer: int


class SessionAnswerResponse(BaseModel):
    is_correct: bool
    correct_answer: int
    message: str

    completed_exercises: int
    total_exercises: int

    correct_answers: int
    incorrect_answers: int

    accuracy: float

    current_streak: int
    best_streak: int

    is_finished: bool
    next_exercise: ExerciseResponse | None = None


class SessionResultResponse(BaseModel):
    session_id: str
    operation: str
    difficulty: str

    total_exercises: int
    completed_exercises: int

    correct_answers: int
    incorrect_answers: int

    accuracy: float
    best_streak: int

    is_finished: bool


@app.get("/")
def read_root():
    return {"message": "Math Trainer API", "status": "running"}


@app.get("/health")
def health_check():
    return {"status": "ok"}


@app.get("/exercises", response_model=ExerciseResponse)
def get_exercise(
    operation: Literal[
        "addition", "subtraction", "multiplication", "division", "all"
    ] = "all",
    difficulty: Literal["easy", "medium", "hard"] = "easy",
):
    try:
        exercise = generate_exercise(operation, difficulty)

    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error

    return exercise


@app.post("/sessions", response_model=SessionCreateResponse, status_code=201)
def start_session(request: SessionCreateRequest):

    session_id, session = create_training_session(
        operation=request.operation,
        difficulty=request.difficulty,
        total_exercises=request.total_exercises,
    )

    return {
        "session_id": session_id,
        "operation": session["operation"],
        "difficulty": session["difficulty"],
        "total_exercises": session["total_exercises"],
        "completed_exercises": session["completed_exercises"],
        "current_exercise": session["current_exercise"],
        "is_finished": session["is_finished"],
    }


@app.post("/sessions/{session_id}/answers", response_model=SessionAnswerResponse)
def answer_session(session_id: str, request: SessionAnswerRequest):

    try:
        result = submit_session_answer(
            session_id=session_id, user_answer=request.user_answer
        )

    except LookupError as error:
        raise HTTPException(status_code=404, detail=str(error)) from error

    except ValueError as error:
        raise HTTPException(status_code=409, detail=str(error)) from error

    return result


@app.get("/sessions/{session_id}/results", response_model=SessionResultResponse)
def get_results(session_id: str):

    try:
        result = get_session_results(session_id)

    except LookupError as error:
        raise HTTPException(status_code=404, detail=str(error)) from error

    except ValueError as error:
        raise HTTPException(status_code=409, detail=str(error)) from error

    return result
