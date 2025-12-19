import React, { useMemo } from 'react';
import { Calendar, CheckCircle, Circle, Clock, AlertTriangle } from 'lucide-react';
import { Project, ProjectTestCase, TestStatus } from '../../types';

interface TimelineViewProps {
    projects: Project[];
    onSelectProject: (projectId: string) => void;
}

interface TimelineItem {
    id: string;
    type: 'project' | 'deadline' | 'completed';
    date: number;
    title: string;
    subtitle?: string;
    projectId: string;
    severity?: string;
    isOverdue?: boolean;
}

const TimelineView: React.FC<TimelineViewProps> = ({ projects, onSelectProject }) => {
    const timelineItems = useMemo(() => {
        const items: TimelineItem[] = [];

        projects.forEach(project => {
            // Project creation
            items.push({
                id: `project-${project.id}`,
                type: 'project',
                date: project.createdAt,
                title: project.name,
                subtitle: 'Dự án được tạo',
                projectId: project.id
            });

            // Project deadline
            if (project.deadline) {
                items.push({
                    id: `deadline-${project.id}`,
                    type: 'deadline',
                    date: project.deadline,
                    title: project.name,
                    subtitle: 'Deadline',
                    projectId: project.id,
                    isOverdue: project.deadline < Date.now()
                });
            }

            // Completed test cases
            project.testCases
                .filter(tc => tc.status === TestStatus.COMPLETED)
                .forEach(tc => {
                    items.push({
                        id: `tc-${tc.id}`,
                        type: 'completed',
                        date: tc.createdAt,
                        title: tc.title,
                        subtitle: `${tc.wstgId} • ${project.name}`,
                        projectId: project.id,
                        severity: tc.severity
                    });
                });
        });

        // Sort by date descending
        return items.sort((a, b) => b.date - a.date).slice(0, 50);
    }, [projects]);

    const formatDate = (timestamp: number): string => {
        const date = new Date(timestamp);
        const now = new Date();
        const diffDays = Math.floor((now.getTime() - timestamp) / (1000 * 60 * 60 * 24));

        if (diffDays === 0) return 'Hôm nay';
        if (diffDays === 1) return 'Hôm qua';
        if (diffDays < 7) return `${diffDays} ngày trước`;

        return date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
    };

    const getIcon = (item: TimelineItem) => {
        switch (item.type) {
            case 'project':
                return <Circle className="w-4 h-4 text-indigo-500" />;
            case 'deadline':
                return item.isOverdue
                    ? <AlertTriangle className="w-4 h-4 text-red-500" />
                    : <Calendar className="w-4 h-4 text-yellow-500" />;
            case 'completed':
                return <CheckCircle className="w-4 h-4 text-green-500" />;
            default:
                return <Clock className="w-4 h-4 text-slate-400" />;
        }
    };

    const getSeverityBadge = (severity?: string) => {
        if (!severity) return null;
        const colors: Record<string, string> = {
            Critical: 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300',
            High: 'bg-orange-100 text-orange-700 dark:bg-orange-900/50 dark:text-orange-300',
            Medium: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/50 dark:text-yellow-300',
            Low: 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300',
            Info: 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300'
        };
        return (
            <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${colors[severity] || colors.Info}`}>
                {severity}
            </span>
        );
    };

    if (timelineItems.length === 0) {
        return (
            <div className="text-center py-12 text-slate-500 dark:text-slate-400">
                <Clock className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>Chưa có hoạt động nào</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                <Clock className="w-5 h-5 text-indigo-500" />
                Hoạt động gần đây
            </h3>

            <div className="relative">
                {/* Timeline line */}
                <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-slate-200 dark:bg-slate-700" />

                {/* Items */}
                <div className="space-y-4">
                    {timelineItems.map((item, index) => (
                        <button
                            key={item.id}
                            onClick={() => onSelectProject(item.projectId)}
                            className="relative flex items-start gap-4 pl-10 text-left w-full hover:bg-slate-50 dark:hover:bg-slate-800/50 p-2 rounded-lg transition-colors"
                        >
                            {/* Icon */}
                            <div className="absolute left-2 w-5 h-5 bg-white dark:bg-slate-900 rounded-full flex items-center justify-center ring-2 ring-slate-200 dark:ring-slate-700">
                                {getIcon(item)}
                            </div>

                            {/* Content */}
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                    <span className="font-medium text-slate-900 dark:text-slate-100 truncate">{item.title}</span>
                                    {getSeverityBadge(item.severity)}
                                </div>
                                {item.subtitle && (
                                    <div className="text-sm text-slate-500 dark:text-slate-400">{item.subtitle}</div>
                                )}
                            </div>

                            {/* Date */}
                            <div className={`text-xs whitespace-nowrap ${item.isOverdue ? 'text-red-500' : 'text-slate-400'
                                }`}>
                                {formatDate(item.date)}
                            </div>
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default TimelineView;
