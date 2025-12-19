import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';

// Mock the helpers module before importing hooks
vi.mock('../utils/helpers', () => ({
    safeJsonParse: (json: string, fallback: any) => {
        try {
            return JSON.parse(json);
        } catch {
            return fallback;
        }
    },
}));

// Import hooks after mocking
import { useDebounce } from '../hooks/useLocalStorage';
import { useCVSSCalculator, getSeverityFromScore, mapCVSSToProjectSeverity } from '../hooks/useCVSSCalculator';

describe('Custom Hooks', () => {
    describe('useDebounce', () => {
        beforeEach(() => {
            vi.useFakeTimers();
        });

        it('should return initial value immediately', () => {
            const { result } = renderHook(() => useDebounce('initial', 500));
            expect(result.current).toBe('initial');
        });

        it('should debounce value changes', () => {
            const { result, rerender } = renderHook(
                ({ value }) => useDebounce(value, 500),
                { initialProps: { value: 'initial' } }
            );

            rerender({ value: 'updated' });
            expect(result.current).toBe('initial');

            act(() => {
                vi.advanceTimersByTime(500);
            });

            expect(result.current).toBe('updated');
        });
    });

    describe('useCVSSCalculator', () => {
        it('should calculate correct CVSS score for critical vulnerability', () => {
            const { result } = renderHook(() => useCVSSCalculator({
                AV: 'N', AC: 'L', PR: 'N', UI: 'N', S: 'C', C: 'H', I: 'H', A: 'H'
            }));

            expect(result.current.score).toBeGreaterThanOrEqual(9.0);
            expect(result.current.severity).toBe('Critical');
        });

        it('should calculate correct CVSS score for low vulnerability', () => {
            const { result } = renderHook(() => useCVSSCalculator({
                AV: 'P', AC: 'H', PR: 'H', UI: 'R', S: 'U', C: 'L', I: 'N', A: 'N'
            }));

            expect(result.current.score).toBeLessThan(4);
            expect(result.current.severity).toBe('Low');
        });

        it('should generate correct vector string', () => {
            const { result } = renderHook(() => useCVSSCalculator({
                AV: 'N', AC: 'L', PR: 'N', UI: 'N', S: 'U', C: 'H', I: 'H', A: 'H'
            }));

            expect(result.current.vector).toBe('CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H');
        });

        it('should update values correctly', () => {
            const { result } = renderHook(() => useCVSSCalculator());

            act(() => {
                result.current.updateValue('AV', 'L');
            });

            expect(result.current.values.AV).toBe('L');
        });

        it('should reset to default values', () => {
            const { result } = renderHook(() => useCVSSCalculator({ AV: 'L' }));

            expect(result.current.values.AV).toBe('L');

            act(() => {
                result.current.reset();
            });

            expect(result.current.values.AV).toBe('N');
        });
    });

    describe('getSeverityFromScore', () => {
        it('should return correct severity for score ranges', () => {
            expect(getSeverityFromScore(0)).toBe('None');
            expect(getSeverityFromScore(2.5)).toBe('Low');
            expect(getSeverityFromScore(5.0)).toBe('Medium');
            expect(getSeverityFromScore(7.5)).toBe('High');
            expect(getSeverityFromScore(9.5)).toBe('Critical');
        });
    });

    describe('mapCVSSToProjectSeverity', () => {
        it('should map None to Info', () => {
            expect(mapCVSSToProjectSeverity('None')).toBe('Info');
        });

        it('should preserve other severities', () => {
            expect(mapCVSSToProjectSeverity('Low')).toBe('Low');
            expect(mapCVSSToProjectSeverity('Medium')).toBe('Medium');
            expect(mapCVSSToProjectSeverity('High')).toBe('High');
            expect(mapCVSSToProjectSeverity('Critical')).toBe('Critical');
        });
    });
});
