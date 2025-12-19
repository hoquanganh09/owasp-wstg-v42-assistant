import React from 'react';
import { Project, ProjectTestCase, TestStatus } from '../../types';
import { Edit2, Save, Trash2, Copy, Download, Share2, Printer, FileText, List, PieChart } from 'lucide-react';
import { VulnDatabase, KnowledgeBase, ProgressBar } from '../common';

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

interface ProjectHeaderProps {
    project: Project;
    projectStats: ProjectStats | null;
    projectViewMode: 'list' | 'dashboard';
    isEditingProject: boolean;
    editProjectName: string;
    editProjectDesc: string;
    onSetProjectViewMode: (mode: 'list' | 'dashboard') => void;
    onStartEditProject: () => void;
    onSaveEditProject: () => void;
    onCancelEditProject: () => void;
    onSetEditProjectName: (name: string) => void;
    onSetEditProjectDesc: (desc: string) => void;
    onExportHTML: () => void;
    onExportCSV: () => void;
    onDuplicateProject: (id: string) => void;
    onShare: () => void;
    onPrint: () => void;
    onDelete: () => void;
}

const ProjectHeader: React.FC<ProjectHeaderProps> = ({
    project,
    projectStats,
    projectViewMode,
    isEditingProject,
    editProjectName,
    editProjectDesc,
    onSetProjectViewMode,
    onStartEditProject,
    onSaveEditProject,
    onCancelEditProject,
    onSetEditProjectName,
    onSetEditProjectDesc,
    onExportHTML,
    onExportCSV,
    onDuplicateProject,
    onShare,
    onPrint,
    onDelete,
}) => {
    return (
        <div className="bg-white border-b border-slate-200 px-8 py-6 sticky top-0 z-10 shadow-sm">
            <div className="flex items-start justify-between">
                <div className="flex-1 mr-8">
                    <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded border border-indigo-100 uppercase tracking-wide">
                            Project
                        </span>
                        <span className="text-xs text-slate-400">
                            Created {new Date(project.createdAt).toLocaleDateString()}
                        </span>
                    </div>

                    {isEditingProject ? (
                        <div className="mt-2 space-y-2 max-w-xl">
                            <input
                                className="w-full text-lg font-bold bg-white border border-slate-300 rounded px-2 py-1 text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                                value={editProjectName}
                                onChange={e => onSetEditProjectName(e.target.value)}
                            />
                            <textarea
                                className="w-full text-sm bg-white border border-slate-300 rounded px-2 py-1 text-slate-900 resize-none h-16 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                                value={editProjectDesc}
                                onChange={e => onSetEditProjectDesc(e.target.value)}
                            />
                            <div className="flex gap-2">
                                <button
                                    onClick={onSaveEditProject}
                                    className="text-xs bg-green-600 text-white px-3 py-1.5 rounded flex items-center gap-1 hover:bg-green-700"
                                >
                                    <Save size={12} /> Lưu
                                </button>
                                <button
                                    onClick={onCancelEditProject}
                                    className="text-xs bg-slate-200 text-slate-700 px-3 py-1.5 rounded hover:bg-slate-300"
                                >
                                    Hủy
                                </button>
                            </div>
                        </div>
                    ) : (
                        <>
                            <div className="flex items-center gap-2 group">
                                <h2 className="text-2xl font-bold text-slate-900">{project.name}</h2>
                                <button
                                    onClick={onStartEditProject}
                                    className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                                    title="Chỉnh sửa thông tin dự án"
                                >
                                    <Edit2 size={16} />
                                </button>
                            </div>
                            <p className="text-slate-500 text-sm mt-1">{project.description || "Không có mô tả"}</p>

                            {/* View Switcher Tabs */}
                            <div className="flex gap-6 mt-6">
                                <button
                                    onClick={() => onSetProjectViewMode('list')}
                                    className={`pb-2 text-sm font-medium flex items-center gap-2 transition-colors relative ${projectViewMode === 'list'
                                        ? 'text-indigo-600 border-b-2 border-indigo-600'
                                        : 'text-slate-500 hover:text-slate-800'
                                        }`}
                                >
                                    <List size={16} /> Danh sách ({projectStats?.total || 0})
                                </button>
                                <button
                                    onClick={() => onSetProjectViewMode('dashboard')}
                                    className={`pb-2 text-sm font-medium flex items-center gap-2 transition-colors relative ${projectViewMode === 'dashboard'
                                        ? 'text-indigo-600 border-b-2 border-indigo-600'
                                        : 'text-slate-500 hover:text-slate-800'
                                        }`}
                                >
                                    <PieChart size={16} /> Dashboard
                                </button>
                            </div>
                        </>
                    )}
                </div>

                <div className="flex items-center gap-2 flex-wrap justify-end">
                    <button
                        onClick={onExportHTML}
                        className="flex items-center gap-2 px-3 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-lg text-sm font-medium transition-colors shadow-sm"
                        title="Xuất Báo cáo HTML Đầy đủ"
                    >
                        <FileText size={18} /> <span className="hidden sm:inline">Xuất Báo Cáo (HTML)</span>
                    </button>
                    <button
                        onClick={onExportCSV}
                        className="flex items-center gap-2 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-medium transition-colors"
                        title="Xuất Excel (CSV)"
                    >
                        <Download size={18} />
                    </button>
                    <button
                        onClick={() => onDuplicateProject(project.id)}
                        className="flex items-center gap-2 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-medium transition-colors"
                        title="Nhân bản Dự án"
                    >
                        <Copy size={18} />
                    </button>
                    <button
                        onClick={onShare}
                        className="flex items-center gap-2 px-3 py-2 bg-green-50 hover:bg-green-100 text-green-700 rounded-lg text-sm font-medium transition-colors"
                        title="Chia sẻ dự án"
                    >
                        <Share2 size={18} />
                    </button>
                    <button
                        onClick={onPrint}
                        className="flex items-center gap-2 px-3 py-2 bg-purple-50 hover:bg-purple-100 text-purple-700 rounded-lg text-sm font-medium transition-colors"
                        title="In báo cáo chuyên nghiệp"
                    >
                        <Printer size={18} />
                    </button>
                    <VulnDatabase
                        onInsertVuln={(vuln) => {
                            console.log('Insert vuln:', vuln);
                        }}
                    />
                    <KnowledgeBase />
                    <button
                        onClick={onDelete}
                        className="flex items-center gap-2 px-3 py-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg text-sm font-medium transition-colors"
                        title="Xóa dự án"
                    >
                        <Trash2 size={18} />
                    </button>
                </div>
            </div>

            {/* Progress Bar */}
            <div className="mt-4">
                <ProgressBar testCases={project.testCases} showDetails={true} />
            </div>
        </div>
    );
};

export default ProjectHeader;
