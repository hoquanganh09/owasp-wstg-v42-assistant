import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
    calculateCVSSScore,
    getSeverityFromScore,
    generateCVSSVector,
    parseCVSSVector,
    getDefaultMetrics,
    CVSSMetrics
} from '../components/project/CVSSCalculator';

describe('CVSS Calculator', () => {
    describe('calculateCVSSScore', () => {
        it('should calculate score of 0 for all None values', () => {
            const metrics: CVSSMetrics = {
                AV: 'N', AC: 'L', PR: 'N', UI: 'N',
                S: 'U', C: 'N', I: 'N', A: 'N'
            };
            expect(calculateCVSSScore(metrics)).toBe(0);
        });

        it('should calculate high score for critical vulnerabilities', () => {
            const metrics: CVSSMetrics = {
                AV: 'N', AC: 'L', PR: 'N', UI: 'N',
                S: 'C', C: 'H', I: 'H', A: 'H'
            };
            const score = calculateCVSSScore(metrics);
            expect(score).toBeGreaterThanOrEqual(9.0);
            expect(score).toBeLessThanOrEqual(10.0);
        });

        it('should calculate medium score for medium impact', () => {
            const metrics: CVSSMetrics = {
                AV: 'N', AC: 'H', PR: 'L', UI: 'R',
                S: 'U', C: 'L', I: 'L', A: 'N'
            };
            const score = calculateCVSSScore(metrics);
            expect(score).toBeGreaterThan(0);
            expect(score).toBeLessThan(7);
        });

        it('should handle Scope Changed correctly', () => {
            const unchangedScope: CVSSMetrics = {
                AV: 'N', AC: 'L', PR: 'N', UI: 'N',
                S: 'U', C: 'H', I: 'N', A: 'N'
            };
            const changedScope: CVSSMetrics = {
                ...unchangedScope,
                S: 'C'
            };

            const scoreUnchanged = calculateCVSSScore(unchangedScope);
            const scoreChanged = calculateCVSSScore(changedScope);

            // Changed scope should generally increase the score
            expect(scoreChanged).toBeGreaterThanOrEqual(scoreUnchanged);
        });
    });

    describe('getSeverityFromScore', () => {
        it('should return Info for score 0', () => {
            expect(getSeverityFromScore(0)).toBe('Info');
        });

        it('should return Low for scores 0.1-3.9', () => {
            expect(getSeverityFromScore(0.1)).toBe('Low');
            expect(getSeverityFromScore(2.5)).toBe('Low');
            expect(getSeverityFromScore(3.9)).toBe('Low');
        });

        it('should return Medium for scores 4.0-6.9', () => {
            expect(getSeverityFromScore(4.0)).toBe('Medium');
            expect(getSeverityFromScore(5.5)).toBe('Medium');
            expect(getSeverityFromScore(6.9)).toBe('Medium');
        });

        it('should return High for scores 7.0-8.9', () => {
            expect(getSeverityFromScore(7.0)).toBe('High');
            expect(getSeverityFromScore(8.0)).toBe('High');
            expect(getSeverityFromScore(8.9)).toBe('High');
        });

        it('should return Critical for scores 9.0-10.0', () => {
            expect(getSeverityFromScore(9.0)).toBe('Critical');
            expect(getSeverityFromScore(9.5)).toBe('Critical');
            expect(getSeverityFromScore(10.0)).toBe('Critical');
        });
    });

    describe('generateCVSSVector', () => {
        it('should generate valid CVSS 3.1 vector string', () => {
            const metrics: CVSSMetrics = {
                AV: 'N', AC: 'L', PR: 'N', UI: 'N',
                S: 'U', C: 'H', I: 'H', A: 'H'
            };
            const vector = generateCVSSVector(metrics);
            expect(vector).toBe('CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H');
        });
    });

    describe('parseCVSSVector', () => {
        it('should parse valid CVSS vector string', () => {
            const vector = 'CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H';
            const metrics = parseCVSSVector(vector);

            expect(metrics).not.toBeNull();
            expect(metrics?.AV).toBe('N');
            expect(metrics?.AC).toBe('L');
            expect(metrics?.C).toBe('H');
        });

        it('should return null for invalid vector', () => {
            expect(parseCVSSVector('invalid')).toBeNull();
            expect(parseCVSSVector('CVSS:3.1/AV:N')).toBeNull(); // incomplete
        });

        it('should roundtrip correctly', () => {
            const original: CVSSMetrics = {
                AV: 'A', AC: 'H', PR: 'L', UI: 'R',
                S: 'C', C: 'L', I: 'H', A: 'N'
            };
            const vector = generateCVSSVector(original);
            const parsed = parseCVSSVector(vector);

            expect(parsed).toEqual(original);
        });
    });

    describe('getDefaultMetrics', () => {
        it('should return default metrics with all values set', () => {
            const defaults = getDefaultMetrics();

            expect(defaults.AV).toBe('N');
            expect(defaults.AC).toBe('L');
            expect(defaults.PR).toBe('N');
            expect(defaults.UI).toBe('N');
            expect(defaults.S).toBe('U');
            expect(defaults.C).toBe('N');
            expect(defaults.I).toBe('N');
            expect(defaults.A).toBe('N');
        });

        it('should calculate score of 0 with default metrics', () => {
            const defaults = getDefaultMetrics();
            expect(calculateCVSSScore(defaults)).toBe(0);
        });
    });
});
