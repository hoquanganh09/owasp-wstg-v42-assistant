/**
 * OWASP WSTG v4.2 Assistant - Validation Utilities
 * Centralized input validation and sanitization functions
 */

// ============ Types ============

export interface ValidationResult {
    isValid: boolean;
    error?: string;
}

export interface ValidationRule<T> {
    validate: (value: T) => boolean;
    message: string;
}

// ============ Constants ============

const LIMITS = {
    PROJECT_NAME_MIN: 1,
    PROJECT_NAME_MAX: 100,
    PROJECT_DESC_MAX: 500,
    TEST_TITLE_MIN: 1,
    TEST_TITLE_MAX: 200,
    TEST_DESC_MAX: 5000,
    NOTES_MAX: 10000,
    URL_MAX: 2000,
} as const;

// WSTG ID pattern: WSTG-XXXX-NN where XXXX is category and NN is test number
const WSTG_ID_PATTERN = /^WSTG-[A-Z]{4}-\d{2}$/;

// Valid WSTG categories
const VALID_WSTG_CATEGORIES = [
    'INFO', 'CONF', 'IDNT', 'ATHN', 'ATHZ',
    'SESS', 'INPV', 'ERRH', 'CRYP', 'BUSL', 'CLNT'
] as const;

// ============ String Validation ============

/**
 * Check if string is empty or only whitespace
 */
export const isEmpty = (value: string | null | undefined): boolean => {
    return !value || value.trim().length === 0;
};

/**
 * Check if string exceeds max length
 */
export const exceedsMaxLength = (value: string, maxLength: number): boolean => {
    return value.length > maxLength;
};

/**
 * Check if string meets minimum length
 */
export const meetsMinLength = (value: string, minLength: number): boolean => {
    return value.trim().length >= minLength;
};

// ============ Sanitization ============

/**
 * Sanitize HTML to prevent XSS - escapes dangerous characters
 */
export const sanitizeHTML = (input: string): string => {
    const div = document.createElement('div');
    div.textContent = input;
    return div.innerHTML;
};

/**
 * Remove potentially dangerous characters from filenames
 */
export const sanitizeFilename = (filename: string): string => {
    return filename
        .replace(/[<>:"/\\|?*\x00-\x1f]/g, '_')
        .replace(/\.+/g, '.')
        .substring(0, 255);
};

/**
 * Sanitize URL - basic validation and cleanup
 */
export const sanitizeURL = (url: string): string => {
    const trimmed = url.trim();
    // Only allow http, https protocols
    if (trimmed && !trimmed.match(/^https?:\/\//i)) {
        return `https://${trimmed}`;
    }
    return trimmed;
};

/**
 * Strip markdown/html for plain text display
 */
export const stripMarkdown = (text: string): string => {
    return text
        .replace(/[#*_`~\[\]()]/g, '')
        .replace(/<[^>]*>/g, '')
        .trim();
};

// ============ Project Validation ============

/**
 * Validate project name
 */
export const validateProjectName = (
    name: string,
    existingNames: string[] = []
): ValidationResult => {
    const trimmed = name.trim();

    if (isEmpty(trimmed)) {
        return { isValid: false, error: 'Tên dự án không được để trống' };
    }

    if (!meetsMinLength(trimmed, LIMITS.PROJECT_NAME_MIN)) {
        return { isValid: false, error: `Tên dự án cần ít nhất ${LIMITS.PROJECT_NAME_MIN} ký tự` };
    }

    if (exceedsMaxLength(trimmed, LIMITS.PROJECT_NAME_MAX)) {
        return { isValid: false, error: `Tên dự án không được quá ${LIMITS.PROJECT_NAME_MAX} ký tự` };
    }

    if (existingNames.some(n => n.toLowerCase() === trimmed.toLowerCase())) {
        return { isValid: false, error: 'Tên dự án đã tồn tại' };
    }

    return { isValid: true };
};

/**
 * Validate project description
 */
export const validateProjectDescription = (description: string): ValidationResult => {
    if (exceedsMaxLength(description, LIMITS.PROJECT_DESC_MAX)) {
        return { isValid: false, error: `Mô tả không được quá ${LIMITS.PROJECT_DESC_MAX} ký tự` };
    }

    return { isValid: true };
};

// ============ Test Case Validation ============

/**
 * Validate WSTG ID format
 */
export const validateWSTGId = (id: string): ValidationResult => {
    if (isEmpty(id)) {
        return { isValid: false, error: 'WSTG ID không được để trống' };
    }

    const upperCaseId = id.toUpperCase().trim();

    if (!WSTG_ID_PATTERN.test(upperCaseId)) {
        return { isValid: false, error: 'Định dạng WSTG ID không hợp lệ (VD: WSTG-INPV-01)' };
    }

    // Extract category and validate
    const category = upperCaseId.split('-')[1];
    if (!VALID_WSTG_CATEGORIES.includes(category as any)) {
        return {
            isValid: false,
            error: `Category không hợp lệ. Các category hợp lệ: ${VALID_WSTG_CATEGORIES.join(', ')}`
        };
    }

    return { isValid: true };
};

/**
 * Validate test case title
 */
export const validateTestTitle = (title: string): ValidationResult => {
    const trimmed = title.trim();

    if (isEmpty(trimmed)) {
        return { isValid: false, error: 'Tiêu đề không được để trống' };
    }

    if (!meetsMinLength(trimmed, LIMITS.TEST_TITLE_MIN)) {
        return { isValid: false, error: `Tiêu đề cần ít nhất ${LIMITS.TEST_TITLE_MIN} ký tự` };
    }

    if (exceedsMaxLength(trimmed, LIMITS.TEST_TITLE_MAX)) {
        return { isValid: false, error: `Tiêu đề không được quá ${LIMITS.TEST_TITLE_MAX} ký tự` };
    }

    return { isValid: true };
};

/**
 * Validate test case description
 */
export const validateTestDescription = (description: string): ValidationResult => {
    if (exceedsMaxLength(description, LIMITS.TEST_DESC_MAX)) {
        return { isValid: false, error: `Mô tả không được quá ${LIMITS.TEST_DESC_MAX} ký tự` };
    }

    return { isValid: true };
};

/**
 * Validate severity value
 */
export const validateSeverity = (severity: string): ValidationResult => {
    const validSeverities = ['Info', 'Low', 'Medium', 'High', 'Critical'];

    if (!validSeverities.includes(severity)) {
        return { isValid: false, error: `Severity không hợp lệ. Chọn: ${validSeverities.join(', ')}` };
    }

    return { isValid: true };
};

/**
 * Validate URL (optional field)
 */
export const validateURL = (url: string): ValidationResult => {
    if (isEmpty(url)) {
        return { isValid: true }; // URL is optional
    }

    if (exceedsMaxLength(url, LIMITS.URL_MAX)) {
        return { isValid: false, error: `URL không được quá ${LIMITS.URL_MAX} ký tự` };
    }

    try {
        new URL(url.startsWith('http') ? url : `https://${url}`);
        return { isValid: true };
    } catch {
        return { isValid: false, error: 'URL không hợp lệ' };
    }
};

// ============ Composite Validators ============

interface ProjectInput {
    name: string;
    description: string;
}

/**
 * Validate complete project input
 */
export const validateProject = (
    input: ProjectInput,
    existingNames: string[] = []
): ValidationResult => {
    const nameResult = validateProjectName(input.name, existingNames);
    if (!nameResult.isValid) return nameResult;

    const descResult = validateProjectDescription(input.description);
    if (!descResult.isValid) return descResult;

    return { isValid: true };
};

interface TestCaseInput {
    title: string;
    wstgId: string;
    description: string;
    severity?: string;
    target?: string;
}

/**
 * Validate complete test case input
 */
export const validateTestCase = (input: TestCaseInput): ValidationResult => {
    const titleResult = validateTestTitle(input.title);
    if (!titleResult.isValid) return titleResult;

    const wstgResult = validateWSTGId(input.wstgId);
    if (!wstgResult.isValid) return wstgResult;

    const descResult = validateTestDescription(input.description);
    if (!descResult.isValid) return descResult;

    if (input.severity) {
        const severityResult = validateSeverity(input.severity);
        if (!severityResult.isValid) return severityResult;
    }

    if (input.target) {
        const urlResult = validateURL(input.target);
        if (!urlResult.isValid) return urlResult;
    }

    return { isValid: true };
};

// ============ CVSS Validation ============

const VALID_CVSS_VALUES = {
    AV: ['N', 'A', 'L', 'P'],
    AC: ['L', 'H'],
    PR: ['N', 'L', 'H'],
    UI: ['N', 'R'],
    S: ['U', 'C'],
    C: ['N', 'L', 'H'],
    I: ['N', 'L', 'H'],
    A: ['N', 'L', 'H'],
} as const;

type CVSSMetric = keyof typeof VALID_CVSS_VALUES;

/**
 * Validate a single CVSS metric value
 */
export const validateCVSSMetric = (metric: CVSSMetric, value: string): ValidationResult => {
    const validValues = VALID_CVSS_VALUES[metric] as readonly string[];

    if (!validValues.includes(value)) {
        return {
            isValid: false,
            error: `Giá trị ${metric} không hợp lệ. Chọn: ${validValues.join(', ')}`
        };
    }

    return { isValid: true };
};

/**
 * Validate complete CVSS metrics object
 */
export const validateCVSSMetrics = (
    metrics: Record<string, string>
): ValidationResult => {
    for (const [key, value] of Object.entries(metrics)) {
        if (key in VALID_CVSS_VALUES) {
            const result = validateCVSSMetric(key as CVSSMetric, value);
            if (!result.isValid) return result;
        }
    }

    return { isValid: true };
};

// ============ JSON Import Validation ============

/**
 * Validate imported project data structure
 */
export const validateImportedProject = (data: unknown): ValidationResult => {
    if (!data || typeof data !== 'object') {
        return { isValid: false, error: 'Dữ liệu import không hợp lệ' };
    }

    const project = data as Record<string, unknown>;

    if (typeof project.id !== 'string' || isEmpty(project.id as string)) {
        return { isValid: false, error: 'Project thiếu ID' };
    }

    if (typeof project.name !== 'string' || isEmpty(project.name as string)) {
        return { isValid: false, error: 'Project thiếu tên' };
    }

    if (!Array.isArray(project.testCases)) {
        return { isValid: false, error: 'Project thiếu testCases array' };
    }

    return { isValid: true };
};

/**
 * Validate bulk imported projects
 */
export const validateImportedProjects = (data: unknown): ValidationResult => {
    if (!Array.isArray(data)) {
        return { isValid: false, error: 'Dữ liệu import phải là một array' };
    }

    if (data.length === 0) {
        return { isValid: false, error: 'Không có dữ liệu để import' };
    }

    for (let i = 0; i < data.length; i++) {
        const result = validateImportedProject(data[i]);
        if (!result.isValid) {
            return { isValid: false, error: `Project #${i + 1}: ${result.error}` };
        }
    }

    return { isValid: true };
};

// ============ Export ============

export const VALIDATION_LIMITS = LIMITS;
