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

### Возможности frontend

- Подключение к серверу по указанному адресу.
- Проверка доступности backend.
- Сохранение адреса сервера в localStorage браузера.
- Выбор арифметической операции и уровня сложности.
- Настройка количества примеров.
- Отображение математических заданий.
- Отправка ответов на сервер и получение результатов проверки.
- Отображение прогресса тренировки.
- Просмотр итоговой статистики.
- Возможность начать новую тренировку.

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
- JavaScript
- HTML
- CSS
- Node.js
- Vite
- Vitest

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

## Запуск frontend

Для запуска frontend необходимы Node.js и npm.

Установите зависимости из корневой папки проекта:

    npm ci

Запустите frontend:

    npm run dev

После запуска откройте в браузере:

http://localhost:5173

В интерфейсе приложения укажите адрес backend:

http://localhost:8000

Frontend взаимодействует с backend через REST API.

## Тестирование frontend

Запуск автоматических тестов:

    npm test

Запуск тестов в режиме наблюдения:

    npm run test:watch

Сборка frontend:

    npm run build

Результат сборки сохраняется в папке frontend/dist.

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

Опубликованная документация API:

https://annkerz.github.io/math-trainer/api-docs/

## Автоматизация

GitHub Actions выполняет:

- Проверку качества кода.
- Автоматическое тестирование backend.
- Автоматическое тестирование frontend.
- Проверку сборки frontend.
- Публикацию документации на GitHub Pages.
- Сборку и публикацию Docker-образа в GHCR.

## Публикация frontend

Веб-приложение публикуется на GitHub Pages:

https://annkerz.github.io/math-trainer/

Исходный код проекта:

https://github.com/annkerz/math-trainer