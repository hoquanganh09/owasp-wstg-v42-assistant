import { describe, it, expect } from 'vitest';
import {
    validateProjectName,
    validateProjectDescription,
    validateTestTitle,
    validateWSTGId,
    validateTestDescription,
    validateSeverity,
    validateURL,
    validateProject,
    validateTestCase,
    validateCVSSMetric,
    validateCVSSMetrics,
    validateImportedProject,
    validateImportedProjects,
    sanitizeHTML,
    sanitizeFilename,
    sanitizeURL,
    isEmpty,
    exceedsMaxLength,
    meetsMinLength,
} from '../utils/validation';

describe('Validation Utilities', () => {
    describe('String Validators', () => {
        it('isEmpty should correctly identify empty strings', () => {
            expect(isEmpty('')).toBe(true);
            expect(isEmpty('   ')).toBe(true);
            expect(isEmpty(null)).toBe(true);
            expect(isEmpty(undefined)).toBe(true);
            expect(isEmpty('hello')).toBe(false);
        });

        it('exceedsMaxLength should check string length', () => {
            expect(exceedsMaxLength('hello', 10)).toBe(false);
            expect(exceedsMaxLength('hello world!', 10)).toBe(true);
        });

        it('meetsMinLength should check minimum length', () => {
            expect(meetsMinLength('hello', 3)).toBe(true);
            expect(meetsMinLength('hi', 3)).toBe(false);
            expect(meetsMinLength('  hi  ', 3)).toBe(false); // trimmed
        });
    });

    describe('Sanitization', () => {
        it('sanitizeHTML should escape HTML tags', () => {
            const input = '<script>alert("xss")</script>';
            const result = sanitizeHTML(input);
            expect(result).not.toContain('<script>');
            expect(result).toContain('&lt;');
        });

        it('sanitizeFilename should remove dangerous characters', () => {
            expect(sanitizeFilename('file<>:"/\\|?*.txt')).toBe('file_________.txt');
            expect(sanitizeFilename('normal_file.txt')).toBe('normal_file.txt');
        });

        it('sanitizeURL should ensure https prefix', () => {
            expect(sanitizeURL('example.com')).toBe('https://example.com');
            expect(sanitizeURL('http://example.com')).toBe('http://example.com');
            expect(sanitizeURL('https://example.com')).toBe('https://example.com');
        });
    });

    describe('Project Validation', () => {
        it('validateProjectName should reject empty names', () => {
            const result = validateProjectName('');
            expect(result.isValid).toBe(false);
            expect(result.error).toContain('không được để trống');
        });

        it('validateProjectName should reject too long names', () => {
            const longName = 'a'.repeat(150);
            const result = validateProjectName(longName);
            expect(result.isValid).toBe(false);
            expect(result.error).toContain('100');
        });

        it('validateProjectName should reject duplicate names', () => {
            const result = validateProjectName('Project A', ['Project A', 'Project B']);
            expect(result.isValid).toBe(false);
            expect(result.error).toContain('đã tồn tại');
        });

        it('validateProjectName should accept valid names', () => {
            const result = validateProjectName('My New Project');
            expect(result.isValid).toBe(true);
            expect(result.error).toBeUndefined();
        });

        it('validateProjectDescription should reject too long descriptions', () => {
            const longDesc = 'a'.repeat(600);
            const result = validateProjectDescription(longDesc);
            expect(result.isValid).toBe(false);
        });
    });

    describe('Test Case Validation', () => {
        it('validateTestTitle should reject empty titles', () => {
            const result = validateTestTitle('');
            expect(result.isValid).toBe(false);
        });

        it('validateTestTitle should accept valid titles', () => {
            const result = validateTestTitle('Test SQL Injection on Login');
            expect(result.isValid).toBe(true);
        });
    });

    describe('WSTG ID Validation', () => {
        it('validateWSTGId should reject empty IDs', () => {
            const result = validateWSTGId('');
            expect(result.isValid).toBe(false);
        });

        it('validateWSTGId should reject invalid format', () => {
            expect(validateWSTGId('WSTG-123').isValid).toBe(false);
            expect(validateWSTGId('INPV-01').isValid).toBe(false);
            expect(validateWSTGId('WSTG-INPV').isValid).toBe(false);
        });

        it('validateWSTGId should reject invalid categories', () => {
            const result = validateWSTGId('WSTG-XXXX-01');
            expect(result.isValid).toBe(false);
            expect(result.error).toContain('Category không hợp lệ');
        });

        it('validateWSTGId should accept valid WSTG IDs', () => {
            expect(validateWSTGId('WSTG-INPV-01').isValid).toBe(true);
            expect(validateWSTGId('WSTG-INFO-02').isValid).toBe(true);
            expect(validateWSTGId('WSTG-ATHN-05').isValid).toBe(true);
            expect(validateWSTGId('wstg-sess-03').isValid).toBe(true); // lowercase should work
        });
    });

    describe('Severity Validation', () => {
        it('validateSeverity should accept valid severities', () => {
            expect(validateSeverity('Critical').isValid).toBe(true);
            expect(validateSeverity('High').isValid).toBe(true);
            expect(validateSeverity('Medium').isValid).toBe(true);
            expect(validateSeverity('Low').isValid).toBe(true);
            expect(validateSeverity('Info').isValid).toBe(true);
        });

        it('validateSeverity should reject invalid severities', () => {
            expect(validateSeverity('critical').isValid).toBe(false); // lowercase
            expect(validateSeverity('Unknown').isValid).toBe(false);
        });
    });

    describe('URL Validation', () => {
        it('validateURL should accept empty URLs (optional)', () => {
            expect(validateURL('').isValid).toBe(true);
        });

        it('validateURL should accept valid URLs', () => {
            expect(validateURL('https://example.com').isValid).toBe(true);
            expect(validateURL('example.com/path').isValid).toBe(true);
        });

        it('validateURL should reject invalid URLs', () => {
            expect(validateURL('not a url at all!!!').isValid).toBe(false);
        });
    });

    describe('CVSS Validation', () => {
        it('validateCVSSMetric should accept valid values', () => {
            expect(validateCVSSMetric('AV', 'N').isValid).toBe(true);
            expect(validateCVSSMetric('AC', 'L').isValid).toBe(true);
            expect(validateCVSSMetric('C', 'H').isValid).toBe(true);
        });

        it('validateCVSSMetric should reject invalid values', () => {
            expect(validateCVSSMetric('AV', 'X').isValid).toBe(false);
            expect(validateCVSSMetric('AC', 'M').isValid).toBe(false);
        });

        it('validateCVSSMetrics should validate complete metrics object', () => {
            const validMetrics = {
                AV: 'N', AC: 'L', PR: 'N', UI: 'N',
                S: 'U', C: 'H', I: 'H', A: 'H'
            };
            expect(validateCVSSMetrics(validMetrics).isValid).toBe(true);

            const invalidMetrics = { ...validMetrics, AV: 'X' };
            expect(validateCVSSMetrics(invalidMetrics).isValid).toBe(false);
        });
    });

    describe('Composite Validators', () => {
        it('validateProject should validate complete project input', () => {
            const valid = validateProject({ name: 'Test Project', description: 'Description' });
            expect(valid.isValid).toBe(true);

            const invalid = validateProject({ name: '', description: '' });
            expect(invalid.isValid).toBe(false);
        });

        it('validateTestCase should validate complete test case input', () => {
            const valid = validateTestCase({
                title: 'Test XSS',
                wstgId: 'WSTG-INPV-02',
                description: 'Test for XSS vulnerabilities',
            });
            expect(valid.isValid).toBe(true);

            const invalidWstg = validateTestCase({
                title: 'Test',
                wstgId: 'INVALID',
                description: '',
            });
            expect(invalidWstg.isValid).toBe(false);
        });
    });

    describe('Import Validation', () => {
        it('validateImportedProject should validate project structure', () => {
            const valid = validateImportedProject({
                id: '123',
                name: 'Project',
                testCases: []
            });
            expect(valid.isValid).toBe(true);

            const missingId = validateImportedProject({ name: 'Project', testCases: [] });
            expect(missingId.isValid).toBe(false);

            const missingTestCases = validateImportedProject({ id: '123', name: 'Project' });
            expect(missingTestCases.isValid).toBe(false);
        });

        it('validateImportedProjects should validate array of projects', () => {
            const valid = validateImportedProjects([
                { id: '1', name: 'Project 1', testCases: [] },
                { id: '2', name: 'Project 2', testCases: [] },
            ]);
            expect(valid.isValid).toBe(true);

            const empty = validateImportedProjects([]);
            expect(empty.isValid).toBe(false);

            const notArray = validateImportedProjects('not an array');
            expect(notArray.isValid).toBe(false);
        });
    });
});
