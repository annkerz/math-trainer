from app.session_manager import (
    SESSIONS,
    create_training_session,
    get_session_results,
    submit_session_answer,
)


def test_session_statistics():
    session_id, session = create_training_session(
        operation="addition", difficulty="easy", total_exercises=2
    )

    try:
        # Первый ответ — правильный.
        first_answer = session["current_exercise"]["answer"]

        first_result = submit_session_answer(session_id, first_answer)

        assert first_result["is_correct"] is True
        assert first_result["current_streak"] == 1
        assert first_result["best_streak"] == 1

        # Второй ответ — неправильный.
        second_result = submit_session_answer(session_id, -1000)

        assert second_result["is_correct"] is False
        assert second_result["current_streak"] == 0
        assert second_result["best_streak"] == 1

        # Получаем итоговую статистику.
        statistics = get_session_results(session_id)

        assert statistics["completed_exercises"] == 2
        assert statistics["correct_answers"] == 1
        assert statistics["incorrect_answers"] == 1
        assert statistics["accuracy"] == 50.0

    finally:
        SESSIONS.pop(session_id, None)
