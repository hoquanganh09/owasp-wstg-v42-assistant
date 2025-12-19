import React from 'react';
import { PieChart, BarChart2, FileText } from 'lucide-react';

interface ProjectStats {
    total: number;
    completed: number;
    severityCounts: {
        Critical: number;
        High: number;
        Medium: number;
        Low: number;
        Info: number;
    };
    vulnerabilitiesFound: number;
}

interface ProjectDashboardViewProps {
    projectStats: ProjectStats;
    onExportReport: () => void;
}

const ProjectDashboardView: React.FC<ProjectDashboardViewProps> = ({
    projectStats,
    onExportReport,
}) => {
    const severityItems = [
        { label: 'Critical', count: projectStats.severityCounts.Critical, color: 'bg-red-600', bg: 'bg-red-50' },
        { label: 'High', count: projectStats.severityCounts.High, color: 'bg-orange-500', bg: 'bg-orange-50' },
        { label: 'Medium', count: projectStats.severityCounts.Medium, color: 'bg-yellow-500', bg: 'bg-yellow-50' },
        { label: 'Low', count: projectStats.severityCounts.Low, color: 'bg-blue-500', bg: 'bg-blue-50' },
        { label: 'Info', count: projectStats.severityCounts.Info, color: 'bg-slate-400', bg: 'bg-slate-50' },
    ];

    const totalWithInfo = projectStats.vulnerabilitiesFound + projectStats.severityCounts.Info;

    return (
        <div className="p-8 max-w-6xl mx-auto w-full animate-in fade-in slide-in-from-bottom-4 duration-300">
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2 mb-6">
                <PieChart size={20} className="text-indigo-500" />
                Tổng quan Dự án
            </h3>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <span className="text-slate-500 text-xs font-bold uppercase tracking-wider block mb-2">Tổng số Test Cases</span>
                    <div className="text-3xl font-bold text-slate-900">{projectStats.total}</div>
                </div>
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <span className="text-slate-500 text-xs font-bold uppercase tracking-wider block mb-2">Đã hoàn thành</span>
                    <div className="text-3xl font-bold text-green-600">{projectStats.completed}</div>
                    <div className="w-full bg-slate-100 h-1.5 mt-3 rounded-full overflow-hidden">
                        <div
                            className="bg-green-500 h-full transition-all duration-500"
                            style={{ width: `${projectStats.total ? (projectStats.completed / projectStats.total) * 100 : 0}%` }}
                        />
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <span className="text-slate-500 text-xs font-bold uppercase tracking-wider block mb-2">Lỗ hổng (Vulns)</span>
                    <div className="text-3xl font-bold text-red-600">{projectStats.vulnerabilitiesFound}</div>
                    <span className="text-xs text-slate-400">Không bao gồm mức Info</span>
                </div>
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <span className="text-slate-500 text-xs font-bold uppercase tracking-wider block mb-2">Tiến độ</span>
                    <div className="text-3xl font-bold text-indigo-600">
                        {projectStats.total ? Math.round((projectStats.completed / projectStats.total) * 100) : 0}%
                    </div>
                </div>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Severity Distribution */}
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <h4 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
                        <BarChart2 size={18} /> Phân bố Mức độ Nghiêm trọng
                    </h4>
                    <div className="space-y-4">
                        {severityItems.map(item => (
                            <div key={item.label}>
                                <div className="flex justify-between text-sm mb-1">
                                    <span className="font-medium text-slate-700">{item.label}</span>
                                    <span className="font-bold text-slate-900">{item.count}</span>
                                </div>
                                <div className={`w-full h-2.5 rounded-full ${item.bg}`}>
                                    <div
                                        className={`h-full rounded-full ${item.color} transition-all duration-500`}
                                        style={{ width: `${totalWithInfo > 0 ? (item.count / totalWithInfo) * 100 : 0}%` }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Export CTA */}
                <div className="bg-indigo-50 p-6 rounded-xl border border-indigo-100 flex flex-col justify-center items-center text-center">
                    <FileText size={48} className="text-indigo-400 mb-4" />
                    <h4 className="font-bold text-indigo-900 text-lg mb-2">Sẵn sàng báo cáo?</h4>
                    <p className="text-indigo-700 text-sm mb-6 max-w-xs">
                        Xuất toàn bộ kết quả pentest ra file HTML chuyên nghiệp để gửi cho khách hàng hoặc đội ngũ phát triển.
                    </p>
                    <button
                        onClick={onExportReport}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-lg font-bold shadow-md transition-all"
                    >
                        Xuất Báo Cáo Ngay
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ProjectDashboardView;
