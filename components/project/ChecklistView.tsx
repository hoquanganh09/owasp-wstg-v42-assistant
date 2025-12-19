import React, { useState, useMemo } from 'react';
import { Project, ProjectTestCase, TestStatus } from '../../types';
import { WSTG_CATEGORIES } from '../../constants';
import { CheckSquare, Square, ChevronDown, ChevronRight, Download, Filter } from 'lucide-react';

interface ChecklistViewProps {
    project: Project;
    onUpdateTestCase: (testCaseId: string, status: TestStatus) => void;
}

interface CategoryGroup {
    categoryId: string;
    categoryName: string;
    tests: ProjectTestCase[];
    completed: number;
    total: number;
}

const ChecklistView: React.FC<ChecklistViewProps> = ({ project, onUpdateTestCase }) => {
    const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());
    const [filterStatus, setFilterStatus] = useState<'ALL' | 'PENDING' | 'COMPLETED'>('ALL');

    // Group test cases by WSTG category
    const groupedTests = useMemo(() => {
        const groups: CategoryGroup[] = [];

        WSTG_CATEGORIES.forEach(category => {
            const categoryTests = project.testCases.filter(tc => {
                const prefix = tc.wstgId.split('-').slice(0, 2).join('-');
                return category.tests.some(t => t.id.startsWith(prefix));
            });

            if (categoryTests.length > 0) {
                groups.push({
                    categoryId: category.id,
                    categoryName: category.name,
                    tests: categoryTests,
                    completed: categoryTests.filter(tc => tc.status === TestStatus.COMPLETED || tc.status === TestStatus.NOT_BUG).length,
                    total: categoryTests.length
                });
            }
        });

        // Add uncategorized
        const categorizedIds = groups.flatMap(g => g.tests.map(t => t.id));
        const uncategorized = project.testCases.filter(tc => !categorizedIds.includes(tc.id));
        if (uncategorized.length > 0) {
            groups.push({
                categoryId: 'uncategorized',
                categoryName: 'Khác',
                tests: uncategorized,
                completed: uncategorized.filter(tc => tc.status === TestStatus.COMPLETED || tc.status === TestStatus.NOT_BUG).length,
                total: uncategorized.length
            });
        }

        return groups;
    }, [project.testCases]);

    const toggleCategory = (categoryId: string) => {
        setExpandedCategories(prev => {
            const next = new Set(prev);
            if (next.has(categoryId)) {
                next.delete(categoryId);
            } else {
                next.add(categoryId);
            }
            return next;
        });
    };

    const toggleAll = (expand: boolean) => {
        if (expand) {
            setExpandedCategories(new Set(groupedTests.map(g => g.categoryId)));
        } else {
            setExpandedCategories(new Set());
        }
    };

    const handleToggleStatus = (tc: ProjectTestCase) => {
        const isCompleted = tc.status === TestStatus.COMPLETED || tc.status === TestStatus.NOT_BUG;
        onUpdateTestCase(tc.id, isCompleted ? TestStatus.NOT_STARTED : TestStatus.COMPLETED);
    };

    const exportChecklist = () => {
        let markdown = `# Checklist: ${project.name}\n\n`;
        markdown += `Ngày: ${new Date().toLocaleDateString('vi-VN')}\n\n`;

        groupedTests.forEach(group => {
            markdown += `## ${group.categoryName} (${group.completed}/${group.total})\n\n`;
            group.tests.forEach(tc => {
                const checked = tc.status === TestStatus.COMPLETED || tc.status === TestStatus.NOT_BUG;
                markdown += `- [${checked ? 'x' : ' '}] ${tc.wstgId}: ${tc.title}\n`;
            });
            markdown += '\n';
        });

        const blob = new Blob([markdown], { type: 'text/markdown' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${project.name}_checklist.md`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const filteredGroups = useMemo(() => {
        if (filterStatus === 'ALL') return groupedTests;

        return groupedTests.map(group => ({
            ...group,
            tests: group.tests.filter(tc => {
                const isCompleted = tc.status === TestStatus.COMPLETED || tc.status === TestStatus.NOT_BUG;
                return filterStatus === 'COMPLETED' ? isCompleted : !isCompleted;
            })
        })).filter(g => g.tests.length > 0);
    }, [groupedTests, filterStatus]);

    const totalCompleted = project.testCases.filter(tc =>
        tc.status === TestStatus.COMPLETED || tc.status === TestStatus.NOT_BUG
    ).length;

    return (
        <div className="space-y-4">
            {/* Header */}
            <div className="flex items-center justify-between gap-4 flex-wrap">
                <div className="flex items-center gap-4">
                    <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                        <CheckSquare className="w-5 h-5 text-indigo-500" />
                        Checklist Mode
                    </h2>
                    <span className="text-sm text-slate-500 dark:text-slate-400">
                        {totalCompleted}/{project.testCases.length} hoàn thành
                    </span>
                </div>

                <div className="flex items-center gap-2">
                    <select
                        value={filterStatus}
                        onChange={e => setFilterStatus(e.target.value as typeof filterStatus)}
                        className="text-sm px-3 py-1.5 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg"
                    >
                        <option value="ALL">Tất cả</option>
                        <option value="PENDING">Chưa hoàn thành</option>
                        <option value="COMPLETED">Đã hoàn thành</option>
                    </select>

                    <button
                        onClick={() => toggleAll(expandedCategories.size === 0)}
                        className="text-sm px-3 py-1.5 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-600"
                    >
                        {expandedCategories.size === 0 ? 'Mở tất cả' : 'Đóng tất cả'}
                    </button>

                    <button
                        onClick={exportChecklist}
                        className="flex items-center gap-1 text-sm px-3 py-1.5 bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-300 rounded-lg hover:bg-indigo-200 dark:hover:bg-indigo-900"
                    >
                        <Download className="w-4 h-4" />
                        Export
                    </button>
                </div>
            </div>

            {/* Progress Bar */}
            <div className="bg-slate-100 dark:bg-slate-700 rounded-full h-3 overflow-hidden">
                <div
                    className="h-full bg-gradient-to-r from-indigo-500 to-green-500 transition-all duration-500"
                    style={{ width: `${(totalCompleted / Math.max(project.testCases.length, 1)) * 100}%` }}
                />
            </div>

            {/* Categories */}
            <div className="space-y-2">
                {filteredGroups.map(group => (
                    <div key={group.categoryId} className="border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden">
                        {/* Category Header */}
                        <button
                            onClick={() => toggleCategory(group.categoryId)}
                            className="w-full flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                        >
                            <div className="flex items-center gap-2">
                                {expandedCategories.has(group.categoryId) ? (
                                    <ChevronDown className="w-4 h-4 text-slate-400" />
                                ) : (
                                    <ChevronRight className="w-4 h-4 text-slate-400" />
                                )}
                                <span className="font-medium text-slate-700 dark:text-slate-300">{group.categoryName}</span>
                            </div>
                            <span className={`text-sm px-2 py-0.5 rounded-full ${group.completed === group.total
                                    ? 'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300'
                                    : 'bg-slate-200 text-slate-600 dark:bg-slate-600 dark:text-slate-300'
                                }`}>
                                {group.completed}/{group.total}
                            </span>
                        </button>

                        {/* Test Items */}
                        {expandedCategories.has(group.categoryId) && (
                            <div className="divide-y divide-slate-100 dark:divide-slate-700">
                                {group.tests.map(tc => {
                                    const isCompleted = tc.status === TestStatus.COMPLETED || tc.status === TestStatus.NOT_BUG;
                                    return (
                                        <button
                                            key={tc.id}
                                            onClick={() => handleToggleStatus(tc)}
                                            className="w-full flex items-center gap-3 p-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors text-left"
                                        >
                                            {isCompleted ? (
                                                <CheckSquare className="w-5 h-5 text-green-500 flex-shrink-0" />
                                            ) : (
                                                <Square className="w-5 h-5 text-slate-300 dark:text-slate-600 flex-shrink-0" />
                                            )}
                                            <div className="flex-1 min-w-0">
                                                <span className={`text-sm ${isCompleted ? 'line-through text-slate-400' : 'text-slate-700 dark:text-slate-300'}`}>
                                                    <span className="font-mono text-xs text-indigo-500 mr-2">{tc.wstgId}</span>
                                                    {tc.title}
                                                </span>
                                            </div>
                                            {tc.severity && tc.severity !== 'Info' && isCompleted && (
                                                <span className={`text-xs px-2 py-0.5 rounded ${tc.severity === 'Critical' ? 'bg-red-100 text-red-700' :
                                                        tc.severity === 'High' ? 'bg-orange-100 text-orange-700' :
                                                            tc.severity === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                                                                'bg-blue-100 text-blue-700'
                                                    }`}>
                                                    {tc.severity}
                                                </span>
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ChecklistView;
