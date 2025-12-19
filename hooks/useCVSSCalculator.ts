import { useState, useCallback, useMemo } from 'react';

// CVSS v3.1 Base Metrics
const CVSS_METRICS = {
    AV: { N: 0.85, A: 0.62, L: 0.55, P: 0.2 },
    AC: { L: 0.77, H: 0.44 },
    PR: {
        U: { N: 0.85, L: 0.62, H: 0.27 }, // Unchanged scope
        C: { N: 0.85, L: 0.68, H: 0.50 }  // Changed scope
    },
    UI: { N: 0.85, R: 0.62 },
    S: { U: 'Unchanged', C: 'Changed' },
    C: { N: 0, L: 0.22, H: 0.56 },
    I: { N: 0, L: 0.22, H: 0.56 },
    A: { N: 0, L: 0.22, H: 0.56 },
} as const;

type CVSSValues = {
    AV: 'N' | 'A' | 'L' | 'P';
    AC: 'L' | 'H';
    PR: 'N' | 'L' | 'H';
    UI: 'N' | 'R';
    S: 'U' | 'C';
    C: 'N' | 'L' | 'H';
    I: 'N' | 'L' | 'H';
    A: 'N' | 'L' | 'H';
};

const defaultValues: CVSSValues = {
    AV: 'N', AC: 'L', PR: 'N', UI: 'N', S: 'U', C: 'H', I: 'H', A: 'H'
};

export type Severity = 'None' | 'Low' | 'Medium' | 'High' | 'Critical';

export interface CVSSResult {
    score: number;
    severity: Severity;
    vector: string;
}

/**
 * Custom hook for CVSS v3.1 calculation
 */
export function useCVSSCalculator(initialValues: Partial<CVSSValues> = {}) {
    const [values, setValues] = useState<CVSSValues>({ ...defaultValues, ...initialValues });

    const updateValue = useCallback(<K extends keyof CVSSValues>(key: K, value: CVSSValues[K]) => {
        setValues(prev => ({ ...prev, [key]: value }));
    }, []);

    const reset = useCallback(() => {
        setValues(defaultValues);
    }, []);

    const parseVector = useCallback((vector: string) => {
        const regex = /CVSS:3\.[01]\/([^/]+)/;
        const match = vector.match(regex);
        if (!match) return;

        const pairs = vector.split('/').slice(1); // Skip CVSS:3.x
        const newValues: Partial<CVSSValues> = {};

        pairs.forEach(pair => {
            const [key, val] = pair.split(':');
            if (key && val && key in defaultValues) {
                (newValues as Record<string, string>)[key] = val;
            }
        });

        setValues(prev => ({ ...prev, ...newValues }));
    }, []);

    const result = useMemo((): CVSSResult => {
        const { AV, AC, PR, UI, S, C, I, A: A_val } = values;

        // Calculate Impact Sub-Score
        const ISS = 1 - ((1 - CVSS_METRICS.C[C]) * (1 - CVSS_METRICS.I[I]) * (1 - CVSS_METRICS.A[A_val]));

        // Calculate Impact
        let impact: number;
        if (S === 'U') {
            impact = 6.42 * ISS;
        } else {
            impact = 7.52 * (ISS - 0.029) - 3.25 * Math.pow(ISS - 0.02, 15);
        }

        // Calculate Exploitability
        const prValue = S === 'U' ? CVSS_METRICS.PR.U[PR] : CVSS_METRICS.PR.C[PR];
        const exploitability = 8.22 * CVSS_METRICS.AV[AV] * CVSS_METRICS.AC[AC] * prValue * CVSS_METRICS.UI[UI];

        // Calculate Base Score
        let score: number;
        if (impact <= 0) {
            score = 0;
        } else if (S === 'U') {
            score = Math.min(impact + exploitability, 10);
        } else {
            score = Math.min(1.08 * (impact + exploitability), 10);
        }

        // Round up to 1 decimal
        score = Math.ceil(score * 10) / 10;

        // Determine severity
        let severity: Severity;
        if (score === 0) severity = 'None';
        else if (score <= 3.9) severity = 'Low';
        else if (score <= 6.9) severity = 'Medium';
        else if (score <= 8.9) severity = 'High';
        else severity = 'Critical';

        // Build vector string
        const vector = `CVSS:3.1/AV:${AV}/AC:${AC}/PR:${PR}/UI:${UI}/S:${S}/C:${C}/I:${I}/A:${A_val}`;

        return { score, severity, vector };
    }, [values]);

    return {
        values,
        updateValue,
        reset,
        parseVector,
        ...result
    };
}

/**
 * Get severity from CVSS score
 */
export function getSeverityFromScore(score: number): Severity {
    if (score === 0) return 'None';
    if (score <= 3.9) return 'Low';
    if (score <= 6.9) return 'Medium';
    if (score <= 8.9) return 'High';
    return 'Critical';
}

/**
 * Get project severity type from CVSS severity
 */
export function mapCVSSToProjectSeverity(severity: Severity): 'Info' | 'Low' | 'Medium' | 'High' | 'Critical' {
    if (severity === 'None') return 'Info';
    return severity;
}
