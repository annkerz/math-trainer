# Math Trainer

Тренажёр устного счёта — серверное приложение для
генерации математических примеров и проверки ответов пользователей.

## О проекте

Math Trainer позволяет пользователям тренировать навыки
устного счёта с помощью случайно генерируемых примеров.

## Возможности

- Генерация математических примеров.
- Сложение, вычитание, умножение и деление.
- Три уровня сложности: лёгкий, средний, тяжёлый.
- Создание тренировочных сессий.
- Проверка ответов пользователей.
- Подсчёт правильных и неправильных ответов.
- Расчёт точности.
- Подсчёт серий правильных ответов.
- Получение итоговой статистики.

## Используемые технологии

- Python 3.13
- FastAPI
- Uvicorn
- Pydantic
- Pytest
- Ruff
- Docker
- Docker Compose
- OpenAPI
- Swagger UI
- GitHub Actions

## Запуск через Docker Compose

Клонируйте репозиторий:

    git clone https://github.com/annkerz/math-trainer.git

Перейдите в папку проекта:

    cd math-trainer

Запустите приложение:

    docker compose up -d --build

После запуска API доступно по адресу:

http://localhost:8000

Документация API:

http://localhost:8000/docs

## Запуск опубликованного Docker-образа

Docker-образ:

    ghcr.io/annkerz/math-trainer:latest

Запуск:

    docker run --rm -p 8000:8000 ghcr.io/annkerz/math-trainer:latest

## Тестирование

Установите зависимости разработки:

    python -m pip install -r requirements-dev.txt

Запустите тесты:

    python -m pytest -v

Проверка оформления:

    python -m ruff check app tests

Проверка покрытия:

    python -m pytest --cov=app --cov-report=term-missing

## Документация

OpenAPI: docs/openapi.json

Swagger UI: docs/index.html

## Автоматизация

GitHub Actions выполняет:

- Проверку качества кода.
- Автоматическое тестирование.
- Публикацию документации на GitHub Pages.
- Сборку и публикацию Docker-образа в GHCR.