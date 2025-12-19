/**
 * Export utilities for Jira, Notion, and enhanced CSV
 */
import { Project, ProjectTestCase, TestStatus } from '../types';

interface JiraIssue {
    summary: string;
    description: string;
    priority: string;
    labels: string[];
    components: string[];
}

/**
 * Generate Jira-compatible issue format
 */
export function generateJiraIssues(project: Project): JiraIssue[] {
    return project.testCases
        .filter(tc => tc.status === TestStatus.COMPLETED && tc.severity !== 'Info')
        .map(tc => ({
            summary: `[SECURITY] ${tc.wstgId}: ${tc.title}`,
            description: formatJiraDescription(tc),
            priority: mapSeverityToJiraPriority(tc.severity),
            labels: ['security', 'pentest', tc.wstgId.split('-')[1].toLowerCase(), ...(tc.tags || [])],
            components: ['Security']
        }));
}

function formatJiraDescription(tc: ProjectTestCase): string {
    let desc = `h2. Mô tả\n${tc.vulnDescription || tc.description}\n\n`;

    if (tc.target) {
        desc += `h2. Target\n${tc.target}\n\n`;
    }

    if (tc.impact) {
        desc += `h2. Ảnh hưởng\n${tc.impact}\n\n`;
    }

    if (tc.poc) {
        desc += `h2. Proof of Concept\n{code}\n${tc.poc}\n{code}\n\n`;
    }

    if (tc.recommendation) {
        desc += `h2. Khuyến nghị khắc phục\n${tc.recommendation}\n\n`;
    }

    if (tc.cvssScore) {
        desc += `h2. CVSS Score\n*${tc.cvssScore}* (${tc.severity})\n`;
        if (tc.cvssVector) {
            desc += `Vector: ${tc.cvssVector}\n`;
        }
    }

    desc += `\n----\n_Test ID: ${tc.wstgId} | OWASP WSTG v4.2_`;

    return desc;
}

function mapSeverityToJiraPriority(severity: string): string {
    switch (severity) {
        case 'Critical': return 'Highest';
        case 'High': return 'High';
        case 'Medium': return 'Medium';
        case 'Low': return 'Low';
        default: return 'Lowest';
    }
}

/**
 * Export Jira issues as JSON (for bulk import)
 */
export function exportJiraJSON(project: Project): void {
    const issues = generateJiraIssues(project);
    const blob = new Blob([JSON.stringify(issues, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${project.name}_jira_issues.json`;
    a.click();
    URL.revokeObjectURL(url);
}

/**
 * Generate Notion-compatible Markdown
 */
export function generateNotionMarkdown(project: Project): string {
    const completedTests = project.testCases.filter(tc => tc.status === TestStatus.COMPLETED);
    const date = new Date().toLocaleDateString('vi-VN');

    let md = `# 🔐 ${project.name}\n\n`;
    md += `**Ngày báo cáo:** ${date}\n\n`;
    md += `---\n\n`;

    // Summary table
    md += `## 📊 Tổng quan\n\n`;
    md += `| Metric | Value |\n`;
    md += `| --- | --- |\n`;
    md += `| Tổng Test Cases | ${project.testCases.length} |\n`;
    md += `| Hoàn thành | ${completedTests.length} |\n`;
    md += `| Critical | ${completedTests.filter(tc => tc.severity === 'Critical').length} |\n`;
    md += `| High | ${completedTests.filter(tc => tc.severity === 'High').length} |\n`;
    md += `| Medium | ${completedTests.filter(tc => tc.severity === 'Medium').length} |\n`;
    md += `| Low | ${completedTests.filter(tc => tc.severity === 'Low').length} |\n\n`;

    // Findings by severity
    const severityOrder = ['Critical', 'High', 'Medium', 'Low', 'Info'];

    severityOrder.forEach(severity => {
        const tests = completedTests.filter(tc => tc.severity === severity);
        if (tests.length === 0) return;

        const emoji = severity === 'Critical' ? '🔴' :
            severity === 'High' ? '🟠' :
                severity === 'Medium' ? '🟡' :
                    severity === 'Low' ? '🔵' : '⚪';

        md += `## ${emoji} ${severity} (${tests.length})\n\n`;

        tests.forEach(tc => {
            md += `### ${tc.wstgId}: ${tc.title}\n\n`;

            if (tc.target) {
                md += `**Target:** \`${tc.target}\`\n\n`;
            }

            if (tc.vulnDescription || tc.description) {
                md += `**Mô tả:**\n${tc.vulnDescription || tc.description}\n\n`;
            }

            if (tc.impact) {
                md += `**Ảnh hưởng:**\n${tc.impact}\n\n`;
            }

            if (tc.poc) {
                md += `**PoC:**\n\`\`\`\n${tc.poc}\n\`\`\`\n\n`;
            }

            if (tc.recommendation) {
                md += `**Khuyến nghị:**\n${tc.recommendation}\n\n`;
            }

            if (tc.cvssScore) {
                md += `**CVSS:** ${tc.cvssScore}\n\n`;
            }

            md += `---\n\n`;
        });
    });

    md += `\n_Được tạo bởi OWASP WSTG v4.2 Assistant_`;

    return md;
}

/**
 * Export as Notion Markdown file
 */
export function exportNotionMarkdown(project: Project): void {
    const md = generateNotionMarkdown(project);
    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${project.name}_notion.md`;
    a.click();
    URL.revokeObjectURL(url);
}

/**
 * Enhanced CSV export with all fields
 */
export function exportEnhancedCSV(project: Project): void {
    const headers = [
        'WSTG ID',
        'Title',
        'Status',
        'Severity',
        'CVSS Score',
        'CVSS Vector',
        'Target',
        'Description',
        'Vulnerability Description',
        'Impact',
        'PoC',
        'Recommendation',
        'Tags',
        'Created At'
    ];

    const escapeCSV = (value: string | undefined | null): string => {
        if (!value) return '';
        const str = String(value);
        if (str.includes(',') || str.includes('"') || str.includes('\n')) {
            return `"${str.replace(/"/g, '""')}"`;
        }
        return str;
    };

    const rows = project.testCases.map(tc => [
        tc.wstgId,
        tc.title,
        tc.status,
        tc.severity,
        tc.cvssScore || '',
        tc.cvssVector || '',
        tc.target || '',
        tc.description,
        tc.vulnDescription || '',
        tc.impact || '',
        tc.poc || '',
        tc.recommendation || '',
        (tc.tags || []).join('; '),
        tc.createdAt ? new Date(tc.createdAt).toISOString() : ''
    ].map(escapeCSV));

    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');

    // Use BOM for Excel compatibility with UTF-8
    const BOM = '\uFEFF';
    const blob = new Blob([BOM + csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${project.name}_enhanced.csv`;
    a.click();
    URL.revokeObjectURL(url);
}

/**
 * Copy to clipboard as Markdown table
 */
export async function copyAsMarkdownTable(project: Project): Promise<void> {
    const completedTests = project.testCases.filter(tc => tc.status === TestStatus.COMPLETED);

    let md = `| WSTG ID | Title | Severity | CVSS | Target |\n`;
    md += `| --- | --- | --- | --- | --- |\n`;

    completedTests.forEach(tc => {
        md += `| ${tc.wstgId} | ${tc.title} | ${tc.severity} | ${tc.cvssScore || 'N/A'} | ${tc.target || 'N/A'} |\n`;
    });

    await navigator.clipboard.writeText(md);
}
