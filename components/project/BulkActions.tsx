import React, { useState } from 'react';
import { CheckSquare, Square, Trash2, Edit2, Copy, ArrowRight, X } from 'lucide-react';
import { ProjectTestCase, TestStatus, Project } from '../../types';
import { ConfirmModal } from '../common';

interface BulkActionsProps {
    testCases: ProjectTestCase[];
    selectedIds: Set<string>;
    onToggleSelect: (id: string) => void;
    onSelectAll: () => void;
    onClearSelection: () => void;
    onBulkStatusChange: (ids: string[], status: TestStatus) => void;
    onBulkDelete: (ids: string[]) => void;
    onBulkClone: (ids: string[], targetProjectId: string) => void;
    projects: Project[];
    currentProjectId: string;
}

const BulkActions: React.FC<BulkActionsProps> = ({
    testCases,
    selectedIds,
    onToggleSelect,
    onSelectAll,
    onClearSelection,
    onBulkStatusChange,
    onBulkDelete,
    onBulkClone,
    projects,
    currentProjectId
}) => {
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [showCloneModal, setShowCloneModal] = useState(false);
    const [cloneTargetProject, setCloneTargetProject] = useState('');

    const selectedCount = selectedIds.size;
    const allSelected = selectedCount === testCases.length && testCases.length > 0;

    const handleBulkDelete = () => {
        onBulkDelete(Array.from(selectedIds));
        setShowDeleteModal(false);
        onClearSelection();
    };

    const handleClone = () => {
        if (cloneTargetProject) {
            onBulkClone(Array.from(selectedIds), cloneTargetProject);
            setShowCloneModal(false);
            setCloneTargetProject('');
            onClearSelection();
        }
    };

    if (selectedCount === 0) {
        return (
            <div className="flex items-center gap-2 text-sm text-slate-500">
                <button
                    onClick={onSelectAll}
                    className="flex items-center gap-1 px-3 py-1.5 hover:bg-slate-100 rounded transition-colors"
                >
                    <Square className="w-4 h-4" />
                    Chọn tất cả
                </button>
            </div>
        );
    }

    return (
        <>
            <div className="flex items-center gap-2 p-3 bg-indigo-50 border border-indigo-200 rounded-lg animate-fade-in">
                <button
                    onClick={allSelected ? onClearSelection : onSelectAll}
                    className="flex items-center gap-1 px-3 py-1.5 text-indigo-700 hover:bg-indigo-100 rounded transition-colors"
                >
                    {allSelected ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4" />}
                    {allSelected ? 'Bỏ chọn' : 'Chọn tất cả'}
                </button>

                <span className="text-sm font-medium text-indigo-700">
                    Đã chọn {selectedCount} test cases
                </span>

                <div className="flex-1" />

                {/* Status Change */}
                <select
                    onChange={(e) => {
                        if (e.target.value) {
                            onBulkStatusChange(Array.from(selectedIds), e.target.value as TestStatus);
                            onClearSelection();
                        }
                    }}
                    className="px-3 py-1.5 text-sm bg-white border border-indigo-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    defaultValue=""
                >
                    <option value="" disabled>Đổi trạng thái...</option>
                    <option value={TestStatus.NOT_STARTED}>Not Started</option>
                    <option value={TestStatus.IN_PROGRESS}>In Progress</option>
                    <option value={TestStatus.COMPLETED}>Completed</option>
                    <option value={TestStatus.NOT_BUG}>Not Bug</option>
                </select>

                {/* Clone to Project */}
                <button
                    onClick={() => setShowCloneModal(true)}
                    className="flex items-center gap-1 px-3 py-1.5 text-sm bg-white text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
                >
                    <Copy className="w-4 h-4" />
                    Clone
                </button>

                {/* Delete */}
                <button
                    onClick={() => setShowDeleteModal(true)}
                    className="flex items-center gap-1 px-3 py-1.5 text-sm bg-red-50 text-red-600 border border-red-200 rounded-lg hover:bg-red-100 transition-colors"
                >
                    <Trash2 className="w-4 h-4" />
                    Xóa
                </button>

                {/* Clear Selection */}
                <button
                    onClick={onClearSelection}
                    className="p-1.5 text-slate-500 hover:bg-slate-200 rounded transition-colors"
                >
                    <X className="w-4 h-4" />
                </button>
            </div>

            {/* Delete Confirmation */}
            <ConfirmModal
                isOpen={showDeleteModal}
                title="Xóa test cases"
                message={`Bạn có chắc muốn xóa ${selectedCount} test cases đã chọn?`}
                confirmLabel="Xóa"
                variant="danger"
                onConfirm={handleBulkDelete}
                onCancel={() => setShowDeleteModal(false)}
            />

            {/* Clone Modal */}
            {showCloneModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6">
                        <h3 className="text-lg font-bold text-slate-900 mb-4">Clone Test Cases</h3>
                        <p className="text-slate-600 text-sm mb-4">
                            Clone {selectedCount} test cases sang project khác
                        </p>

                        <select
                            value={cloneTargetProject}
                            onChange={(e) => setCloneTargetProject(e.target.value)}
                            className="w-full p-3 border border-slate-300 rounded-lg mb-4 focus:ring-2 focus:ring-indigo-500"
                        >
                            <option value="">Chọn project đích...</option>
                            {projects
                                .filter(p => p.id !== currentProjectId)
                                .map(p => (
                                    <option key={p.id} value={p.id}>{p.name}</option>
                                ))
                            }
                        </select>

                        <div className="flex gap-3">
                            <button
                                onClick={() => setShowCloneModal(false)}
                                className="flex-1 py-2.5 text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200"
                            >
                                Hủy
                            </button>
                            <button
                                onClick={handleClone}
                                disabled={!cloneTargetProject}
                                className="flex-1 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Clone
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default BulkActions;
