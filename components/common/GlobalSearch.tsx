import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Search, X, FileText, FolderOpen, Tag, Calendar, AlertTriangle } from 'lucide-react';
import { Project, ProjectTestCase, TestStatus } from '../../types';

interface GlobalSearchProps {
    projects: Project[];
    onSelectTestCase: (projectId: string, testCaseId: string) => void;
    onSelectProject: (projectId: string) => void;
}

interface SearchResult {
    type: 'project' | 'testcase';
    projectId: string;
    projectName: string;
    testCaseId?: string;
    title: string;
    subtitle?: string;
    severity?: string;
    status?: TestStatus;
    matchedField: string;
}

const GlobalSearch: React.FC<GlobalSearchProps> = ({ projects, onSelectTestCase, onSelectProject }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [severityFilter, setSeverityFilter] = useState<string>('ALL');
    const [statusFilter, setStatusFilter] = useState<string>('ALL');
    const [selectedIndex, setSelectedIndex] = useState(0);
    const inputRef = useRef<HTMLInputElement>(null);

    // Keyboard shortcut to open (Ctrl+Shift+F)
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'f') {
                e.preventDefault();
                setIsOpen(true);
            }
            if (e.key === 'Escape') {
                setIsOpen(false);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    useEffect(() => {
        if (isOpen && inputRef.current) {
            inputRef.current.focus();
        }
    }, [isOpen]);

    const results = useMemo(() => {
        if (!query.trim() && severityFilter === 'ALL' && statusFilter === 'ALL') {
            return [];
        }

        const searchResults: SearchResult[] = [];
        const lowerQuery = query.toLowerCase();

        projects.forEach(project => {
            // Search project name
            if (lowerQuery && project.name.toLowerCase().includes(lowerQuery)) {
                searchResults.push({
                    type: 'project',
                    projectId: project.id,
                    projectName: project.name,
                    title: project.name,
                    subtitle: `${project.testCases.length} test cases`,
                    matchedField: 'name'
                });
            }

            // Search test cases
            project.testCases.forEach(tc => {
                let matches = false;
                let matchedField = '';

                if (lowerQuery) {
                    if (tc.title.toLowerCase().includes(lowerQuery)) {
                        matches = true;
                        matchedField = 'title';
                    } else if (tc.wstgId.toLowerCase().includes(lowerQuery)) {
                        matches = true;
                        matchedField = 'wstgId';
                    } else if (tc.target?.toLowerCase().includes(lowerQuery)) {
                        matches = true;
                        matchedField = 'target';
                    } else if (tc.description.toLowerCase().includes(lowerQuery)) {
                        matches = true;
                        matchedField = 'description';
                    }
                } else {
                    matches = true; // No query, apply filters only
                }

                // Apply filters
                if (severityFilter !== 'ALL' && tc.severity !== severityFilter) {
                    matches = false;
                }
                if (statusFilter !== 'ALL' && tc.status !== statusFilter) {
                    matches = false;
                }

                if (matches) {
                    searchResults.push({
                        type: 'testcase',
                        projectId: project.id,
                        projectName: project.name,
                        testCaseId: tc.id,
                        title: tc.title,
                        subtitle: `${tc.wstgId} • ${project.name}`,
                        severity: tc.severity,
                        status: tc.status,
                        matchedField: matchedField || 'filters'
                    });
                }
            });
        });

        return searchResults.slice(0, 20);
    }, [query, projects, severityFilter, statusFilter]);

    const handleSelect = (result: SearchResult) => {
        if (result.type === 'project') {
            onSelectProject(result.projectId);
        } else if (result.testCaseId) {
            onSelectTestCase(result.projectId, result.testCaseId);
        }
        setIsOpen(false);
        setQuery('');
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setSelectedIndex(prev => Math.min(prev + 1, results.length - 1));
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setSelectedIndex(prev => Math.max(prev - 1, 0));
        } else if (e.key === 'Enter' && results[selectedIndex]) {
            handleSelect(results[selectedIndex]);
        }
    };

    const getSeverityColor = (severity?: string) => {
        switch (severity) {
            case 'Critical': return 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300';
            case 'High': return 'bg-orange-100 text-orange-700 dark:bg-orange-900/50 dark:text-orange-300';
            case 'Medium': return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/50 dark:text-yellow-300';
            case 'Low': return 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300';
            default: return 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300';
        }
    };

    // When not open, render nothing - only Ctrl+Shift+F opens it
    if (!isOpen) {
        return null;
    }

    return (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] bg-black/50 backdrop-blur-sm" onClick={() => setIsOpen(false)}>
            <div className="w-full max-w-2xl bg-white dark:bg-slate-800 rounded-xl shadow-2xl overflow-hidden" onClick={e => e.stopPropagation()}>
                {/* Search Input */}
                <div className="flex items-center gap-3 p-4 border-b border-slate-200 dark:border-slate-700">
                    <Search className="w-5 h-5 text-slate-400" />
                    <input
                        ref={inputRef}
                        type="text"
                        value={query}
                        onChange={e => { setQuery(e.target.value); setSelectedIndex(0); }}
                        onKeyDown={handleKeyDown}
                        placeholder="Tìm kiếm project, test case, WSTG ID..."
                        className="flex-1 text-lg bg-transparent text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
                    />
                    <button onClick={() => setIsOpen(false)} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded">
                        <X className="w-5 h-5 text-slate-400" />
                    </button>
                </div>

                {/* Filters */}
                <div className="flex items-center gap-3 px-4 py-2 bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-700">
                    <span className="text-xs text-slate-500 dark:text-slate-400">Filters:</span>
                    <select
                        value={severityFilter}
                        onChange={e => setSeverityFilter(e.target.value)}
                        className="text-xs px-2 py-1 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded text-slate-700 dark:text-slate-300"
                    >
                        <option value="ALL">Tất cả Severity</option>
                        <option value="Critical">Critical</option>
                        <option value="High">High</option>
                        <option value="Medium">Medium</option>
                        <option value="Low">Low</option>
                        <option value="Info">Info</option>
                    </select>
                    <select
                        value={statusFilter}
                        onChange={e => setStatusFilter(e.target.value)}
                        className="text-xs px-2 py-1 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded text-slate-700 dark:text-slate-300"
                    >
                        <option value="ALL">Tất cả Status</option>
                        <option value={TestStatus.NOT_STARTED}>Not Started</option>
                        <option value={TestStatus.IN_PROGRESS}>In Progress</option>
                        <option value={TestStatus.COMPLETED}>Completed</option>
                        <option value={TestStatus.NOT_BUG}>Not Bug</option>
                    </select>
                </div>

                {/* Results */}
                <div className="max-h-80 overflow-y-auto">
                    {results.length === 0 ? (
                        <div className="p-8 text-center text-slate-500 dark:text-slate-400">
                            {query || severityFilter !== 'ALL' || statusFilter !== 'ALL'
                                ? 'Không tìm thấy kết quả'
                                : 'Nhập từ khóa để tìm kiếm'}
                        </div>
                    ) : (
                        results.map((result, index) => (
                            <button
                                key={`${result.type}-${result.projectId}-${result.testCaseId || ''}`}
                                onClick={() => handleSelect(result)}
                                className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors ${index === selectedIndex
                                    ? 'bg-indigo-50 dark:bg-indigo-900/30'
                                    : 'hover:bg-slate-50 dark:hover:bg-slate-700/50'
                                    }`}
                            >
                                {result.type === 'project' ? (
                                    <FolderOpen className="w-5 h-5 text-indigo-500" />
                                ) : (
                                    <FileText className="w-5 h-5 text-slate-400" />
                                )}
                                <div className="flex-1 min-w-0">
                                    <div className="font-medium text-slate-900 dark:text-slate-100 truncate">{result.title}</div>
                                    {result.subtitle && (
                                        <div className="text-sm text-slate-500 dark:text-slate-400 truncate">{result.subtitle}</div>
                                    )}
                                </div>
                                {result.severity && (
                                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getSeverityColor(result.severity)}`}>
                                        {result.severity}
                                    </span>
                                )}
                            </button>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default GlobalSearch;
