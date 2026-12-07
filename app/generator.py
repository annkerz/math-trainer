import random

OPERATIONS = {
    "addition": "+",
    "subtraction": "−",
    "multiplication": "×",
    "division": "÷",
}

DIFFICULTY_PROFILES = {
    "easy": {"number_max": 20, "multiplier_max": 10, "quotient_max": 12},
    "medium": {"number_max": 100, "multiplier_max": 20, "quotient_max": 30},
    "hard": {"number_max": 1000, "multiplier_max": 50, "quotient_max": 100},
}


def generate_exercise(operation: str, difficulty: str) -> dict:
    if operation not in (*OPERATIONS, "all"):
        raise ValueError("Неизвестная операция")

    if difficulty not in DIFFICULTY_PROFILES:
        raise ValueError("Неизвестная сложность")

    profile = DIFFICULTY_PROFILES[difficulty]

    if operation == "all":
        operation = random.choice(list(OPERATIONS))

    if operation == "addition":
        first = random.randint(1, profile["number_max"])
        second = random.randint(1, profile["number_max"])
        answer = first + second

    elif operation == "subtraction":
        first = random.randint(1, profile["number_max"])
        second = random.randint(1, profile["number_max"])
        first, second = max(first, second), min(first, second)
        answer = first - second

    elif operation == "multiplication":
        first = random.randint(2, profile["multiplier_max"])
        second = random.randint(2, profile["multiplier_max"])
        answer = first * second

    else:
        second = random.randint(2, 12)
        answer = random.randint(2, profile["quotient_max"])
        first = second * answer

    return {
        "first_number": first,
        "second_number": second,
        "operation": operation,
        "symbol": OPERATIONS[operation],
        "answer": answer,
    }
