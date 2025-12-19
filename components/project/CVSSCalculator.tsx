import React from 'react';
import { Calculator } from 'lucide-react';

// ============ CVSS 3.1 Constants ============

export const CVSS_METRICS = {
    AV: { N: 0.85, A: 0.62, L: 0.55, P: 0.2 },
    AC: { L: 0.77, H: 0.44 },
    PR: { N: 0.85, L: 0.62, H: 0.27 },
    UI: { N: 0.85, R: 0.62 },
    S: { U: 1.0, C: 1.0 },
    C: { N: 0, L: 0.22, H: 0.56 },
    I: { N: 0, L: 0.22, H: 0.56 },
    A: { N: 0, L: 0.22, H: 0.56 },
} as const;

export const CVSS_LABELS = {
    AV: { label: 'Attack Vector', options: { N: 'Network', A: 'Adjacent', L: 'Local', P: 'Physical' } },
    AC: { label: 'Attack Complexity', options: { L: 'Low', H: 'High' } },
    PR: { label: 'Privileges Required', options: { N: 'None', L: 'Low', H: 'High' } },
    UI: { label: 'User Interaction', options: { N: 'None', R: 'Required' } },
    S: { label: 'Scope', options: { U: 'Unchanged', C: 'Changed' } },
    C: { label: 'Confidentiality', options: { N: 'None', L: 'Low', H: 'High' } },
    I: { label: 'Integrity', options: { N: 'None', L: 'Low', H: 'High' } },
    A: { label: 'Availability', options: { N: 'None', L: 'Low', H: 'High' } },
} as const;

// ============ Types ============

export interface CVSSMetrics {
    AV: 'N' | 'A' | 'L' | 'P';
    AC: 'L' | 'H';
    PR: 'N' | 'L' | 'H';
    UI: 'N' | 'R';
    S: 'U' | 'C';
    C: 'N' | 'L' | 'H';
    I: 'N' | 'L' | 'H';
    A: 'N' | 'L' | 'H';
}

export type Severity = 'Info' | 'Low' | 'Medium' | 'High' | 'Critical';

interface CVSSCalculatorProps {
    metrics: CVSSMetrics;
    onMetricsChange: (metrics: CVSSMetrics) => void;
    disabled?: boolean;
    compact?: boolean;
}

// ============ Calculation Functions ============

/**
 * Calculate CVSS 3.1 Base Score
 */
export const calculateCVSSScore = (metrics: CVSSMetrics): number => {
    const m = metrics;

    // Impact Sub Score (ISS) = 1 - [(1-C)*(1-I)*(1-A)]
    const iss = 1 - (
        (1 - CVSS_METRICS.C[m.C]) *
        (1 - CVSS_METRICS.I[m.I]) *
        (1 - CVSS_METRICS.A[m.A])
    );

    // Impact calculation based on Scope
    let impact = 0;
    if (m.S === 'U') {
        impact = 6.42 * iss;
    } else {
        impact = 7.52 * (iss - 0.029) - 3.25 * Math.pow(iss - 0.02, 15);
    }

    // PR Value adjusts based on Scope
    let prVal = 0.85; // Default N
    if (m.PR === 'L') prVal = m.S === 'U' ? 0.62 : 0.68;
    if (m.PR === 'H') prVal = m.S === 'U' ? 0.27 : 0.50;

    // Exploitability = 8.22 × AV × AC × PR × UI
    const exploitability = 8.22 *
        CVSS_METRICS.AV[m.AV] *
        CVSS_METRICS.AC[m.AC] *
        prVal *
        CVSS_METRICS.UI[m.UI];

    // Base Score calculation
    let baseScore = 0;
    if (impact <= 0) {
        baseScore = 0;
    } else {
        if (m.S === 'U') {
            baseScore = Math.min(impact + exploitability, 10);
        } else {
            baseScore = Math.min(1.08 * (impact + exploitability), 10);
        }
    }

    // Round up to 1 decimal place
    return Math.ceil(baseScore * 10) / 10;
};

/**
 * Get severity rating from CVSS score
 */
export const getSeverityFromScore = (score: number): Severity => {
    if (score === 0) return 'Info';
    if (score < 4.0) return 'Low';
    if (score < 7.0) return 'Medium';
    if (score < 9.0) return 'High';
    return 'Critical';
};

/**
 * Get color classes for severity
 */
export const getSeverityColor = (severity: Severity): string => {
    switch (severity) {
        case 'Critical': return 'bg-purple-100 text-purple-800 border-purple-300';
        case 'High': return 'bg-red-100 text-red-800 border-red-300';
        case 'Medium': return 'bg-orange-100 text-orange-800 border-orange-300';
        case 'Low': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
        default: return 'bg-blue-100 text-blue-800 border-blue-300';
    }
};

/**
 * Generate CVSS Vector String
 */
export const generateCVSSVector = (metrics: CVSSMetrics): string => {
    return `CVSS:3.1/AV:${metrics.AV}/AC:${metrics.AC}/PR:${metrics.PR}/UI:${metrics.UI}/S:${metrics.S}/C:${metrics.C}/I:${metrics.I}/A:${metrics.A}`;
};

/**
 * Parse CVSS Vector String to metrics
 */
export const parseCVSSVector = (vector: string): CVSSMetrics | null => {
    try {
        const parts = vector.replace('CVSS:3.1/', '').split('/');
        const metrics: Partial<CVSSMetrics> = {};

        for (const part of parts) {
            const [key, value] = part.split(':');
            if (key && value) {
                (metrics as any)[key] = value;
            }
        }

        // Validate all required metrics exist
        const required = ['AV', 'AC', 'PR', 'UI', 'S', 'C', 'I', 'A'];
        for (const key of required) {
            if (!(key in metrics)) return null;
        }

        return metrics as CVSSMetrics;
    } catch {
        return null;
    }
};

/**
 * Get default CVSS metrics
 */
export const getDefaultMetrics = (): CVSSMetrics => ({
    AV: 'N',
    AC: 'L',
    PR: 'N',
    UI: 'N',
    S: 'U',
    C: 'N',
    I: 'N',
    A: 'N',
});

// ============ Component ============

const CVSSCalculator: React.FC<CVSSCalculatorProps> = ({
    metrics,
    onMetricsChange,
    disabled = false,
    compact = false,
}) => {
    const score = calculateCVSSScore(metrics);
    const severity = getSeverityFromScore(score);
    const vector = generateCVSSVector(metrics);

    const handleMetricChange = (metric: keyof CVSSMetrics, value: string) => {
        onMetricsChange({
            ...metrics,
            [metric]: value,
        });
    };

    const metricGroups = [
        { title: 'Exploitability Metrics', metrics: ['AV', 'AC', 'PR', 'UI'] as const },
        { title: 'Scope', metrics: ['S'] as const },
        { title: 'Impact Metrics', metrics: ['C', 'I', 'A'] as const },
    ];

    return (
        <div className={`space-y-4 ${compact ? 'text-sm' : ''}`}>
            {/* Score Display */}
            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-200">
                <div className="flex items-center gap-3">
                    <Calculator className="w-5 h-5 text-indigo-600" />
                    <span className="font-medium text-slate-700">CVSS 3.1 Base Score</span>
                </div>
                <div className="flex items-center gap-3">
                    <span className={`text-2xl font-bold ${severity === 'Critical' ? 'text-purple-600' :
                        severity === 'High' ? 'text-red-600' :
                            severity === 'Medium' ? 'text-orange-600' :
                                severity === 'Low' ? 'text-yellow-600' :
                                    'text-blue-600'
                        }`}>
                        {score}
                    </span>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${getSeverityColor(severity)}`}>
                        {severity}
                    </span>
                </div>
            </div>

            {/* Metrics Grid */}
            {metricGroups.map((group) => (
                <div key={group.title}>
                    <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
                        {group.title}
                    </h4>
                    <div className={`grid gap-3 ${compact ? 'grid-cols-2' : 'grid-cols-1 sm:grid-cols-2'}`}>
                        {group.metrics.map((metric) => (
                            <div key={metric} className="space-y-1">
                                <label className="block text-sm font-medium text-slate-600">
                                    {CVSS_LABELS[metric].label} ({metric})
                                </label>
                                <select
                                    value={metrics[metric]}
                                    onChange={(e) => handleMetricChange(metric, e.target.value)}
                                    disabled={disabled}
                                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm
                    focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500
                    disabled:bg-slate-100 disabled:cursor-not-allowed"
                                >
                                    {(Object.entries(CVSS_LABELS[metric].options) as [string, string][]).map(([value, label]) => (
                                        <option key={value} value={value}>
                                            {label} ({value})
                                        </option>
                                    ))}
                                </select>
                            </div>
                        ))}
                    </div>
                </div>
            ))}

            {/* Vector String */}
            <div className="p-3 bg-slate-900 text-slate-100 rounded-lg font-mono text-xs overflow-x-auto">
                <span className="text-slate-400">Vector: </span>
                {vector}
            </div>
        </div>
    );
};

export default CVSSCalculator;
