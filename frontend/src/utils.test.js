import {
    describe,
    it,
    expect,
    beforeEach
} from 'vitest';

import {
    normalizeServerUrl,
    isValidExerciseCount,
    formatExercise,
    calculateProgress,
    STORAGE_KEY,
    saveServerUrl,
    loadServerUrl
} from './utils.js';


// Тестирование адреса сервера.
describe('normalizeServerUrl', () => {

    it('принимает корректный адрес', () => {
        expect(
            normalizeServerUrl('http://localhost:8000')
        ).toBe('http://localhost:8000');
    });

    it('удаляет лишние слеши в конце адреса', () => {
        expect(
            normalizeServerUrl('http://localhost:8000///')
        ).toBe('http://localhost:8000');
    });

    it('сохраняет путь API', () => {
        expect(
            normalizeServerUrl('https://example.com/api/')
        ).toBe('https://example.com/api');
    });

    it.each([
        '',
        'abc',
        'ftp://localhost:8000',
        'http://user:password@localhost:8000',
        'http://localhost:8000?token=123',
        'http://localhost:8000#section'
    ])('отклоняет неправильный адрес: %s', (value) => {
        expect(() => normalizeServerUrl(value)).toThrow();
    });
});


// Тестирование количества примеров.
describe('isValidExerciseCount', () => {

    it.each([1, 5, 10, 50])(
        'принимает допустимое количество: %s',
        (value) => {
            expect(isValidExerciseCount(value)).toBe(true);
        }
    );

    it.each([0, 51, -5, 1.5, '', 'abc'])(
        'отклоняет недопустимое количество: %s',
        (value) => {
            expect(isValidExerciseCount(value)).toBe(false);
        }
    );
});


// Тестирование формирования примера.
describe('formatExercise', () => {

    it('формирует пример сложения', () => {
        expect(
            formatExercise({
                first_number: 24,
                second_number: 18,
                symbol: '+'
            })
        ).toBe('24 + 18 = ?');
    });

    it('формирует пример умножения', () => {
        expect(
            formatExercise({
                first_number: 7,
                second_number: 8,
                symbol: '×'
            })
        ).toBe('7 × 8 = ?');
    });

    it('отклоняет некорректный пример', () => {
        expect(() => formatExercise(null)).toThrow();
    });
});


// Тестирование прогресса.
describe('calculateProgress', () => {

    it('возвращает 0 процентов в начале', () => {
        expect(calculateProgress(0, 10)).toBe(0);
    });

    it('возвращает 30 процентов при выполнении 3 из 10', () => {
        expect(calculateProgress(3, 10)).toBe(30);
    });

    it('возвращает 100 процентов при завершении', () => {
        expect(calculateProgress(10, 10)).toBe(100);
    });

    it('отклоняет некорректные значения', () => {
        expect(() => calculateProgress(-1, 10)).toThrow();

        expect(() => calculateProgress(11, 10)).toThrow();

        expect(() => calculateProgress(5, 0)).toThrow();
    });
});

// Тестирование localStorage.
describe('Server address storage', () => {

    beforeEach(() => {
        localStorage.clear();
    });

    it('возвращает null, если адрес не сохранён', () => {
        expect(loadServerUrl()).toBe(null);
    });

    it('сохраняет адрес сервера', () => {
        const result = saveServerUrl(
            'http://localhost:8000'
        );

        expect(result).toBe('http://localhost:8000');

        expect(
            localStorage.getItem(STORAGE_KEY)
        ).toBe('http://localhost:8000');
    });

    it('загружает ранее сохранённый адрес', () => {
        localStorage.setItem(
            STORAGE_KEY,
            'http://localhost:8000'
        );

        expect(loadServerUrl()).toBe(
            'http://localhost:8000'
        );
    });

    it('нормализует сохранённый адрес', () => {
        localStorage.setItem(
            STORAGE_KEY,
            'http://localhost:8000/'
        );

        expect(loadServerUrl()).toBe(
            'http://localhost:8000'
        );
    });

    it('удаляет некорректный сохранённый адрес', () => {
        localStorage.setItem(
            STORAGE_KEY,
            'ftp://localhost:8000'
        );

        expect(loadServerUrl()).toBe(null);

        expect(
            localStorage.getItem(STORAGE_KEY)
        ).toBe(null);
    });
});