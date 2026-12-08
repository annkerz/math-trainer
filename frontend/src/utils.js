// Проверка и нормализация адреса сервера.
export function normalizeServerUrl(value) {
    if (typeof value !== 'string' || !value.trim()) {
        throw new Error('Адрес сервера не указан');
    }

    let url;

    try {
        url = new URL(value.trim());
    } catch {
        throw new Error('Некорректный адрес сервера');
    }

    if (!['http:', 'https:'].includes(url.protocol)) {
        throw new Error('Недопустимый протокол');
    }

    if (
        !url.hostname ||
        url.username ||
        url.password ||
        url.search ||
        url.hash
    ) {
        throw new Error('Недопустимый адрес');
    }

    return url.origin + url.pathname.replace(/\/+$/, '');
}


// Проверка количества примеров.
export function isValidExerciseCount(value) {
    if (
        typeof value !== 'number' &&
        typeof value !== 'string'
    ) {
        return false;
    }

    if (typeof value === 'string' && !value.trim()) {
        return false;
    }

    const count = Number(value);

    return (
        Number.isInteger(count) &&
        count >= 1 &&
        count <= 50
    );
}


// Формирование математического выражения.
export function formatExercise(exercise) {
    if (
        !exercise ||
        !Number.isSafeInteger(exercise.first_number) ||
        !Number.isSafeInteger(exercise.second_number) ||
        typeof exercise.symbol !== 'string' ||
        !exercise.symbol.trim()
    ) {
        throw new Error('Некорректный математический пример');
    }

    return (
        `${exercise.first_number} ` +
        `${exercise.symbol} ` +
        `${exercise.second_number} = ?`
    );
}


// Расчёт прогресса тренировки.
export function calculateProgress(completed, total) {
    if (
        !Number.isInteger(completed) ||
        !Number.isInteger(total) ||
        total < 1 ||
        completed < 0 ||
        completed > total
    ) {
        throw new RangeError('Некорректные данные прогресса');
    }

    return (completed / total) * 100;
}

// Название ключа для хранения адреса сервера.
export const STORAGE_KEY = 'math-trainer-server-url';


// Сохраняем адрес сервера.
export function saveServerUrl(value, storage = globalThis.localStorage) {
    const normalizedUrl = normalizeServerUrl(value);

    storage.setItem(STORAGE_KEY, normalizedUrl);

    return normalizedUrl;
}


// Получаем сохранённый адрес.
export function loadServerUrl(storage = globalThis.localStorage) {
    const savedUrl = storage.getItem(STORAGE_KEY);

    if (!savedUrl) {
        return null;
    }

    try {
        const normalizedUrl = normalizeServerUrl(savedUrl);

        storage.setItem(STORAGE_KEY, normalizedUrl);

        return normalizedUrl;

    } catch {
        storage.removeItem(STORAGE_KEY);

        return null;
    }
}