import json
from pathlib import Path

from app.main import app


def export_openapi():
    # Получаем описание API из FastAPI.
    schema = app.openapi()

    # Создаём папку docs, если её ещё нет.
    docs_directory = Path(__file__).parent / "docs"
    docs_directory.mkdir(exist_ok=True)

    # Сохраняем OpenAPI в JSON.
    output_file = docs_directory / "openapi.json"

    output_file.write_text(
        json.dumps(schema, ensure_ascii=False, indent=2), encoding="utf-8"
    )

    print(f"OpenAPI documentation saved to: {output_file}")


if __name__ == "__main__":
    export_openapi()
