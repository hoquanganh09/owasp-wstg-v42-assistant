import React, { useState, useMemo, useEffect } from 'react';
import { Database, Search, Plus, Trash2, Copy, Tag, AlertTriangle, ChevronDown, X } from 'lucide-react';
import { ProjectTestCase, TestStatus } from '../../types';

interface VulnEntry {
    id: string;
    wstgId: string;
    title: string;
    severity: string;
    target: string;
    description: string;
    poc: string;
    remediation: string;
    tags: string[];
    createdAt: number;
    projectName: string;
}

interface VulnDatabaseProps {
    onInsertVuln: (vuln: Partial<ProjectTestCase>) => void;
}

const VULN_DB_KEY = 'wstg_vuln_database';

const VulnDatabase: React.FC<VulnDatabaseProps> = ({ onInsertVuln }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [vulns, setVulns] = useState<VulnEntry[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedSeverity, setSelectedSeverity] = useState('ALL');
    const [expandedId, setExpandedId] = useState<string | null>(null);

    // Load from localStorage
    useEffect(() => {
        const saved = localStorage.getItem(VULN_DB_KEY);
        if (saved) {
            try {
                setVulns(JSON.parse(saved));
            } catch (e) {
                console.error(e);
            }
        }
    }, []);

    // Save to localStorage
    useEffect(() => {
        localStorage.setItem(VULN_DB_KEY, JSON.stringify(vulns));
    }, [vulns]);

    const addVuln = (testCase: ProjectTestCase, projectName: string) => {
        const entry: VulnEntry = {
            id: Date.now().toString(),
            wstgId: testCase.wstgId,
            title: testCase.title,
            severity: testCase.severity,
            target: testCase.target || '',
            description: testCase.vulnDescription || testCase.description,
            poc: testCase.poc || '',
            remediation: testCase.recommendation || '',
            tags: testCase.tags || [],
            createdAt: Date.now(),
            projectName
        };
        setVulns(prev => [entry, ...prev]);
    };

    const deleteVuln = (id: string) => {
        setVulns(prev => prev.filter(v => v.id !== id));
    };

    const useAsTemplate = (vuln: VulnEntry) => {
        onInsertVuln({
            wstgId: vuln.wstgId,
            title: vuln.title,
            severity: vuln.severity as ProjectTestCase['severity'],
            description: vuln.description,
            poc: vuln.poc,
            recommendation: vuln.remediation,
            tags: vuln.tags
        });
        setIsOpen(false);
    };

    const filteredVulns = useMemo(() => {
        return vulns.filter(v => {
            const matchesSearch = !searchQuery ||
                v.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                v.wstgId.toLowerCase().includes(searchQuery.toLowerCase()) ||
                v.target.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesSeverity = selectedSeverity === 'ALL' || v.severity === selectedSeverity;
            return matchesSearch && matchesSeverity;
        });
    }, [vulns, searchQuery, selectedSeverity]);

    const getSeverityColor = (severity: string) => {
        switch (severity) {
            case 'Critical': return 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300';
            case 'High': return 'bg-orange-100 text-orange-700 dark:bg-orange-900/50 dark:text-orange-300';
            case 'Medium': return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/50 dark:text-yellow-300';
            case 'Low': return 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300';
            default: return 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300';
        }
    };

    return (
        <>
            {/* Trigger Button */}
            <button
                onClick={() => setIsOpen(true)}
                className="flex items-center gap-2 px-3 py-2 bg-amber-50 hover:bg-amber-100 dark:bg-amber-900/30 dark:hover:bg-amber-900/50 text-amber-700 dark:text-amber-300 rounded-lg text-sm font-medium transition-colors"
                title="Vulnerability Database"
            >
                <Database className="w-4 h-4" />
                <span className="hidden sm:inline">Vuln DB</span>
                {vulns.length > 0 && (
                    <span className="bg-amber-200 dark:bg-amber-800 text-amber-800 dark:text-amber-200 text-xs px-1.5 rounded-full">
                        {vulns.length}
                    </span>
                )}
            </button>

            {/* Modal */}
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
                        {/* Header */}
                        <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
                            <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
                                <Database className="w-5 h-5" />
                                <h2 className="text-lg font-bold">Vulnerability Database</h2>
                                <span className="text-sm text-slate-500 dark:text-slate-400">({vulns.length} entries)</span>
                            </div>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Filters */}
                        <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex gap-3">
                            <div className="flex-1 relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={e => setSearchQuery(e.target.value)}
                                    placeholder="Tìm kiếm..."
                                    className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm"
                                />
                            </div>
                            <select
                                value={selectedSeverity}
                                onChange={e => setSelectedSeverity(e.target.value)}
                                className="px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm"
                            >
                                <option value="ALL">Tất cả Severity</option>
                                <option value="Critical">Critical</option>
                                <option value="High">High</option>
                                <option value="Medium">Medium</option>
                                <option value="Low">Low</option>
                                <option value="Info">Info</option>
                            </select>
                        </div>

                        {/* List */}
                        <div className="flex-1 overflow-y-auto p-4">
                            {filteredVulns.length === 0 ? (
                                <div className="text-center py-12 text-slate-400">
                                    <Database className="w-12 h-12 mx-auto mb-4 opacity-50" />
                                    <p>Chưa có vulnerability nào được lưu</p>
                                    <p className="text-sm mt-2">Hoàn thành test cases và lưu vào database để sử dụng lại</p>
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    {filteredVulns.map(vuln => (
                                        <div
                                            key={vuln.id}
                                            className="border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden"
                                        >
                                            {/* Entry Header */}
                                            <button
                                                onClick={() => setExpandedId(expandedId === vuln.id ? null : vuln.id)}
                                                className="w-full flex items-center gap-3 p-3 hover:bg-slate-50 dark:hover:bg-slate-700/50 text-left"
                                            >
                                                <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${expandedId === vuln.id ? 'rotate-180' : ''
                                                    }`} />
                                                <span className="font-mono text-xs text-indigo-600 dark:text-indigo-400">{vuln.wstgId}</span>
                                                <span className="flex-1 font-medium text-slate-800 dark:text-slate-200 truncate">{vuln.title}</span>
                                                <span className={`text-xs px-2 py-0.5 rounded ${getSeverityColor(vuln.severity)}`}>
                                                    {vuln.severity}
                                                </span>
                                            </button>

                                            {/* Entry Details */}
                                            {expandedId === vuln.id && (
                                                <div className="p-4 pt-0 space-y-3">
                                                    <div className="text-sm text-slate-600 dark:text-slate-400">
                                                        <strong>Target:</strong> {vuln.target || 'N/A'}
                                                    </div>
                                                    <div className="text-sm text-slate-600 dark:text-slate-400">
                                                        <strong>Project:</strong> {vuln.projectName}
                                                    </div>
                                                    {vuln.description && (
                                                        <div className="text-sm">
                                                            <strong className="text-slate-700 dark:text-slate-300">Mô tả:</strong>
                                                            <p className="text-slate-600 dark:text-slate-400 mt-1">{vuln.description}</p>
                                                        </div>
                                                    )}
                                                    {vuln.poc && (
                                                        <div className="text-sm">
                                                            <strong className="text-slate-700 dark:text-slate-300">PoC:</strong>
                                                            <pre className="mt-1 p-2 bg-slate-900 text-slate-100 rounded text-xs overflow-x-auto">
                                                                {vuln.poc}
                                                            </pre>
                                                        </div>
                                                    )}
                                                    <div className="flex gap-2 pt-2">
                                                        <button
                                                            onClick={() => useAsTemplate(vuln)}
                                                            className="flex items-center gap-1 px-3 py-1.5 bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 rounded text-sm hover:bg-indigo-200"
                                                        >
                                                            <Copy className="w-3 h-3" />
                                                            Sử dụng làm template
                                                        </button>
                                                        <button
                                                            onClick={() => deleteVuln(vuln.id)}
                                                            className="flex items-center gap-1 px-3 py-1.5 bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-300 rounded text-sm hover:bg-red-200"
                                                        >
                                                            <Trash2 className="w-3 h-3" />
                                                            Xóa
                                                        </button>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

// Export helper function for adding vulns
export const saveToVulnDatabase = (testCase: ProjectTestCase, projectName: string) => {
    const saved = localStorage.getItem(VULN_DB_KEY);
    const vulns: VulnEntry[] = saved ? JSON.parse(saved) : [];

    const entry: VulnEntry = {
        id: Date.now().toString(),
        wstgId: testCase.wstgId,
        title: testCase.title,
        severity: testCase.severity,
        target: testCase.target || '',
        description: testCase.vulnDescription || testCase.description,
        poc: testCase.poc || '',
        remediation: testCase.recommendation || '',
        tags: testCase.tags || [],
        createdAt: Date.now(),
        projectName
    };

    vulns.unshift(entry);
    localStorage.setItem(VULN_DB_KEY, JSON.stringify(vulns.slice(0, 100)));
};

export default VulnDatabase;
