import pytest
from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_root():
    response = client.get("/")

    assert response.status_code == 200
    assert response.json() == {"message": "Math Trainer API", "status": "running"}


def test_health():
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


@pytest.mark.parametrize(
    "operation", ["addition", "subtraction", "multiplication", "division"]
)
@pytest.mark.parametrize("difficulty", ["easy", "medium", "hard"])
def test_get_exercise(operation, difficulty):
    response = client.get(
        "/exercises", params={"operation": operation, "difficulty": difficulty}
    )

    assert response.status_code == 200

    data = response.json()

    assert data["operation"] == operation
    assert data["first_number"] > 0
    assert data["second_number"] > 0

    # Правильный ответ не должен передаваться пользователю.
    assert "answer" not in data


def test_get_exercise_all_operations():
    response = client.get("/exercises", params={"operation": "all"})

    assert response.status_code == 200

    data = response.json()

    assert data["operation"] in [
        "addition",
        "subtraction",
        "multiplication",
        "division",
    ]


def test_get_exercise_invalid_operation():
    response = client.get("/exercises", params={"operation": "unknown"})

    assert response.status_code == 422


def test_session_correct_answer():
    response = client.post(
        "/sessions",
        json={"operation": "addition", "difficulty": "easy", "total_exercises": 1},
    )

    session = response.json()
    exercise = session["current_exercise"]

    correct_answer = exercise["first_number"] + exercise["second_number"]

    result = client.post(
        f"/sessions/{session['session_id']}/answers",
        json={"user_answer": correct_answer},
    )

    assert result.status_code == 200
    assert result.json()["is_correct"] is True
    assert result.json()["is_finished"] is True
    assert result.json()["accuracy"] == 100.0


def test_session_incorrect_answer():
    response = client.post(
        "/sessions",
        json={"operation": "addition", "difficulty": "easy", "total_exercises": 2},
    )

    session = response.json()

    result = client.post(
        f"/sessions/{session['session_id']}/answers", json={"user_answer": -1000}
    )

    assert result.status_code == 200
    assert result.json()["is_correct"] is False
    assert result.json()["incorrect_answers"] == 1
    assert result.json()["accuracy"] == 0.0


def test_finished_session_rejects_answers():
    response = client.post(
        "/sessions",
        json={"operation": "addition", "difficulty": "easy", "total_exercises": 1},
    )

    session = response.json()
    exercise = session["current_exercise"]

    correct_answer = exercise["first_number"] + exercise["second_number"]

    url = f"/sessions/{session['session_id']}/answers"

    client.post(url, json={"user_answer": correct_answer})

    result = client.post(url, json={"user_answer": correct_answer})

    assert result.status_code == 409


def test_unknown_session():
    result = client.post("/sessions/unknown-id/answers", json={"user_answer": 42})

    assert result.status_code == 404


def test_get_session_results():
    # Создаём тренировку из одного примера.
    response = client.post(
        "/sessions",
        json={"operation": "addition", "difficulty": "easy", "total_exercises": 1},
    )

    session = response.json()
    exercise = session["current_exercise"]

    # Вычисляем правильный ответ.
    correct_answer = exercise["first_number"] + exercise["second_number"]

    # Отвечаем на пример.
    client.post(
        f"/sessions/{session['session_id']}/answers",
        json={"user_answer": correct_answer},
    )

    # Получаем итоговую статистику.
    result = client.get(f"/sessions/{session['session_id']}/results")

    assert result.status_code == 200

    data = result.json()

    assert data["is_finished"] is True
    assert data["correct_answers"] == 1
    assert data["incorrect_answers"] == 0
    assert data["accuracy"] == 100.0


def test_results_of_unfinished_session():
    response = client.post(
        "/sessions",
        json={"operation": "addition", "difficulty": "easy", "total_exercises": 2},
    )

    session = response.json()

    result = client.get(f"/sessions/{session['session_id']}/results")

    assert result.status_code == 409


def test_results_of_unknown_session():
    result = client.get("/sessions/unknown-id/results")

    assert result.status_code == 404
