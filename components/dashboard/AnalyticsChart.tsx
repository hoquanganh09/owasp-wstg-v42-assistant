import React, { useMemo } from 'react';
import { Project, TestStatus } from '../../types';
import { BarChart2, TrendingUp, PieChart, Calendar } from 'lucide-react';

interface AnalyticsChartProps {
    projects: Project[];
}

interface ChartData {
    label: string;
    value: number;
    color: string;
}

const AnalyticsChart: React.FC<AnalyticsChartProps> = ({ projects }) => {
    // Calculate statistics
    const stats = useMemo(() => {
        const allTestCases = projects.flatMap(p => p.testCases);
        const completed = allTestCases.filter(tc => tc.status === TestStatus.COMPLETED);
        const inProgress = allTestCases.filter(tc => tc.status === TestStatus.IN_PROGRESS);
        const notStarted = allTestCases.filter(tc => tc.status === TestStatus.NOT_STARTED);
        const notBug = allTestCases.filter(tc => tc.status === TestStatus.NOT_BUG);

        // Severity breakdown of completed
        const critical = completed.filter(tc => tc.severity === 'Critical').length;
        const high = completed.filter(tc => tc.severity === 'High').length;
        const medium = completed.filter(tc => tc.severity === 'Medium').length;
        const low = completed.filter(tc => tc.severity === 'Low').length;
        const info = completed.filter(tc => tc.severity === 'Info').length;

        // Project progress
        const projectProgress = projects.map(p => ({
            name: p.name,
            total: p.testCases.length,
            completed: p.testCases.filter(tc => tc.status === TestStatus.COMPLETED).length,
            progress: p.testCases.length > 0
                ? Math.round((p.testCases.filter(tc => tc.status === TestStatus.COMPLETED).length / p.testCases.length) * 100)
                : 0
        }));

        return {
            total: allTestCases.length,
            completed: completed.length,
            inProgress: inProgress.length,
            notStarted: notStarted.length,
            notBug: notBug.length,
            severity: { critical, high, medium, low, info },
            projectProgress,
            completionRate: allTestCases.length > 0
                ? Math.round((completed.length / allTestCases.length) * 100)
                : 0
        };
    }, [projects]);

    const statusData: ChartData[] = [
        { label: 'Completed', value: stats.completed, color: 'bg-green-500' },
        { label: 'In Progress', value: stats.inProgress, color: 'bg-yellow-500' },
        { label: 'Not Started', value: stats.notStarted, color: 'bg-slate-400' },
        { label: 'Not Bug', value: stats.notBug, color: 'bg-blue-400' },
    ];

    const severityData: ChartData[] = [
        { label: 'Critical', value: stats.severity.critical, color: 'bg-red-600' },
        { label: 'High', value: stats.severity.high, color: 'bg-orange-500' },
        { label: 'Medium', value: stats.severity.medium, color: 'bg-yellow-500' },
        { label: 'Low', value: stats.severity.low, color: 'bg-blue-500' },
        { label: 'Info', value: stats.severity.info, color: 'bg-slate-400' },
    ];

    const maxBarValue = Math.max(...statusData.map(d => d.value), 1);

    return (
        <div className="space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow-sm border border-slate-200 dark:border-slate-700">
                    <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-sm mb-1">
                        <BarChart2 className="w-4 h-4" />
                        Tổng Test Cases
                    </div>
                    <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">{stats.total}</div>
                </div>
                <div className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow-sm border border-slate-200 dark:border-slate-700">
                    <div className="flex items-center gap-2 text-green-600 text-sm mb-1">
                        <TrendingUp className="w-4 h-4" />
                        Hoàn thành
                    </div>
                    <div className="text-2xl font-bold text-green-600">{stats.completed}</div>
                </div>
                <div className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow-sm border border-slate-200 dark:border-slate-700">
                    <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-sm mb-1">
                        <PieChart className="w-4 h-4" />
                        Tỉ lệ hoàn thành
                    </div>
                    <div className="text-2xl font-bold text-indigo-600">{stats.completionRate}%</div>
                </div>
                <div className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow-sm border border-slate-200 dark:border-slate-700">
                    <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-sm mb-1">
                        <Calendar className="w-4 h-4" />
                        Projects
                    </div>
                    <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">{projects.length}</div>
                </div>
            </div>

            {/* Status Bar Chart */}
            <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
                <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4">Trạng thái Test Cases</h3>
                <div className="space-y-3">
                    {statusData.map(item => (
                        <div key={item.label} className="flex items-center gap-3">
                            <div className="w-24 text-sm text-slate-600 dark:text-slate-400">{item.label}</div>
                            <div className="flex-1 bg-slate-100 dark:bg-slate-700 rounded-full h-6 overflow-hidden">
                                <div
                                    className={`h-full ${item.color} rounded-full transition-all duration-500 flex items-center justify-end pr-2`}
                                    style={{ width: `${(item.value / maxBarValue) * 100}%` }}
                                >
                                    {item.value > 0 && (
                                        <span className="text-xs font-medium text-white">{item.value}</span>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Severity Breakdown */}
            <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
                <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4">Phân loại Severity (Completed)</h3>
                <div className="flex gap-2 flex-wrap">
                    {severityData.map(item => (
                        <div
                            key={item.label}
                            className="flex items-center gap-2 px-3 py-2 bg-slate-50 dark:bg-slate-700 rounded-lg"
                        >
                            <div className={`w-3 h-3 rounded-full ${item.color}`} />
                            <span className="text-sm text-slate-600 dark:text-slate-300">{item.label}</span>
                            <span className="text-sm font-bold text-slate-900 dark:text-slate-100">{item.value}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Project Progress */}
            {stats.projectProgress.length > 0 && (
                <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
                    <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4">Tiến độ theo Project</h3>
                    <div className="space-y-3">
                        {stats.projectProgress.map(proj => (
                            <div key={proj.name} className="space-y-1">
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-600 dark:text-slate-400 truncate">{proj.name}</span>
                                    <span className="text-slate-500 dark:text-slate-400">{proj.completed}/{proj.total} ({proj.progress}%)</span>
                                </div>
                                <div className="bg-slate-100 dark:bg-slate-700 rounded-full h-2 overflow-hidden">
                                    <div
                                        className="h-full bg-indigo-500 rounded-full transition-all duration-500"
                                        style={{ width: `${proj.progress}%` }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default AnalyticsChart;
