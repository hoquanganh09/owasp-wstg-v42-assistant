import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
    generateId,
    formatDate,
    formatRelativeTime,
    sanitizeInput,
    truncate,
    debounce,
    safeJsonParse,
    getSeverityColor,
    getStatusColor,
    copyToClipboard,
} from '../utils/helpers';

describe('Utility Functions', () => {
    describe('generateId', () => {
        it('should generate unique IDs', () => {
            const id1 = generateId();
            const id2 = generateId();
            expect(id1).not.toBe(id2);
        });

        it('should generate non-empty string', () => {
            const id = generateId();
            expect(id.length).toBeGreaterThan(0);
        });
    });

    describe('formatDate', () => {
        it('should format timestamp to Vietnamese locale', () => {
            const timestamp = new Date('2024-01-15T10:30:00').getTime();
            const formatted = formatDate(timestamp);
            expect(formatted).toContain('2024');
        });
    });

    describe('formatRelativeTime', () => {
        it('should return "Vừa xong" for recent timestamps', () => {
            const now = Date.now();
            expect(formatRelativeTime(now)).toBe('Vừa xong');
        });

        it('should return minutes ago for timestamps less than an hour', () => {
            const tenMinutesAgo = Date.now() - 10 * 60 * 1000;
            expect(formatRelativeTime(tenMinutesAgo)).toBe('10 phút trước');
        });

        it('should return hours ago for timestamps less than a day', () => {
            const twoHoursAgo = Date.now() - 2 * 60 * 60 * 1000;
            expect(formatRelativeTime(twoHoursAgo)).toBe('2 giờ trước');
        });
    });

    describe('sanitizeInput', () => {
        it('should escape HTML tags', () => {
            const input = '<script>alert("xss")</script>';
            const sanitized = sanitizeInput(input);
            expect(sanitized).not.toContain('<script>');
        });

        it('should preserve plain text', () => {
            const input = 'Hello World';
            expect(sanitizeInput(input)).toBe('Hello World');
        });
    });

    describe('truncate', () => {
        it('should not truncate short strings', () => {
            expect(truncate('Hello', 10)).toBe('Hello');
        });

        it('should truncate long strings with ellipsis', () => {
            expect(truncate('Hello World!', 8)).toBe('Hello...');
        });
    });

    describe('debounce', () => {
        beforeEach(() => {
            vi.useFakeTimers();
        });

        it('should debounce function calls', () => {
            const fn = vi.fn();
            const debounced = debounce(fn, 100);

            debounced();
            debounced();
            debounced();

            expect(fn).not.toHaveBeenCalled();

            vi.advanceTimersByTime(100);

            expect(fn).toHaveBeenCalledTimes(1);
        });
    });

    describe('safeJsonParse', () => {
        it('should parse valid JSON', () => {
            const result = safeJsonParse('{"key": "value"}', {});
            expect(result).toEqual({ key: 'value' });
        });

        it('should return fallback for invalid JSON', () => {
            const fallback = { default: true };
            const result = safeJsonParse('invalid json', fallback);
            expect(result).toBe(fallback);
        });
    });

    describe('getSeverityColor', () => {
        it('should return correct colors for severities', () => {
            expect(getSeverityColor('Critical')).toContain('purple');
            expect(getSeverityColor('High')).toContain('red');
            expect(getSeverityColor('Medium')).toContain('orange');
            expect(getSeverityColor('Low')).toContain('yellow');
            expect(getSeverityColor('Info')).toContain('blue');
        });
    });

    describe('getStatusColor', () => {
        it('should return correct colors for statuses', () => {
            expect(getStatusColor('COMPLETED')).toContain('green');
            expect(getStatusColor('IN_PROGRESS')).toContain('yellow');
            expect(getStatusColor('NOT_BUG')).toContain('slate');
        });
    });

    describe('copyToClipboard', () => {
        it('should copy text to clipboard', async () => {
            const result = await copyToClipboard('test text');
            expect(result).toBe(true);
            expect(navigator.clipboard.writeText).toHaveBeenCalledWith('test text');
        });
    });
});
