/**
 * PDF and advanced report export utilities
 */
import { Project, ProjectTestCase, TestStatus } from '../types';

interface ReportOptions {
    includeExecutiveSummary?: boolean;
    includeTechnicalDetails?: boolean;
    customLogo?: string;
    companyName?: string;
    testerName?: string;
}

/**
 * Generate Executive Summary from project data
 */
export function generateExecutiveSummary(project: Project): string {
    const completed = project.testCases.filter(tc => tc.status === TestStatus.COMPLETED);
    const critical = completed.filter(tc => tc.severity === 'Critical').length;
    const high = completed.filter(tc => tc.severity === 'High').length;
    const medium = completed.filter(tc => tc.severity === 'Medium').length;
    const low = completed.filter(tc => tc.severity === 'Low').length;

    const totalVulns = critical + high + medium + low;
    const riskLevel = critical > 0 ? 'Rất cao' : high > 2 ? 'Cao' : medium > 5 ? 'Trung bình' : 'Thấp';

    return `
## Tóm tắt Quản trị (Executive Summary)

### Tổng quan
Cuộc kiểm tra bảo mật cho **${project.name}** đã được thực hiện theo chuẩn OWASP WSTG v4.2. 

### Kết quả chính
- **Tổng số test cases**: ${project.testCases.length}
- **Đã hoàn thành**: ${completed.length}
- **Lỗ hổng phát hiện**: ${totalVulns}

### Phân loại Mức độ nghiêm trọng
| Mức độ | Số lượng |
|--------|----------|
| Critical | ${critical} |
| High | ${high} |
| Medium | ${medium} |
| Low | ${low} |

### Đánh giá Rủi ro Tổng thể
**${riskLevel}**

${critical > 0 ? '⚠️ Phát hiện lỗ hổng mức Critical, cần khắc phục ngay lập tức.' : ''}
${high > 2 ? '⚠️ Nhiều lỗ hổng mức High, cần ưu tiên khắc phục.' : ''}

### Khuyến nghị
1. Khắc phục tất cả lỗ hổng Critical và High trước khi đưa lên production
2. Thực hiện kiểm tra lại sau khi khắc phục
3. Thiết lập quy trình kiểm tra bảo mật định kỳ
`.trim();
}

/**
 * Generate printable HTML report
 */
export function generatePrintableHTML(project: Project, options: ReportOptions = {}): string {
    const { companyName = 'Security Team', testerName = 'Pentester', includeExecutiveSummary = true } = options;
    const completedTests = project.testCases.filter(tc => tc.status === TestStatus.COMPLETED);
    const date = new Date().toLocaleDateString('vi-VN');

    const severityCounts = {
        Critical: completedTests.filter(tc => tc.severity === 'Critical').length,
        High: completedTests.filter(tc => tc.severity === 'High').length,
        Medium: completedTests.filter(tc => tc.severity === 'Medium').length,
        Low: completedTests.filter(tc => tc.severity === 'Low').length,
        Info: completedTests.filter(tc => tc.severity === 'Info').length,
    };

    return `
<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Báo cáo Bảo mật - ${project.name}</title>
  <style>
    @media print {
      .pagebreak { page-break-before: always; }
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Segoe UI', Arial, sans-serif; line-height: 1.6; color: #1f2937; background: #fff; }
    .container { max-width: 900px; margin: 0 auto; padding: 40px; }
    
    /* Cover Page */
    .cover { text-align: center; padding: 100px 40px; min-height: 100vh; display: flex; flex-direction: column; justify-content: center; }
    .cover h1 { font-size: 2.5em; color: #4f46e5; margin-bottom: 20px; }
    .cover .project-name { font-size: 1.8em; color: #1f2937; margin-bottom: 40px; }
    .cover .meta { color: #6b7280; font-size: 1.1em; }
    
    /* Headers */
    h1, h2, h3 { color: #1f2937; margin-top: 30px; margin-bottom: 15px; }
    h1 { font-size: 1.8em; border-bottom: 3px solid #4f46e5; padding-bottom: 10px; }
    h2 { font-size: 1.4em; color: #374151; }
    h3 { font-size: 1.1em; color: #4b5563; }
    
    /* Summary Cards */
    .summary-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; margin: 30px 0; }
    .summary-card { text-align: center; padding: 20px; border-radius: 8px; }
    .summary-card.critical { background: #fef2f2; border: 2px solid #fecaca; }
    .summary-card.high { background: #fff7ed; border: 2px solid #fed7aa; }
    .summary-card.medium { background: #fefce8; border: 2px solid #fef08a; }
    .summary-card.low { background: #eff6ff; border: 2px solid #bfdbfe; }
    .summary-card .count { font-size: 2.5em; font-weight: bold; }
    .summary-card .label { font-size: 0.9em; text-transform: uppercase; letter-spacing: 0.5px; }
    
    /* Finding Card */
    .finding { border: 1px solid #e5e7eb; border-radius: 8px; padding: 20px; margin: 20px 0; background: #fff; }
    .finding-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 15px; }
    .finding-title { font-weight: bold; font-size: 1.05em; }
    .badge { display: inline-block; padding: 4px 10px; border-radius: 4px; font-size: 0.8em; font-weight: bold; text-transform: uppercase; }
    .badge.critical { background: #fef2f2; color: #991b1b; }
    .badge.high { background: #fff7ed; color: #9a3412; }
    .badge.medium { background: #fefce8; color: #92400e; }
    .badge.low { background: #eff6ff; color: #1e40af; }
    .badge.info { background: #f3f4f6; color: #374151; }
    
    .wstg-tag { font-family: monospace; background: #eef2ff; color: #4f46e5; padding: 2px 8px; border-radius: 4px; font-size: 0.85em; margin-right: 8px; }
    
    pre { background: #1f2937; color: #f9fafb; padding: 15px; border-radius: 6px; overflow-x: auto; font-size: 0.85em; margin: 10px 0; }
    
    .section-label { font-weight: bold; color: #4b5563; font-size: 0.85em; text-transform: uppercase; margin-top: 15px; display: block; }
    
    table { width: 100%; border-collapse: collapse; margin: 20px 0; }
    th, td { padding: 10px; border: 1px solid #e5e7eb; text-align: left; }
    th { background: #f9fafb; font-weight: 600; }
    
    .footer { text-align: center; margin-top: 50px; padding-top: 20px; border-top: 1px solid #e5e7eb; color: #9ca3af; font-size: 0.85em; }
  </style>
</head>
<body>
  <!-- Cover Page -->
  <div class="cover">
    <h1>BÁO CÁO KIỂM TRA BẢO MẬT</h1>
    <div class="project-name">${project.name}</div>
    <div class="meta">
      <p><strong>Đơn vị thực hiện:</strong> ${companyName}</p>
      <p><strong>Người kiểm tra:</strong> ${testerName}</p>
      <p><strong>Ngày báo cáo:</strong> ${date}</p>
      <p style="margin-top: 20px;">Theo chuẩn OWASP Web Security Testing Guide v4.2</p>
    </div>
  </div>

  <div class="container pagebreak">
    <!-- Summary -->
    <h1>Tổng quan Kết quả</h1>
    <div class="summary-grid">
      <div class="summary-card critical">
        <div class="count" style="color: #991b1b;">${severityCounts.Critical}</div>
        <div class="label">Critical</div>
      </div>
      <div class="summary-card high">
        <div class="count" style="color: #9a3412;">${severityCounts.High}</div>
        <div class="label">High</div>
      </div>
      <div class="summary-card medium">
        <div class="count" style="color: #92400e;">${severityCounts.Medium}</div>
        <div class="label">Medium</div>
      </div>
      <div class="summary-card low">
        <div class="count" style="color: #1e40af;">${severityCounts.Low}</div>
        <div class="label">Low</div>
      </div>
    </div>

    ${includeExecutiveSummary ? `<div style="background: #f9fafb; padding: 20px; border-radius: 8px; margin: 20px 0;">${generateExecutiveSummary(project).replace(/\n/g, '<br>')}</div>` : ''}

    <!-- Findings -->
    <h1 class="pagebreak">Chi tiết Lỗ hổng</h1>
    ${completedTests.length === 0 ? '<p>Không phát hiện lỗ hổng nào.</p>' : ''}
    
    ${completedTests.map((tc, index) => `
      <div class="finding ${index > 0 && index % 3 === 0 ? 'pagebreak' : ''}">
        <div class="finding-header">
          <div>
            <span class="wstg-tag">${tc.wstgId}</span>
            <span class="finding-title">${tc.title}</span>
          </div>
          <span class="badge ${tc.severity.toLowerCase()}">${tc.severity}${tc.cvssScore ? ` (${tc.cvssScore})` : ''}</span>
        </div>
        
        ${tc.vulnDescription ? `<span class="section-label">Mô tả:</span><p>${tc.vulnDescription.replace(/\n/g, '<br>')}</p>` : ''}
        ${tc.impact ? `<span class="section-label">Ảnh hưởng:</span><p>${tc.impact.replace(/\n/g, '<br>')}</p>` : ''}
        ${tc.poc ? `<span class="section-label">Bằng chứng (PoC):</span><pre>${tc.poc}</pre>` : ''}
        ${tc.recommendation ? `<span class="section-label">Khuyến nghị:</span><p>${tc.recommendation.replace(/\n/g, '<br>')}</p>` : ''}
        ${tc.cvssVector ? `<span class="section-label">CVSS Vector:</span><code>${tc.cvssVector}</code>` : ''}
      </div>
    `).join('')}

    <div class="footer">
      <p>Được tạo bởi OWASP WSTG v4.2 Assistant</p>
      <p>${date}</p>
    </div>
  </div>
</body>
</html>
  `.trim();
}

/**
 * Export report as downloadable HTML file
 */
export function downloadReport(project: Project, options: ReportOptions = {}) {
    const html = generatePrintableHTML(project, options);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${project.name.replace(/\s+/g, '_')}_Security_Report.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

/**
 * Open report in new window for printing
 */
export function printReport(project: Project, options: ReportOptions = {}) {
    const html = generatePrintableHTML(project, options);
    const printWindow = window.open('', '_blank');
    if (printWindow) {
        printWindow.document.write(html);
        printWindow.document.close();
        printWindow.onload = () => {
            printWindow.print();
        };
    }
}
