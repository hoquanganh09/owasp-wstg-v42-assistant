import React, { useMemo, useState } from 'react';
import {
    Search, Filter, CheckSquare, Square, ChevronDown,
    ExternalLink, Edit2, Copy, Trash2, Eye, Clock, Check, Ban,
    Tag, Target, AlertTriangle
} from 'lucide-react';
import { ProjectTestCase, TestStatus } from '../../types';
import { WSTG_CATEGORIES } from '../../constants';

// ============ Types ============

interface FilterState {
    search: string;
    status: string;
    target: string;
    tags: string[];
}

interface TestCaseListProps {
    testCases: ProjectTestCase[];
    selectedIds: Set<string>;
    onToggleSelect: (id: string) => void;
    onSelectAll: () => void;
    onClearSelection: () => void;
    onStatusChange: (testCase: ProjectTestCase, newStatus: TestStatus) => void;
    onEdit: (testCase: ProjectTestCase) => void;
    onDuplicate: (testCaseId: string) => void;
    onDelete: (testCaseId: string) => void;
    onViewReport: (testCase: ProjectTestCase) => void;
}

// ============ Helpers ============

const getStatusConfig = (status: TestStatus) => {
    switch (status) {
        case TestStatus.COMPLETED:
            return { icon: Check, color: 'text-green-600 bg-green-100', label: 'Hoàn thành' };
        case TestStatus.IN_PROGRESS:
            return { icon: Clock, color: 'text-yellow-600 bg-yellow-100', label: 'Đang thực hiện' };
        case TestStatus.NOT_BUG:
            return { icon: Ban, color: 'text-slate-500 bg-slate-100', label: 'Không lỗi' };
        default:
            return { icon: Clock, color: 'text-slate-400 bg-slate-50', label: 'Chưa bắt đầu' };
    }
};

const getSeverityColor = (severity: string): string => {
    switch (severity) {
        case 'Critical': return 'bg-purple-100 text-purple-800 border-purple-200';
        case 'High': return 'bg-red-100 text-red-800 border-red-200';
        case 'Medium': return 'bg-orange-100 text-orange-800 border-orange-200';
        case 'Low': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
        default: return 'bg-blue-100 text-blue-800 border-blue-200';
    }
};

const getWstgInfo = (wstgId: string) => {
    for (const category of WSTG_CATEGORIES) {
        const test = category.tests.find(t => t.id === wstgId);
        if (test) return test;
    }
    return null;
};

// ============ Component ============

const TestCaseList: React.FC<TestCaseListProps> = ({
    testCases,
    selectedIds,
    onToggleSelect,
    onSelectAll,
    onClearSelection,
    onStatusChange,
    onEdit,
    onDuplicate,
    onDelete,
    onViewReport,
}) => {
    // Filter state
    const [filters, setFilters] = useState<FilterState>({
        search: '',
        status: 'ALL',
        target: 'ALL',
        tags: [],
    });

    const [showFilters, setShowFilters] = useState(false);
    const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'severity' | 'status'>('newest');

    // Extract unique values for filter dropdowns
    const uniqueTargets = useMemo(() => {
        const targets = new Set(testCases.map(tc => tc.target).filter(Boolean));
        return Array.from(targets) as string[];
    }, [testCases]);

    const allTags = useMemo(() => {
        const tags = new Set<string>();
        testCases.forEach(tc => tc.tags?.forEach(t => tags.add(t)));
        return Array.from(tags);
    }, [testCases]);

    // Severity order for sorting
    const severityOrder: Record<string, number> = { 'Critical': 0, 'High': 1, 'Medium': 2, 'Low': 3, 'Info': 4 };
    const statusOrder: Record<string, number> = { 'IN_PROGRESS': 0, 'NOT_STARTED': 1, 'COMPLETED': 2, 'NOT_BUG': 3 };

    // Filtered and sorted test cases
    const filteredTestCases = useMemo(() => {
        let result = testCases.filter(tc => {
            const matchesSearch =
                tc.title.toLowerCase().includes(filters.search.toLowerCase()) ||
                tc.wstgId.toLowerCase().includes(filters.search.toLowerCase()) ||
                tc.description.toLowerCase().includes(filters.search.toLowerCase()) ||
                (tc.target && tc.target.toLowerCase().includes(filters.search.toLowerCase()));

            const matchesStatus = filters.status === 'ALL' || tc.status === filters.status;
            const matchesTarget = filters.target === 'ALL' || tc.target === filters.target;
            const matchesTags = filters.tags.length === 0 ||
                filters.tags.some(tag => tc.tags?.includes(tag));

            return matchesSearch && matchesStatus && matchesTarget && matchesTags;
        });

        // Sort
        result.sort((a, b) => {
            switch (sortBy) {
                case 'oldest':
                    return a.createdAt - b.createdAt;
                case 'severity':
                    return (severityOrder[a.severity] ?? 5) - (severityOrder[b.severity] ?? 5);
                case 'status':
                    return (statusOrder[a.status] ?? 4) - (statusOrder[b.status] ?? 4);
                case 'newest':
                default:
                    return b.createdAt - a.createdAt;
            }
        });

        return result;
    }, [testCases, filters, sortBy]);

    const isAllSelected = filteredTestCases.length > 0 &&
        filteredTestCases.every(tc => selectedIds.has(tc.id));

    return (
        <div className="space-y-4">
            {/* Search & Filters Bar */}
            <div className="flex flex-col sm:flex-row gap-3">
                {/* Search */}
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                        type="text"
                        value={filters.search}
                        onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                        placeholder="Tìm kiếm test cases..."
                        className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                </div>

                {/* Sort Dropdown */}
                <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="px-3 py-2.5 border border-slate-300 rounded-lg text-sm text-slate-600 bg-white focus:ring-2 focus:ring-indigo-500"
                >
                    <option value="newest">Mới nhất</option>
                    <option value="oldest">Cũ nhất</option>
                    <option value="severity">Mức độ</option>
                    <option value="status">Trạng thái</option>
                </select>

                {/* Filter Toggle */}
                <button
                    onClick={() => setShowFilters(!showFilters)}
                    className={`flex items-center gap-2 px-4 py-2.5 border rounded-lg text-sm font-medium transition-colors ${showFilters ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'border-slate-300 text-slate-600 hover:bg-slate-50'
                        }`}
                >
                    <Filter size={16} />
                    Bộ lọc
                    {(filters.status !== 'ALL' || filters.target !== 'ALL' || filters.tags.length > 0) && (
                        <span className="w-2 h-2 rounded-full bg-indigo-500" />
                    )}
                </button>

                {/* Selection Toggle */}
                <button
                    onClick={isAllSelected ? onClearSelection : onSelectAll}
                    className="flex items-center gap-2 px-4 py-2.5 border border-slate-300 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
                >
                    {isAllSelected ? <CheckSquare size={16} /> : <Square size={16} />}
                    {isAllSelected ? 'Bỏ chọn' : 'Chọn tất cả'}
                </button>
            </div>

            {/* Expanded Filters */}
            {showFilters && (
                <div className="flex flex-wrap gap-3 p-4 bg-slate-50 rounded-lg border border-slate-200">
                    {/* Status Filter */}
                    <div className="flex-1 min-w-[150px]">
                        <label className="block text-xs font-medium text-slate-500 mb-1">Trạng thái</label>
                        <select
                            value={filters.status}
                            onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                        >
                            <option value="ALL">Tất cả</option>
                            <option value={TestStatus.NOT_STARTED}>Chưa bắt đầu</option>
                            <option value={TestStatus.IN_PROGRESS}>Đang thực hiện</option>
                            <option value={TestStatus.COMPLETED}>Hoàn thành</option>
                            <option value={TestStatus.NOT_BUG}>Không lỗi</option>
                        </select>
                    </div>

                    {/* Target Filter */}
                    {uniqueTargets.length > 0 && (
                        <div className="flex-1 min-w-[150px]">
                            <label className="block text-xs font-medium text-slate-500 mb-1">Chức năng</label>
                            <select
                                value={filters.target}
                                onChange={(e) => setFilters(prev => ({ ...prev, target: e.target.value }))}
                                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                            >
                                <option value="ALL">Tất cả</option>
                                {uniqueTargets.map(target => (
                                    <option key={target} value={target}>{target}</option>
                                ))}
                            </select>
                        </div>
                    )}

                    {/* Clear Filters */}
                    <div className="flex items-end">
                        <button
                            onClick={() => setFilters({ search: '', status: 'ALL', target: 'ALL', tags: [] })}
                            className="px-3 py-2 text-sm text-slate-500 hover:text-slate-700 underline"
                        >
                            Xóa bộ lọc
                        </button>
                    </div>
                </div>
            )}

            {/* Results Count */}
            <div className="flex items-center justify-between text-sm text-slate-500">
                <span>
                    {filteredTestCases.length} / {testCases.length} test cases
                    {selectedIds.size > 0 && (
                        <span className="ml-2 text-indigo-600">
                            ({selectedIds.size} đã chọn)
                        </span>
                    )}
                </span>
            </div>

            {/* Test Cases List */}
            <div className="space-y-2">
                {filteredTestCases.length === 0 ? (
                    <div className="text-center py-12 text-slate-400">
                        <Search className="w-12 h-12 mx-auto mb-3 opacity-50" />
                        <p className="font-medium">Không tìm thấy test case</p>
                        <p className="text-sm mt-1">Thử thay đổi bộ lọc hoặc thêm test case mới</p>
                    </div>
                ) : (
                    filteredTestCases.map(testCase => (
                        <TestCaseItem
                            key={testCase.id}
                            testCase={testCase}
                            isSelected={selectedIds.has(testCase.id)}
                            onToggleSelect={() => onToggleSelect(testCase.id)}
                            onStatusChange={(status) => onStatusChange(testCase, status)}
                            onEdit={() => onEdit(testCase)}
                            onDuplicate={() => onDuplicate(testCase.id)}
                            onDelete={() => onDelete(testCase.id)}
                            onViewReport={() => onViewReport(testCase)}
                        />
                    ))
                )}
            </div>
        </div>
    );
};

// ============ TestCaseItem Component ============

interface TestCaseItemProps {
    testCase: ProjectTestCase;
    isSelected: boolean;
    onToggleSelect: () => void;
    onStatusChange: (status: TestStatus) => void;
    onEdit: () => void;
    onDuplicate: () => void;
    onDelete: () => void;
    onViewReport: () => void;
}

const TestCaseItem: React.FC<TestCaseItemProps> = ({
    testCase,
    isSelected,
    onToggleSelect,
    onStatusChange,
    onEdit,
    onDuplicate,
    onDelete,
    onViewReport,
}) => {
    const [showActions, setShowActions] = useState(false);
    const statusConfig = getStatusConfig(testCase.status);
    const wstgInfo = getWstgInfo(testCase.wstgId);
    const isRecon = testCase.wstgId.startsWith('WSTG-INFO');

    return (
        <div
            className={`group p-4 border rounded-xl transition-all hover:shadow-md ${isSelected
                ? 'border-indigo-300 bg-indigo-50/50'
                : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
            onMouseEnter={() => setShowActions(true)}
            onMouseLeave={() => setShowActions(false)}
        >
            <div className="flex items-start gap-3">
                {/* Checkbox */}
                <button
                    onClick={onToggleSelect}
                    className="mt-1 flex-shrink-0"
                >
                    {isSelected ? (
                        <CheckSquare className="w-5 h-5 text-indigo-600" />
                    ) : (
                        <Square className="w-5 h-5 text-slate-400" />
                    )}
                </button>

                {/* Main Content */}
                <div className="flex-1 min-w-0">
                    {/* Header */}
                    <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap mb-1">
                                {/* WSTG Badge */}
                                <span className="inline-flex items-center px-2 py-0.5 rounded font-mono text-xs bg-indigo-100 text-indigo-700">
                                    {testCase.wstgId}
                                </span>

                                {/* Severity Badge */}
                                <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${getSeverityColor(testCase.severity)}`}>
                                    {testCase.severity}
                                    {testCase.cvssScore !== undefined && !isRecon && ` (${testCase.cvssScore})`}
                                </span>

                                {/* AI Tag */}
                                {testCase.tags?.includes('AI') && (
                                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs bg-purple-100 text-purple-700">
                                        AI
                                    </span>
                                )}
                            </div>

                            {/* Title */}
                            <h4 className="font-semibold text-slate-900 truncate">{testCase.title}</h4>

                            {/* Target */}
                            {testCase.target && (
                                <div className="flex items-center gap-1 mt-1 text-sm text-slate-500">
                                    <Target size={12} />
                                    <span className="truncate">{testCase.target}</span>
                                </div>
                            )}
                        </div>

                        {/* Status Dropdown */}
                        <div className="flex-shrink-0">
                            <select
                                value={testCase.status}
                                onChange={(e) => onStatusChange(e.target.value as TestStatus)}
                                className={`text-xs font-medium px-2 py-1 rounded-lg border-none cursor-pointer ${statusConfig.color}`}
                            >
                                <option value={TestStatus.NOT_STARTED}>Chưa bắt đầu</option>
                                <option value={TestStatus.IN_PROGRESS}>Đang thực hiện</option>
                                <option value={TestStatus.COMPLETED}>Hoàn thành</option>
                                <option value={TestStatus.NOT_BUG}>Không lỗi</option>
                            </select>
                        </div>
                    </div>

                    {/* Description Preview */}
                    {testCase.description && (
                        <p className="text-sm text-slate-500 line-clamp-2 mb-2">
                            {testCase.description}
                        </p>
                    )}

                    {/* Timestamp */}
                    <div className="flex items-center gap-3 text-xs text-slate-400 mb-2">
                        <span className="flex items-center gap-1">
                            <Clock size={12} />
                            Tạo: {new Date(testCase.createdAt).toLocaleDateString('vi-VN')}
                        </span>
                    </div>

                    {/* Actions */}
                    <div className={`flex items-center gap-1 transition-opacity ${showActions ? 'opacity-100' : 'opacity-0'}`}>
                        {testCase.status === TestStatus.COMPLETED && (
                            <button
                                onClick={onViewReport}
                                className="flex items-center gap-1 px-2 py-1 text-xs text-indigo-600 hover:bg-indigo-50 rounded transition-colors"
                            >
                                <Eye size={14} />
                                Xem báo cáo
                            </button>
                        )}

                        {wstgInfo && (
                            <a
                                href={`https://owasp.org/www-project-web-security-testing-guide/v42/${testCase.wstgId.replace('WSTG-', '').replace('-', '/')}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-1 px-2 py-1 text-xs text-slate-500 hover:bg-slate-100 rounded transition-colors"
                            >
                                <ExternalLink size={14} />
                                OWASP
                            </a>
                        )}

                        <button
                            onClick={onEdit}
                            className="flex items-center gap-1 px-2 py-1 text-xs text-slate-500 hover:bg-slate-100 rounded transition-colors"
                        >
                            <Edit2 size={14} />
                            Sửa
                        </button>

                        <button
                            onClick={onDuplicate}
                            className="flex items-center gap-1 px-2 py-1 text-xs text-slate-500 hover:bg-slate-100 rounded transition-colors"
                        >
                            <Copy size={14} />
                            Nhân bản
                        </button>

                        <button
                            onClick={onDelete}
                            className="flex items-center gap-1 px-2 py-1 text-xs text-red-500 hover:bg-red-50 rounded transition-colors"
                        >
                            <Trash2 size={14} />
                            Xóa
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TestCaseList;
