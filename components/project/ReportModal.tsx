import React, { useState } from 'react';
import { X, Save, Download, FileText, Printer, AlertTriangle } from 'lucide-react';
import CVSSCalculator, {
    CVSSMetrics,
    getDefaultMetrics,
    calculateCVSSScore,
    getSeverityFromScore,
    generateCVSSVector,
    parseCVSSVector
} from './CVSSCalculator';
import { RichTextEditor } from '../common';
import { ProjectTestCase } from '../../types';

// ============ Types ============

interface ReportData {
    vulnDescription: string;
    impact: string;
    poc: string;
    recommendation: string;
    references: string;
}

interface ReportModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (data: ReportData, cvssScore: number, severity: string, cvssVector: string) => void;
    testCase: ProjectTestCase | null;
    projectName: string;
    isRecon?: boolean;
}

// ============ Component ============

const ReportModal: React.FC<ReportModalProps> = ({
    isOpen,
    onClose,
    onSave,
    testCase,
    projectName,
    isRecon = false,
}) => {
    // Initialize with existing data or defaults
    const [activeTab, setActiveTab] = useState<'details' | 'cvss'>('details');
    const [cvssMetrics, setCvssMetrics] = useState<CVSSMetrics>(() => {
        if (testCase?.cvssVector) {
            const parsed = parseCVSSVector(testCase.cvssVector);
            if (parsed) return parsed;
        }
        return getDefaultMetrics();
    });

    const [reportData, setReportData] = useState<ReportData>({
        vulnDescription: testCase?.vulnDescription || testCase?.description || '',
        impact: testCase?.impact || '',
        poc: testCase?.poc || '',
        recommendation: testCase?.recommendation || '',
        references: testCase?.references || '',
    });

    if (!isOpen || !testCase) return null;

    const score = calculateCVSSScore(cvssMetrics);
    const severity = getSeverityFromScore(score);
    const vector = generateCVSSVector(cvssMetrics);

    const handleSave = () => {
        const finalScore = isRecon ? 0 : score;
        const finalSeverity = isRecon ? 'Info' : severity;
        const finalVector = isRecon ? '' : vector;

        onSave(reportData, finalScore, finalSeverity, finalVector);
    };

    const handleExportMarkdown = () => {
        let content = '';

        if (isRecon) {
            content = `# Báo cáo Thu thập Thông tin: ${testCase.title}

**Dự án:** ${projectName}
**Chức năng/Target:** ${testCase.target || 'N/A'}
**Ngày:** ${new Date().toLocaleDateString()}
**Mã tham chiếu:** ${testCase.wstgId}

---

## 1. Tổng quan & Phân tích (Summary)
${reportData.vulnDescription || 'N/A'}

## 2. Dữ liệu thu thập được (Findings)
\`\`\`
${reportData.poc || 'N/A'}
\`\`\`
`.trim();
        } else {
            content = `# Báo cáo Lỗ hổng: ${testCase.title}

**Dự án:** ${projectName}
**Chức năng/Target:** ${testCase.target || 'N/A'}
**Ngày:** ${new Date().toLocaleDateString()}
**Mã tham chiếu:** ${testCase.wstgId}
**Mức độ nghiêm trọng:** ${severity} (CVSS: ${score})
**Vector:** \`${vector}\`

---

## 1. Mô tả (Description)
${reportData.vulnDescription || 'N/A'}

## 2. Ảnh hưởng (Impact)
${reportData.impact || 'N/A'}

## 3. Bằng chứng (Proof of Concept)
\`\`\`
${reportData.poc || 'N/A'}
\`\`\`

## 4. Khuyến nghị (Recommendation)
${reportData.recommendation || 'N/A'}

## 5. Tham khảo (References)
${reportData.references || 'N/A'}
`.trim();
        }

        const blob = new Blob([content], { type: 'text/markdown;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `${testCase.title.replace(/\s+/g, '_')}_report.md`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
                {/* Header */}
                <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
                    <div>
                        <h2 className="text-lg font-bold text-slate-900">
                            {isRecon ? 'Báo cáo Thu thập Thông tin' : 'Báo cáo Lỗ hổng Bảo mật'}
                        </h2>
                        <p className="text-sm text-slate-500 mt-0.5">
                            <span className="font-mono bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded text-xs">
                                {testCase.wstgId}
                            </span>
                            <span className="ml-2">{testCase.title}</span>
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-slate-200 rounded-full transition-colors"
                    >
                        <X size={20} className="text-slate-500" />
                    </button>
                </div>

                {/* Tabs - Only show if not recon */}
                {!isRecon && (
                    <div className="flex border-b border-slate-200">
                        <button
                            onClick={() => setActiveTab('details')}
                            className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${activeTab === 'details'
                                    ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50/50'
                                    : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
                                }`}
                        >
                            <FileText size={16} className="inline mr-2" />
                            Chi tiết Báo cáo
                        </button>
                        <button
                            onClick={() => setActiveTab('cvss')}
                            className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${activeTab === 'cvss'
                                    ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50/50'
                                    : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
                                }`}
                        >
                            <AlertTriangle size={16} className="inline mr-2" />
                            CVSS Calculator
                        </button>
                    </div>
                )}

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6">
                    {(activeTab === 'details' || isRecon) && (
                        <div className="space-y-5">
                            {/* Description */}
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-2">
                                    {isRecon ? 'Tổng quan / Phân tích (Summary)' : 'Mô tả lỗ hổng (Description)'}
                                </label>
                                <RichTextEditor
                                    value={reportData.vulnDescription}
                                    onChange={(value) => setReportData(prev => ({ ...prev, vulnDescription: value }))}
                                    placeholder={isRecon
                                        ? 'Mô tả những thông tin đã thu thập được...'
                                        : 'Mô tả chi tiết về lỗ hổng bảo mật...'
                                    }
                                />
                            </div>

                            {/* Impact - Only for vulnerabilities */}
                            {!isRecon && (
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                                        Ảnh hưởng (Impact)
                                    </label>
                                    <textarea
                                        value={reportData.impact}
                                        onChange={(e) => setReportData(prev => ({ ...prev, impact: e.target.value }))}
                                        className="w-full px-4 py-3 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none"
                                        rows={3}
                                        placeholder="Mô tả tác động của lỗ hổng đến hệ thống và người dùng..."
                                    />
                                </div>
                            )}

                            {/* PoC */}
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-2">
                                    {isRecon ? 'Dữ liệu thu thập (Findings)' : 'Bằng chứng (PoC)'}
                                </label>
                                <textarea
                                    value={reportData.poc}
                                    onChange={(e) => setReportData(prev => ({ ...prev, poc: e.target.value }))}
                                    className="w-full px-4 py-3 border border-slate-300 rounded-xl text-sm font-mono focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none bg-slate-50"
                                    rows={6}
                                    placeholder={isRecon
                                        ? 'Paste các thông tin, logs, dữ liệu đã thu thập...'
                                        : 'Paste requests, responses, commands đã thực hiện...'
                                    }
                                />
                            </div>

                            {/* Recommendation - Only for vulnerabilities */}
                            {!isRecon && (
                                <>
                                    <div>
                                        <label className="block text-sm font-semibold text-slate-700 mb-2">
                                            Khuyến nghị (Recommendation)
                                        </label>
                                        <textarea
                                            value={reportData.recommendation}
                                            onChange={(e) => setReportData(prev => ({ ...prev, recommendation: e.target.value }))}
                                            className="w-full px-4 py-3 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none"
                                            rows={3}
                                            placeholder="Đề xuất cách khắc phục lỗ hổng..."
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-semibold text-slate-700 mb-2">
                                            Tham khảo (References)
                                        </label>
                                        <textarea
                                            value={reportData.references}
                                            onChange={(e) => setReportData(prev => ({ ...prev, references: e.target.value }))}
                                            className="w-full px-4 py-3 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none"
                                            rows={2}
                                            placeholder="Links đến CWE, CVE, OWASP, hoặc tài liệu liên quan..."
                                        />
                                    </div>
                                </>
                            )}
                        </div>
                    )}

                    {activeTab === 'cvss' && !isRecon && (
                        <CVSSCalculator
                            metrics={cvssMetrics}
                            onMetricsChange={setCvssMetrics}
                        />
                    )}
                </div>

                {/* Footer */}
                <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <button
                            onClick={handleExportMarkdown}
                            className="flex items-center gap-2 px-4 py-2 text-slate-600 hover:bg-slate-200 rounded-lg transition-colors text-sm"
                        >
                            <Download size={16} />
                            Export Markdown
                        </button>
                    </div>

                    <div className="flex items-center gap-3">
                        {!isRecon && (
                            <div className="text-right mr-4">
                                <span className="text-sm text-slate-500">Score: </span>
                                <span className={`text-lg font-bold ${severity === 'Critical' ? 'text-purple-600' :
                                        severity === 'High' ? 'text-red-600' :
                                            severity === 'Medium' ? 'text-orange-600' :
                                                severity === 'Low' ? 'text-yellow-600' :
                                                    'text-blue-600'
                                    }`}>
                                    {score} ({severity})
                                </span>
                            </div>
                        )}

                        <button
                            onClick={onClose}
                            className="px-4 py-2 text-slate-600 hover:bg-slate-200 rounded-lg transition-colors"
                        >
                            Hủy
                        </button>
                        <button
                            onClick={handleSave}
                            className="flex items-center gap-2 px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors font-medium"
                        >
                            <Save size={16} />
                            Lưu & Hoàn tất
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ReportModal;
