import React, { useMemo } from 'react';
import { Project, TestStatus } from '../types';
import {
    BarChart3, PieChart, Activity, TrendingUp,
    CheckCircle, Clock, XCircle, AlertTriangle,
    Target, Shield, Zap
} from 'lucide-react';

interface DashboardProps {
    projects: Project[];
}

const Dashboard: React.FC<DashboardProps> = ({ projects }) => {
    // Calculate statistics
    const stats = useMemo(() => {
        let totalTests = 0;
        let completed = 0;
        let inProgress = 0;
        let notBug = 0;
        let notStarted = 0;

        const severityCounts = { Critical: 0, High: 0, Medium: 0, Low: 0, Info: 0 };
        const categoryStats: Record<string, number> = {};
        const recentActivity: { date: string; count: number }[] = [];

        // Last 7 days activity
        const last7Days = Array.from({ length: 7 }, (_, i) => {
            const date = new Date();
            date.setDate(date.getDate() - (6 - i));
            return date.toISOString().split('T')[0];
        });
        const activityMap = Object.fromEntries(last7Days.map(d => [d, 0]));

        projects.forEach(project => {
            project.testCases.forEach(tc => {
                totalTests++;

                // Status counts
                switch (tc.status) {
                    case TestStatus.COMPLETED:
                        completed++;
                        severityCounts[tc.severity]++;
                        break;
                    case TestStatus.IN_PROGRESS: inProgress++; break;
                    case TestStatus.NOT_BUG: notBug++; break;
                    default: notStarted++;
                }

                // Category stats from WSTG ID
                const category = tc.wstgId.split('-')[1] || 'OTHER';
                categoryStats[category] = (categoryStats[category] || 0) + 1;

                // Activity tracking
                const createdDate = new Date(tc.createdAt).toISOString().split('T')[0];
                if (activityMap[createdDate] !== undefined) {
                    activityMap[createdDate]++;
                }
            });
        });

        last7Days.forEach(date => {
            recentActivity.push({ date, count: activityMap[date] });
        });

        return {
            totalProjects: projects.length,
            totalTests,
            completed,
            inProgress,
            notBug,
            notStarted,
            severityCounts,
            categoryStats,
            recentActivity,
            completionRate: totalTests > 0 ? Math.round((completed / totalTests) * 100) : 0,
            vulnerabilityRate: totalTests > 0 ? Math.round((completed / totalTests) * 100) : 0,
        };
    }, [projects]);

    // Chart colors
    const severityColors = {
        Critical: '#9333ea',
        High: '#dc2626',
        Medium: '#ea580c',
        Low: '#ca8a04',
        Info: '#2563eb'
    };

    const statusColors = {
        completed: '#22c55e',
        inProgress: '#f59e0b',
        notBug: '#64748b',
        notStarted: '#e2e8f0'
    };

    return (
        <div className="p-6 overflow-auto h-full bg-gradient-to-br from-slate-50 to-slate-100">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-3">
                    <BarChart3 className="w-7 h-7 text-indigo-600" />
                    Dashboard
                </h1>
                <p className="text-slate-500 mt-1">Tổng quan tiến độ kiểm thử bảo mật</p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <StatCard
                    icon={<Target className="w-6 h-6" />}
                    label="Tổng Projects"
                    value={stats.totalProjects}
                    color="indigo"
                />
                <StatCard
                    icon={<Shield className="w-6 h-6" />}
                    label="Tổng Test Cases"
                    value={stats.totalTests}
                    color="blue"
                />
                <StatCard
                    icon={<CheckCircle className="w-6 h-6" />}
                    label="Hoàn thành"
                    value={stats.completed}
                    subValue={`${stats.completionRate}%`}
                    color="green"
                />
                <StatCard
                    icon={<AlertTriangle className="w-6 h-6" />}
                    label="Vulnerabilities"
                    value={stats.severityCounts.Critical + stats.severityCounts.High}
                    subValue="Critical + High"
                    color="red"
                />
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                {/* Severity Distribution */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                    <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                        <PieChart className="w-5 h-5 text-indigo-500" />
                        Phân bổ theo Severity
                    </h3>
                    <div className="space-y-3">
                        {Object.entries(stats.severityCounts).map(([severity, count]) => (
                            <div key={severity} className="flex items-center gap-3">
                                <div
                                    className="w-4 h-4 rounded-full"
                                    style={{ backgroundColor: severityColors[severity as keyof typeof severityColors] }}
                                />
                                <span className="text-sm font-medium text-slate-700 w-20">{severity}</span>
                                <div className="flex-1 h-6 bg-slate-100 rounded-full overflow-hidden">
                                    <div
                                        className="h-full rounded-full transition-all duration-500"
                                        style={{
                                            width: `${stats.completed > 0 ? (count / stats.completed) * 100 : 0}%`,
                                            backgroundColor: severityColors[severity as keyof typeof severityColors]
                                        }}
                                    />
                                </div>
                                <span className="text-sm font-bold text-slate-900 w-8 text-right">{count}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Status Distribution */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                    <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                        <Activity className="w-5 h-5 text-indigo-500" />
                        Trạng thái Test Cases
                    </h3>
                    <div className="grid grid-cols-2 gap-4">
                        <StatusCard
                            icon={<CheckCircle className="w-5 h-5 text-green-500" />}
                            label="Completed"
                            value={stats.completed}
                            color="green"
                        />
                        <StatusCard
                            icon={<Clock className="w-5 h-5 text-yellow-500" />}
                            label="In Progress"
                            value={stats.inProgress}
                            color="yellow"
                        />
                        <StatusCard
                            icon={<XCircle className="w-5 h-5 text-slate-500" />}
                            label="Not Bug"
                            value={stats.notBug}
                            color="slate"
                        />
                        <StatusCard
                            icon={<Zap className="w-5 h-5 text-slate-400" />}
                            label="Not Started"
                            value={stats.notStarted}
                            color="slate"
                        />
                    </div>
                </div>
            </div>

            {/* Activity Chart */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-8">
                <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-indigo-500" />
                    Hoạt động 7 ngày gần nhất
                </h3>
                <div className="flex items-end justify-between h-32 gap-2">
                    {stats.recentActivity.map((day, i) => (
                        <div key={i} className="flex-1 flex flex-col items-center gap-2">
                            <div
                                className="w-full bg-indigo-500 rounded-t transition-all duration-300 hover:bg-indigo-600"
                                style={{
                                    height: `${Math.max(day.count * 20, 4)}px`,
                                    minHeight: '4px'
                                }}
                                title={`${day.count} test cases`}
                            />
                            <span className="text-xs text-slate-500">
                                {new Date(day.date).toLocaleDateString('vi-VN', { weekday: 'short' })}
                            </span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Category Stats */}
            {Object.keys(stats.categoryStats).length > 0 && (
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                    <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                        <Shield className="w-5 h-5 text-indigo-500" />
                        Test Cases theo WSTG Category
                    </h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
                        {Object.entries(stats.categoryStats).map(([category, count]) => (
                            <div
                                key={category}
                                className="bg-slate-50 rounded-lg p-3 text-center hover:bg-slate-100 transition-colors"
                            >
                                <div className="text-2xl font-bold text-indigo-600">{count}</div>
                                <div className="text-xs text-slate-500 font-medium">{category}</div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Empty State */}
            {stats.totalTests === 0 && (
                <div className="text-center py-12 text-slate-400">
                    <BarChart3 className="w-16 h-16 mx-auto mb-4 opacity-50" />
                    <p className="text-lg">Chưa có dữ liệu</p>
                    <p className="text-sm">Tạo project và thêm test cases để xem thống kê</p>
                </div>
            )}
        </div>
    );
};

// Stat Card Component
const StatCard: React.FC<{
    icon: React.ReactNode;
    label: string;
    value: number;
    subValue?: string;
    color: 'indigo' | 'blue' | 'green' | 'red' | 'yellow';
}> = ({ icon, label, value, subValue, color }) => {
    const colorClasses = {
        indigo: 'bg-indigo-50 text-indigo-600',
        blue: 'bg-blue-50 text-blue-600',
        green: 'bg-green-50 text-green-600',
        red: 'bg-red-50 text-red-600',
        yellow: 'bg-yellow-50 text-yellow-600',
    };

    return (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 hover:shadow-md transition-shadow">
            <div className={`w-12 h-12 rounded-lg flex items-center justify-center mb-3 ${colorClasses[color]}`}>
                {icon}
            </div>
            <div className="text-2xl font-bold text-slate-900">{value}</div>
            <div className="text-sm text-slate-500">{label}</div>
            {subValue && <div className="text-xs text-slate-400 mt-1">{subValue}</div>}
        </div>
    );
};

// Status Card Component
const StatusCard: React.FC<{
    icon: React.ReactNode;
    label: string;
    value: number;
    color: string;
}> = ({ icon, label, value }) => (
    <div className="bg-slate-50 rounded-lg p-4 flex items-center gap-3">
        {icon}
        <div>
            <div className="text-xl font-bold text-slate-900">{value}</div>
            <div className="text-xs text-slate-500">{label}</div>
        </div>
    </div>
);

export default Dashboard;
