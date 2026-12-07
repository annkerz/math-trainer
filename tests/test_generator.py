import pytest

from app.generator import DIFFICULTY_PROFILES, OPERATIONS, generate_exercise


@pytest.mark.parametrize(
    "operation", ["addition", "subtraction", "multiplication", "division"]
)
@pytest.mark.parametrize("difficulty", ["easy", "medium", "hard"])
def test_generate_exercise(operation, difficulty):
    exercise = generate_exercise(operation, difficulty)

    first = exercise["first_number"]
    second = exercise["second_number"]
    answer = exercise["answer"]

    assert exercise["operation"] == operation
    assert exercise["symbol"] == OPERATIONS[operation]

    if operation == "addition":
        assert answer == first + second

    elif operation == "subtraction":
        assert answer == first - second
        assert answer >= 0

    elif operation == "multiplication":
        assert answer == first * second

    elif operation == "division":
        assert second != 0
        assert first % second == 0
        assert answer == first // second

    profile = DIFFICULTY_PROFILES[difficulty]

    if operation in ("addition", "subtraction"):
        assert 1 <= first <= profile["number_max"]
        assert 1 <= second <= profile["number_max"]

    elif operation == "multiplication":
        assert 2 <= first <= profile["multiplier_max"]
        assert 2 <= second <= profile["multiplier_max"]

    elif operation == "division":
        assert 2 <= answer <= profile["quotient_max"]


def test_generate_all_operations():
    exercise = generate_exercise("all", "easy")

    assert exercise["operation"] in OPERATIONS


def test_invalid_operation():
    with pytest.raises(ValueError):
        generate_exercise("unknown", "easy")


def test_invalid_difficulty():
    with pytest.raises(ValueError):
        generate_exercise("addition", "unknown")
