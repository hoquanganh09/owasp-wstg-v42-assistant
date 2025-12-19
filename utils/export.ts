/**
 * Export utilities for CSV, JSON, HTML reports
 */
import { Project, ProjectTestCase, TestStatus } from '../types';
import { downloadFile, formatDate, getSeverityColor } from './helpers';

/**
 * Export project test cases to CSV
 */
export const exportToCSV = (project: Project): void => {
    const headers = ['ID', 'Title', 'WSTG ID', 'Status', 'Severity', 'Target', 'Description', 'Notes', 'Created At'];

    const rows = project.testCases.map(tc => [
        tc.id,
        `"${tc.title.replace(/"/g, '""')}"`,
        tc.wstgId,
        tc.status,
        tc.severity,
        `"${(tc.target || '').replace(/"/g, '""')}"`,
        `"${tc.description.replace(/"/g, '""')}"`,
        `"${tc.notes.replace(/"/g, '""')}"`,
        formatDate(tc.createdAt)
    ]);

    const csvContent = [
        headers.join(','),
        ...rows.map(row => row.join(','))
    ].join('\n');

    downloadFile(csvContent, `${project.name.replace(/\s+/g, '_')}_export.csv`, 'text/csv;charset=utf-8;');
};

/**
 * Export all projects to JSON
 */
export const exportAllProjects = (projects: Project[]): void => {
    const jsonContent = JSON.stringify(projects, null, 2);
    downloadFile(jsonContent, 'wstg_projects_backup.json', 'application/json');
};

/**
 * Export single project to JSON
 */
export const exportSingleProject = (project: Project): void => {
    const jsonContent = JSON.stringify(project, null, 2);
    downloadFile(jsonContent, `${project.name.replace(/\s+/g, '_')}.json`, 'application/json');
};

/**
 * Generate HTML report for a project
 */
export const exportFullHTMLReport = (project: Project): void => {
    const vulnerabilities = project.testCases.filter(tc => tc.status === TestStatus.COMPLETED);

    const getSeverityBadge = (severity: string) => {
        const colors: Record<string, string> = {
            Critical: '#9333ea',
            High: '#dc2626',
            Medium: '#ea580c',
            Low: '#ca8a04',
            Info: '#2563eb'
        };
        return `<span style="background: ${colors[severity] || colors.Info}; color: white; padding: 2px 8px; border-radius: 4px; font-size: 12px;">${severity}</span>`;
    };

    const htmlContent = `
<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Pentest Report - ${project.name}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: #f8fafc; color: #1e293b; line-height: 1.6; }
    .container { max-width: 900px; margin: 0 auto; padding: 40px 20px; }
    .header { background: linear-gradient(135deg, #1e293b 0%, #334155 100%); color: white; padding: 40px; border-radius: 12px; margin-bottom: 30px; }
    .header h1 { font-size: 28px; margin-bottom: 8px; }
    .header p { opacity: 0.8; }
    .stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 16px; margin-bottom: 30px; }
    .stat-card { background: white; padding: 20px; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); text-align: center; }
    .stat-card .number { font-size: 32px; font-weight: bold; color: #4f46e5; }
    .stat-card .label { color: #64748b; font-size: 14px; }
    .vuln-card { background: white; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); margin-bottom: 20px; overflow: hidden; }
    .vuln-header { padding: 16px 20px; border-bottom: 1px solid #e2e8f0; display: flex; justify-content: space-between; align-items: center; }
    .vuln-title { font-weight: 600; font-size: 16px; }
    .vuln-body { padding: 20px; }
    .vuln-body h4 { color: #475569; font-size: 13px; text-transform: uppercase; margin-bottom: 8px; margin-top: 16px; }
    .vuln-body h4:first-child { margin-top: 0; }
    .vuln-body p, .vuln-body pre { color: #334155; }
    .vuln-body pre { background: #f1f5f9; padding: 12px; border-radius: 6px; overflow-x: auto; font-size: 13px; }
    .footer { text-align: center; color: #94a3b8; font-size: 12px; margin-top: 40px; padding-top: 20px; border-top: 1px solid #e2e8f0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🔒 ${project.name}</h1>
      <p>${project.description}</p>
      <p style="margin-top: 12px; font-size: 14px;">Generated: ${formatDate(Date.now())}</p>
    </div>

    <div class="stats">
      <div class="stat-card">
        <div class="number">${project.testCases.length}</div>
        <div class="label">Total Tests</div>
      </div>
      <div class="stat-card">
        <div class="number" style="color: #dc2626;">${vulnerabilities.filter(v => v.severity === 'Critical' || v.severity === 'High').length}</div>
        <div class="label">Critical/High</div>
      </div>
      <div class="stat-card">
        <div class="number" style="color: #ea580c;">${vulnerabilities.filter(v => v.severity === 'Medium').length}</div>
        <div class="label">Medium</div>
      </div>
      <div class="stat-card">
        <div class="number" style="color: #16a34a;">${vulnerabilities.filter(v => v.severity === 'Low' || v.severity === 'Info').length}</div>
        <div class="label">Low/Info</div>
      </div>
    </div>

    <h2 style="margin-bottom: 20px;">📋 Vulnerability Details</h2>
    
    ${vulnerabilities.length === 0 ? '<p style="color: #64748b;">No vulnerabilities found in this project.</p>' : ''}
    
    ${vulnerabilities.map((vuln, index) => `
    <div class="vuln-card">
      <div class="vuln-header">
        <span class="vuln-title">${index + 1}. ${vuln.title}</span>
        ${getSeverityBadge(vuln.severity)} 
      </div>
      <div class="vuln-body">
        <p><strong>WSTG ID:</strong> ${vuln.wstgId} | <strong>Target:</strong> ${vuln.target || 'N/A'}</p>
        
        ${vuln.vulnDescription ? `<h4>Description</h4><p>${vuln.vulnDescription}</p>` : ''}
        ${vuln.poc ? `<h4>Proof of Concept</h4><pre>${vuln.poc}</pre>` : ''}
        ${vuln.impact ? `<h4>Impact</h4><p>${vuln.impact}</p>` : ''}
        ${vuln.recommendation ? `<h4>Recommendation</h4><p>${vuln.recommendation}</p>` : ''}
        ${vuln.cvssVector ? `<h4>CVSS</h4><p>Vector: ${vuln.cvssVector} | Score: ${vuln.cvssScore}</p>` : ''}
      </div>
    </div>
    `).join('')}

    <div class="footer">
      Generated by OWASP WSTG v4.2 Assistant
    </div>
  </div>
</body>
</html>`;

    downloadFile(htmlContent, `${project.name.replace(/\s+/g, '_')}_report.html`, 'text/html;charset=utf-8;');
};

/**
 * Export single vulnerability to Markdown
 */
export const exportSingleReportMarkdown = (testCase: ProjectTestCase, projectName: string): void => {
    const markdown = `# ${testCase.title}

**Project:** ${projectName}  
**WSTG ID:** ${testCase.wstgId}  
**Severity:** ${testCase.severity}  
**Target:** ${testCase.target || 'N/A'}  
**CVSS:** ${testCase.cvssVector || 'N/A'} (Score: ${testCase.cvssScore || 'N/A'})

---

## Description
${testCase.vulnDescription || testCase.description}

## Proof of Concept
\`\`\`
${testCase.poc || 'N/A'}
\`\`\`

## Impact
${testCase.impact || 'N/A'}

## Recommendation
${testCase.recommendation || 'N/A'}

## References
${testCase.references || 'N/A'}

---

*Generated by OWASP WSTG v4.2 Assistant on ${formatDate(Date.now())}*
`;

    downloadFile(markdown, `${testCase.title.replace(/\s+/g, '_')}.md`, 'text/markdown;charset=utf-8;');
};

/**
 * Import projects from JSON file
 */
export const parseImportedProjects = (jsonContent: string): Project[] | null => {
    try {
        const data = JSON.parse(jsonContent);
        if (Array.isArray(data)) {
            return data.filter(p => p.id && p.name && Array.isArray(p.testCases));
        }
        if (data.id && data.name && Array.isArray(data.testCases)) {
            return [data];
        }
        return null;
    } catch {
        return null;
    }
};
