import { describe, it, expect } from 'vitest';

import {
    normalizeServerUrl,
    isValidExerciseCount,
    formatExercise,
    calculateProgress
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