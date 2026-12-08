import './style.css';

import {
    normalizeServerUrl,
    isValidExerciseCount,
    formatExercise,
    calculateProgress,
    saveServerUrl,
    loadServerUrl
} from './utils.js';

// Создаём HTML-разметку приложения.
document.querySelector('#app').innerHTML = `
    <main class="container">

        <header class="header">
            <div class="logo">🧮</div>
            <h1>Math Trainer</h1>
            <p class="subtitle">Тренажёр устного счёта</p>
        </header>

        <!-- Подключение к серверу -->
        <section class="connection-card" id="connection-card">
            <h2>Подключение к серверу</h2>

            <p class="description">
                Укажи адрес Python-сервера, чтобы начать тренировку.
            </p>

            <form id="server-form">
                <label for="server-url">Адрес сервера</label>

                <input
                    id="server-url"
                    type="url"
                    placeholder="http://localhost:8000"
                    required
                >

                <button type="submit" id="connect-button">
                    Сохранить и проверить подключение
                </button>
            </form>

            <p id="status-message" role="status" aria-live="polite">
                Адрес сервера ещё не сохранён.
            </p>
        </section>

        <!-- Настройки тренировки -->
        <section id="training-settings" class="connection-card hidden">

            <h2>Настройки тренировки</h2>

            <p class="description">
                Выбери параметры и начинай тренировку.
            </p>

            <form id="training-form">

                <label for="operation">Математическая операция</label>

                <select id="operation">
                    <option value="all">Все операции</option>
                    <option value="addition">Сложение</option>
                    <option value="subtraction">Вычитание</option>
                    <option value="multiplication">Умножение</option>
                    <option value="division">Деление</option>
                </select>

                <label for="difficulty">Сложность</label>

                <select id="difficulty">
                    <option value="easy">Лёгкая</option>
                    <option value="medium">Средняя</option>
                    <option value="hard">Тяжёлая</option>
                </select>

                <label for="total-exercises">
                    Количество примеров
                </label>

                <input
                    id="total-exercises"
                    type="number"
                    min="1"
                    max="50"
                    step="1"
                    value="10"
                    required
                >

                <button type="submit" id="start-button">
                    Начать тренировку
                </button>

            </form>

            <p id="training-status" role="status" aria-live="polite"></p>
        </section>

        <!-- Прохождение тренировки -->
        <section id="exercise-card" class="connection-card hidden">

            <h2>Тренировка</h2>

            <div class="progress-header">
                <span>Прогресс</span>
                <span id="progress">0 из 10</span>
            </div>

            <div class="progress-track">
                <div id="progress-bar" class="progress-bar"></div>
            </div>

            <div id="exercise-expression" class="exercise-expression">
            </div>

            <form id="answer-form">

                <label for="user-answer">Твой ответ</label>

                <input
                    id="user-answer"
                    type="number"
                    step="1"
                    placeholder="Введи ответ"
                    required
                >

                <button type="submit" id="answer-button">
                    Ответить
                </button>

            </form>

            <p id="answer-feedback" role="status" aria-live="polite"></p>

        </section>

        <!-- Итоговая статистика -->
        <section id="results-card" class="connection-card hidden">

            <h2>Тренировка завершена!</h2>

            <p class="description">
                Вот твои результаты.
            </p>

            <div id="results-content" class="results-grid"></div>

            <button type="button" id="new-training-button">
                Новая тренировка
            </button>

        </section>

        <footer>
            Math Trainer © 2026
        </footer>

    </main>
`;

// Получаем HTML-элементы.
const form = document.querySelector('#server-form');
const serverInput = document.querySelector('#server-url');
const statusMessage = document.querySelector('#status-message');
const connectButton = document.querySelector('#connect-button');

const trainingSettings = document.querySelector('#training-settings');
const trainingForm = document.querySelector('#training-form');
const trainingStatus = document.querySelector('#training-status');
const startButton = document.querySelector('#start-button');

const exerciseCard = document.querySelector('#exercise-card');
const progress = document.querySelector('#progress');
const progressBar = document.querySelector('#progress-bar');
const exerciseExpression = document.querySelector('#exercise-expression');

const answerForm = document.querySelector('#answer-form');
const answerInput = document.querySelector('#user-answer');
const answerFeedback = document.querySelector('#answer-feedback');
const answerButton = document.querySelector('#answer-button');

const resultsCard = document.querySelector('#results-card');
const resultsContent = document.querySelector('#results-content');
const newTrainingButton = document.querySelector('#new-training-button');

// Состояние приложения.
let serverUrl = null;
let currentSessionId = null;
let currentExercise = null;


// Показываем сообщение пользователю.
function setMessage(element, message, type = '') {
    element.textContent = message;
    element.className = type;
}

// Настройки доступа к локальному серверу.
function getLocalNetworkOptions(serverAddress) {
    const hostname = new URL(serverAddress).hostname;

    if (
        hostname === 'localhost' ||
        hostname === '127.0.0.1' ||
        hostname === '[::1]'
    ) {
        return {
            targetAddressSpace: 'loopback'
        };
    }

    return {};
}

// Универсальная функция отправки запросов к API.
async function requestApi(path, options = {}) {
    if (!serverUrl) {
        throw new Error('Сначала подключись к серверу');
    }

    const headers = {
        ...(options.headers || {})
    };

    if (options.body) {
        headers['Content-Type'] = 'application/json';
    }

    const response = await fetch(`${serverUrl}${path}`, {
        ...options,
        ...getLocalNetworkOptions(serverUrl),
        headers
    });

    let data;

    try {
        data = await response.json();
    } catch {
        data = null;
    }

    if (!response.ok) {
        throw new Error(
            data?.detail || `Ошибка сервера: ${response.status}`
        );
    }

    return data;
}


// Проверяем подключение к серверу.
async function checkConnection(url) {
    setMessage(
        statusMessage,
        'Проверяем подключение...',
        'status-loading'
    );

    try {
        const response = await fetch(`${url}/health`, {
            ...getLocalNetworkOptions(url)
        });

        if (!response.ok) {
            throw new Error('Ошибка сервера');
        }

        const data = await response.json();

        if (data.status !== 'ok') {
            throw new Error('Неожиданный ответ сервера');
        }

        serverUrl = url;

        trainingSettings.classList.remove('hidden');

        setMessage(
            statusMessage,
            'Подключение успешно установлено!',
            'status-success'
        );

        return true;

    } catch (error) {
        serverUrl = null;

        trainingSettings.classList.add('hidden');

        setMessage(
            statusMessage,
            'Не удалось подключиться. Проверь адрес и работу сервера.',
            'status-error'
        );

        console.error('Ошибка подключения:', error);

        return false;
    }
}


// Загружаем ранее сохранённый адрес.
const savedUrl = loadServerUrl();

if (savedUrl) {
    serverInput.value = savedUrl;

    setMessage(
        statusMessage,
        'Сохранённый адрес загружен. Проверь подключение.'
    );
}


// Сохраняем адрес и проверяем сервер.
form.addEventListener('submit', async (event) => {
    event.preventDefault();

    connectButton.disabled = true;
    serverUrl = null;
    trainingSettings.classList.add('hidden');

    try {
        const normalizedUrl = saveServerUrl(serverInput.value);

        serverInput.value = normalizedUrl;

        await checkConnection(normalizedUrl);

    } catch (error) {
        setMessage(
            statusMessage,
            'Введи корректный адрес сервера.',
            'status-error'
        );
    } finally {
        connectButton.disabled = false;
    }
});


function displayExercise(exercise) {
    if (!exercise) {
        throw new Error('Сервер не передал следующий пример');
    }

    currentExercise = exercise;

    exerciseExpression.textContent = formatExercise(exercise);

    answerInput.value = '';
}


function updateProgress(completed, total) {
    progress.textContent =
        `Выполнено: ${completed} из ${total}`;

    const percentage = calculateProgress(completed, total);

    progressBar.style.width = `${percentage}%`;
}


// Создаём новую тренировку.
trainingForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (!serverUrl) {
        setMessage(
            trainingStatus,
            'Сначала подключись к серверу.',
            'status-error'
        );

        return;
    }

    const operation = document.querySelector('#operation').value;
    const difficulty = document.querySelector('#difficulty').value;

    const totalExercises = Number(
        document.querySelector('#total-exercises').value
    );

    if (!isValidExerciseCount(totalExercises)) {
        setMessage(
            trainingStatus,
            'Количество примеров должно быть от 1 до 50.',
            'status-error'
        );

        return;
    }

    startButton.disabled = true;

    setMessage(
        trainingStatus,
        'Создаём тренировку...',
        'status-loading'
    );

    try {
        const data = await requestApi('/sessions', {
            method: 'POST',

            body: JSON.stringify({
                operation,
                difficulty,
                total_exercises: totalExercises
            })
        });

        currentSessionId = data.session_id;

        trainingSettings.classList.add('hidden');
        resultsCard.classList.add('hidden');
        exerciseCard.classList.remove('hidden');

        updateProgress(
            data.completed_exercises,
            data.total_exercises
        );

        displayExercise(data.current_exercise);

        setMessage(answerFeedback, '');

        answerInput.focus();

    } catch (error) {
        setMessage(
            trainingStatus,
            `Ошибка: ${error.message}`,
            'status-error'
        );

        console.error(error);

    } finally {
        startButton.disabled = false;
    }
});


// Создаём экран итоговой статистики.
function displayResults(result) {
    const statistics = [
        ['Всего примеров', result.total_exercises],
        ['Правильных ответов', result.correct_answers],
        ['Неправильных ответов', result.incorrect_answers],
        ['Точность', `${result.accuracy}%`],
        ['Лучшая серия', result.best_streak]
    ];

    resultsContent.replaceChildren();

    for (const [label, value] of statistics) {
        const item = document.createElement('div');
        item.className = 'stat-item';

        const title = document.createElement('span');
        title.className = 'stat-label';
        title.textContent = label;

        const number = document.createElement('strong');
        number.className = 'stat-value';
        number.textContent = value;

        item.append(title, number);
        resultsContent.append(item);
    }
}


// Получаем итоговую статистику с сервера.
async function showResults() {
    const result = await requestApi(
        `/sessions/${currentSessionId}/results`
    );

    displayResults(result);

    exerciseCard.classList.add('hidden');
    resultsCard.classList.remove('hidden');

    currentExercise = null;
}


// Отправляем ответ пользователя.
answerForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (!serverUrl || !currentSessionId || !currentExercise) {
        setMessage(
            answerFeedback,
            'Нет активной тренировки.',
            'status-error'
        );

        return;
    }

    const inputValue = answerInput.value.trim();
    const userAnswer = Number(inputValue);

    if (
        inputValue === '' ||
        !Number.isSafeInteger(userAnswer)
    ) {
        setMessage(
            answerFeedback,
            'Введи корректное целое число.',
            'status-error'
        );

        return;
    }

    answerButton.disabled = true;

    setMessage(
        answerFeedback,
        'Проверяем ответ...',
        'status-loading'
    );

    try {
        const data = await requestApi(
            `/sessions/${currentSessionId}/answers`,
            {
                method: 'POST',

                body: JSON.stringify({
                    user_answer: userAnswer
                })
            }
        );

        // Показываем результат проверки.
        if (data.is_correct) {
            setMessage(
                answerFeedback,
                'Правильно! Отличная работа!',
                'status-success'
            );
        } else {
            setMessage(
                answerFeedback,
                `Неверно. Правильный ответ: ${data.correct_answer}`,
                'status-error'
            );
        }

        // Обновляем прогресс.
        updateProgress(
            data.completed_exercises,
            data.total_exercises
        );

        // Если тренировка закончилась, показываем статистику.
        if (data.is_finished) {
            await showResults();
            return;
        }

        // Иначе показываем следующий пример.
        displayExercise(data.next_exercise);

        answerInput.focus();

    } catch (error) {
        setMessage(
            answerFeedback,
            `Ошибка: ${error.message}`,
            'status-error'
        );

        console.error(error);

    } finally {
        answerButton.disabled = false;
    }
});


// Начинаем новую тренировку.
newTrainingButton.addEventListener('click', () => {
    currentSessionId = null;
    currentExercise = null;

    resultsCard.classList.add('hidden');
    exerciseCard.classList.add('hidden');

    trainingSettings.classList.remove('hidden');

    setMessage(trainingStatus, '');
    setMessage(answerFeedback, '');

    document.querySelector('#operation').focus();
});
