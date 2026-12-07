from uuid import uuid4

from app.generator import generate_exercise

# Здесь хранятся все активные тренировки.
SESSIONS: dict[str, dict] = {}


def create_training_session(
    operation: str, difficulty: str, total_exercises: int
) -> tuple[str, dict]:

    session_id = str(uuid4())

    # Создаём первый пример.
    exercise = generate_exercise(operation, difficulty)

    # Сохраняем информацию о тренировке.
    session = {
        "operation": operation,
        "difficulty": difficulty,
        "total_exercises": total_exercises,
        "completed_exercises": 0,
        "correct_answers": 0,
        "incorrect_answers": 0,
        "current_streak": 0,
        "best_streak": 0,
        "current_exercise": exercise,
        "is_finished": False,
    }

    SESSIONS[session_id] = session

    return session_id, session


def submit_session_answer(session_id: str, user_answer: int) -> dict:

    # Проверяем существование тренировки.
    if session_id not in SESSIONS:
        raise LookupError("Тренировка не найдена")

    session = SESSIONS[session_id]

    # Нельзя отвечать в завершённой тренировке.
    if session["is_finished"]:
        raise ValueError("Тренировка уже завершена")

    # Получаем текущий пример.
    exercise = session["current_exercise"]

    # Получаем правильный ответ.
    correct_answer = exercise["answer"]

    # Проверяем ответ пользователя.
    is_correct = user_answer == correct_answer

    # Увеличиваем количество выполненных примеров.
    session["completed_exercises"] += 1

    if is_correct:
        session["correct_answers"] += 1
        session["current_streak"] += 1

    else:
        session["incorrect_answers"] += 1
        session["current_streak"] = 0

    # Обновляем лучшую серию правильных ответов.
    session["best_streak"] = max(session["best_streak"], session["current_streak"])

    # Проверяем завершение тренировки.
    session["is_finished"] = (
        session["completed_exercises"] >= session["total_exercises"]
    )

    # Если тренировка продолжается, создаём следующий пример.
    if session["is_finished"]:
        next_exercise = None

    else:
        next_exercise = generate_exercise(session["operation"], session["difficulty"])

    session["current_exercise"] = next_exercise

    completed = session["completed_exercises"]

    # Вычисляем процент правильных ответов.
    accuracy = round(session["correct_answers"] / completed * 100, 2)

    return {
        "is_correct": is_correct,
        "correct_answer": correct_answer,
        "message": "Верно!" if is_correct else "Неверно!",
        "completed_exercises": completed,
        "total_exercises": session["total_exercises"],
        "correct_answers": session["correct_answers"],
        "incorrect_answers": session["incorrect_answers"],
        "accuracy": accuracy,
        "current_streak": session["current_streak"],
        "best_streak": session["best_streak"],
        "is_finished": session["is_finished"],
        "next_exercise": next_exercise,
    }


def get_session_results(session_id: str) -> dict:

    # Проверяем существование тренировки.
    if session_id not in SESSIONS:
        raise LookupError("Тренировка не найдена")

    session = SESSIONS[session_id]

    # Результаты можно получить после завершения.
    if not session["is_finished"]:
        raise ValueError("Тренировка ещё не завершена")

    completed = session["completed_exercises"]

    accuracy = round(session["correct_answers"] / completed * 100, 2)

    return {
        "session_id": session_id,
        "operation": session["operation"],
        "difficulty": session["difficulty"],
        "total_exercises": session["total_exercises"],
        "completed_exercises": completed,
        "correct_answers": session["correct_answers"],
        "incorrect_answers": session["incorrect_answers"],
        "accuracy": accuracy,
        "best_streak": session["best_streak"],
        "is_finished": session["is_finished"],
    }
