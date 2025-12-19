import React from 'react';
import { ProjectTestCase, TestStatus, WSTGTest } from '../../types';
import { Edit2, Copy, Trash2, Eye, Sparkles, Globe, Clock, ExternalLink } from 'lucide-react';

interface TestCaseCardProps {
    testCase: ProjectTestCase;
    wstgInfo: WSTGTest | undefined;
    isReconTask: boolean;
    onStatusChange: (testCase: ProjectTestCase, newStatus: string) => void;
    onViewReport: (testCase: ProjectTestCase) => void;
    onEdit: (testCase: ProjectTestCase) => void;
    onDuplicate: (testCaseId: string) => void;
    onDelete: (e: React.MouseEvent, testCaseId: string) => void;
}

const TestCaseCard: React.FC<TestCaseCardProps> = ({
    testCase,
    wstgInfo,
    isReconTask,
    onStatusChange,
    onViewReport,
    onEdit,
    onDuplicate,
    onDelete,
}) => {
    const tc = testCase;

    return (
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow group">
            <div className="flex items-start justify-between">
                <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                        {/* Only show Severity if Status is Completed */}
                        {tc.status === TestStatus.COMPLETED && (
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold border uppercase tracking-wide
               ${tc.severity === 'Critical' ? 'bg-red-100 text-red-800 border-red-200' :
                                    tc.severity === 'High' ? 'bg-orange-100 text-orange-800 border-orange-200' :
                                        tc.severity === 'Medium' ? 'bg-yellow-100 text-yellow-800 border-yellow-200' :
                                            tc.severity === 'Low' ? 'bg-blue-100 text-blue-800 border-blue-200' :
                                                'bg-slate-100 text-slate-800 border-slate-200'
                                }`}>
                                {tc.severity} {tc.cvssScore ? `(${tc.cvssScore})` : ''}
                            </span>
                        )}
                        <h4 className="font-bold text-slate-900 text-lg flex items-center gap-2">
                            {tc.title}
                            {tc.tags && tc.tags.includes('AI') && (
                                <span className="bg-purple-100 text-purple-700 text-[10px] px-2 py-0.5 rounded-full border border-purple-200 flex items-center gap-1">
                                    <Sparkles size={10} /> AI
                                </span>
                            )}
                        </h4>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 mb-3">
                        {/* Target / Link Display */}
                        {tc.target && (
                            <div className="flex items-center gap-1.5 bg-green-50 text-green-700 px-2 py-1 rounded border border-green-100 text-xs font-medium" title="Target / Function">
                                <Globe size={12} />
                                {tc.target}
                            </div>
                        )}

                        {/* Mapping Info */}
                        <div className="flex items-center gap-2 bg-slate-50 p-1 px-2 rounded-lg border border-slate-100 inline-flex">
                            <span className="text-xs font-bold text-slate-500 uppercase">Mapping:</span>
                            <span className="text-xs font-mono font-bold text-indigo-600 bg-white px-1.5 py-0.5 border border-indigo-100 rounded">
                                {tc.wstgId}
                            </span>
                            <span className="text-xs text-slate-600 truncate max-w-xs border-l border-slate-200 pl-2">
                                {wstgInfo?.title || 'Unknown Ref'}
                            </span>
                        </div>
                    </div>

                    <p className="text-sm text-slate-600 whitespace-pre-wrap mb-2">{tc.description}</p>

                    {/* Timestamp */}
                    <div className="flex items-center gap-1 text-xs text-slate-400 mb-4">
                        <Clock size={12} />
                        <span>Tạo: {new Date(tc.createdAt).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })}</span>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                            <label className="text-xs font-bold text-slate-400 uppercase">Status:</label>
                            <select
                                value={tc.status}
                                onClick={(e) => e.stopPropagation()}
                                onChange={(e) => onStatusChange(tc, e.target.value)}
                                className={`text-xs font-bold px-2 py-1 rounded border cursor-pointer focus:outline-none focus:ring-1 focus:ring-indigo-500
                  ${tc.status === TestStatus.COMPLETED ? 'bg-green-50 text-green-700 border-green-200' :
                                        tc.status === TestStatus.IN_PROGRESS ? 'bg-yellow-50 text-yellow-700 border-yellow-200' :
                                            tc.status === TestStatus.NOT_BUG ? 'bg-slate-100 text-slate-500 border-slate-200 line-through' :
                                                'bg-white text-slate-700 border-slate-300'
                                    }`}
                            >
                                <option value={TestStatus.NOT_STARTED}>NOT STARTED</option>
                                <option value={TestStatus.IN_PROGRESS}>IN PROGRESS</option>
                                <option value={TestStatus.COMPLETED}>COMPLETED</option>
                                <option value={TestStatus.NOT_BUG}>NOT BUG / NON VULN</option>
                            </select>
                        </div>

                        {tc.status === TestStatus.COMPLETED && (
                            <button
                                onClick={(e) => { e.stopPropagation(); onViewReport(tc); }}
                                className="text-xs flex items-center gap-1 text-indigo-600 hover:text-indigo-800 font-bold hover:underline"
                            >
                                <Eye size={12} /> {isReconTask ? 'Xem kết quả' : 'Xem báo cáo'}
                            </button>
                        )}
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-1 ml-4">
                    <button
                        onClick={(e) => { e.stopPropagation(); onEdit(tc); }}
                        className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded transition-all"
                        title="Chỉnh sửa"
                    >
                        <Edit2 size={16} />
                    </button>
                    <button
                        onClick={(e) => { e.stopPropagation(); onDuplicate(tc.id); }}
                        className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded transition-all"
                        title="Nhân bản"
                    >
                        <Copy size={16} />
                    </button>
                    <button
                        onClick={(e) => onDelete(e, tc.id)}
                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-all"
                        title="Xóa"
                    >
                        <Trash2 size={16} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default TestCaseCard;
