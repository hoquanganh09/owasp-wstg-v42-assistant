import React, { useState, useMemo } from 'react';
import { Plus, X, Sparkles, Loader2 } from 'lucide-react';
import { WSTG_CATEGORIES } from '../../constants';
import { ProjectTestCase, TestStatus } from '../../types';
import {
    validateTestTitle,
    validateWSTGId,
    validateTestDescription,
    ValidationResult
} from '../../utils/validation';

// ============ Types ============

interface TestCaseFormData {
    title: string;
    wstgId: string;
    description: string;
    target: string;
    severity: ProjectTestCase['severity'];
}

interface TestCaseFormProps {
    onSubmit: (data: Omit<ProjectTestCase, 'id' | 'projectId' | 'createdAt'>) => void;
    onCancel: () => void;
    initialData?: Partial<TestCaseFormData>;
    isEdit?: boolean;
}

interface AIAnalysisModalProps {
    isOpen: boolean;
    onClose: () => void;
    onAnalyze: (rawRequest: string, target: string) => Promise<void>;
    isAnalyzing: boolean;
}

// ============ Validation Hook ============

const useFormValidation = (data: TestCaseFormData) => {
    return useMemo(() => {
        const errors: Partial<Record<keyof TestCaseFormData, string>> = {};

        const titleResult = validateTestTitle(data.title);
        if (!titleResult.isValid) errors.title = titleResult.error;

        const wstgResult = validateWSTGId(data.wstgId);
        if (!wstgResult.isValid) errors.wstgId = wstgResult.error;

        const descResult = validateTestDescription(data.description);
        if (!descResult.isValid) errors.description = descResult.error;

        return {
            errors,
            isValid: Object.keys(errors).length === 0,
        };
    }, [data]);
};

// ============ Main Form Component ============

const TestCaseForm: React.FC<TestCaseFormProps> = ({
    onSubmit,
    onCancel,
    initialData,
    isEdit = false,
}) => {
    const [formData, setFormData] = useState<TestCaseFormData>({
        title: initialData?.title || '',
        wstgId: initialData?.wstgId || '',
        description: initialData?.description || '',
        target: initialData?.target || '',
        severity: initialData?.severity || 'Info',
    });

    const [touched, setTouched] = useState<Set<keyof TestCaseFormData>>(new Set());

    // Flatten WSTG tests for dropdown
    const allWstgTests = useMemo(() => {
        return WSTG_CATEGORIES.flatMap(c => c.tests);
    }, []);

    const { errors, isValid } = useFormValidation(formData);

    const handleChange = (field: keyof TestCaseFormData, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleBlur = (field: keyof TestCaseFormData) => {
        setTouched(prev => new Set(prev).add(field));
    };

    const handleWstgSelect = (wstgId: string) => {
        const wstgTest = allWstgTests.find(t => t.id === wstgId);
        setFormData(prev => ({
            ...prev,
            wstgId,
            title: prev.title || wstgTest?.title || '',
            description: prev.description || wstgTest?.description || '',
        }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        // Mark all fields as touched
        setTouched(new Set(['title', 'wstgId', 'description', 'target', 'severity']));

        if (!isValid) return;

        onSubmit({
            title: formData.title.trim(),
            wstgId: formData.wstgId.toUpperCase().trim(),
            description: formData.description,
            target: formData.target.trim(),
            severity: formData.severity,
            status: TestStatus.NOT_STARTED,
            notes: '',
        });
    };

    const getFieldError = (field: keyof TestCaseFormData): string | null => {
        return touched.has(field) && errors[field] ? errors[field]! : null;
    };

    return (
        <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-slate-800">
                    {isEdit ? 'Chỉnh sửa Test Case' : 'Thêm Test Case Mới'}
                </h3>
                <button
                    type="button"
                    onClick={onCancel}
                    className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors"
                >
                    <X size={18} className="text-slate-500" />
                </button>
            </div>

            <div className="space-y-4">
                {/* WSTG ID Select */}
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                        Mã WSTG <span className="text-red-500">*</span>
                    </label>
                    <select
                        value={formData.wstgId}
                        onChange={(e) => handleWstgSelect(e.target.value)}
                        onBlur={() => handleBlur('wstgId')}
                        className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${getFieldError('wstgId') ? 'border-red-300 bg-red-50' : 'border-slate-300'
                            }`}
                    >
                        <option value="">-- Chọn bài kiểm tra WSTG --</option>
                        {WSTG_CATEGORIES.map(cat => (
                            <optgroup key={cat.id} label={cat.name}>
                                {cat.tests.map(test => (
                                    <option key={test.id} value={test.id}>
                                        {test.id} - {test.title}
                                    </option>
                                ))}
                            </optgroup>
                        ))}
                    </select>
                    {getFieldError('wstgId') && (
                        <p className="text-red-500 text-xs mt-1">{getFieldError('wstgId')}</p>
                    )}
                </div>

                {/* Title */}
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                        Tiêu đề <span className="text-red-500">*</span>
                    </label>
                    <input
                        type="text"
                        value={formData.title}
                        onChange={(e) => handleChange('title', e.target.value)}
                        onBlur={() => handleBlur('title')}
                        placeholder="VD: Test SQL Injection trên form đăng nhập"
                        className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${getFieldError('title') ? 'border-red-300 bg-red-50' : 'border-slate-300'
                            }`}
                    />
                    {getFieldError('title') && (
                        <p className="text-red-500 text-xs mt-1">{getFieldError('title')}</p>
                    )}
                </div>

                {/* Target */}
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                        Chức năng / Endpoint
                    </label>
                    <input
                        type="text"
                        value={formData.target}
                        onChange={(e) => handleChange('target', e.target.value)}
                        placeholder="VD: POST /api/login hoặc Trang đăng nhập"
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                </div>

                {/* Description */}
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                        Mô tả chi tiết
                    </label>
                    <textarea
                        value={formData.description}
                        onChange={(e) => handleChange('description', e.target.value)}
                        onBlur={() => handleBlur('description')}
                        placeholder="Mô tả các bước thực hiện test..."
                        rows={3}
                        className={`w-full px-3 py-2 border rounded-lg text-sm resize-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${getFieldError('description') ? 'border-red-300 bg-red-50' : 'border-slate-300'
                            }`}
                    />
                    {getFieldError('description') && (
                        <p className="text-red-500 text-xs mt-1">{getFieldError('description')}</p>
                    )}
                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-2">
                    <button
                        type="submit"
                        disabled={!formData.title.trim() || !formData.wstgId}
                        className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                    >
                        <Plus size={18} />
                        {isEdit ? 'Lưu thay đổi' : 'Thêm Test Case'}
                    </button>
                    <button
                        type="button"
                        onClick={onCancel}
                        className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-medium transition-colors"
                    >
                        Hủy
                    </button>
                </div>
            </div>
        </form>
    );
};

// ============ AI Analysis Modal ============

export const AIAnalysisModal: React.FC<AIAnalysisModalProps> = ({
    isOpen,
    onClose,
    onAnalyze,
    isAnalyzing,
}) => {
    const [rawRequest, setRawRequest] = useState('');
    const [target, setTarget] = useState('');

    if (!isOpen) return null;

    const handleAnalyze = async () => {
        await onAnalyze(rawRequest, target);
        setRawRequest('');
        setTarget('');
    };

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden">
                {/* Header */}
                <div className="px-6 py-4 border-b border-slate-200 bg-gradient-to-r from-purple-50 to-indigo-50">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl flex items-center justify-center">
                                <Sparkles className="w-5 h-5 text-white" />
                            </div>
                            <div>
                                <h2 className="text-lg font-bold text-slate-900">Phân tích Request với AI</h2>
                                <p className="text-sm text-slate-500">Gemini sẽ tự động tạo test cases từ HTTP request</p>
                            </div>
                        </div>
                        <button
                            onClick={onClose}
                            disabled={isAnalyzing}
                            className="p-2 hover:bg-slate-200 rounded-full transition-colors disabled:opacity-50"
                        >
                            <X size={20} className="text-slate-500" />
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div className="p-6 space-y-4">
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">
                            HTTP Request (Raw)
                        </label>
                        <textarea
                            value={rawRequest}
                            onChange={(e) => setRawRequest(e.target.value)}
                            placeholder={`Paste raw HTTP request từ Burp Suite hoặc ZAP...

Ví dụ:
POST /api/login HTTP/1.1
Host: example.com
Content-Type: application/json

{"username":"admin","password":"123456"}`}
                            rows={12}
                            className="w-full px-4 py-3 border border-slate-300 rounded-xl font-mono text-sm bg-slate-50 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none"
                            disabled={isAnalyzing}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">
                            Chức năng / Target (Tùy chọn)
                        </label>
                        <input
                            type="text"
                            value={target}
                            onChange={(e) => setTarget(e.target.value)}
                            placeholder="VD: Đăng nhập Admin, API thanh toán..."
                            className="w-full px-4 py-3 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                            disabled={isAnalyzing}
                        />
                        <p className="text-xs text-slate-500 mt-1">
                            Nếu không nhập, AI sẽ tự phát hiện từ request.
                        </p>
                    </div>
                </div>

                {/* Footer */}
                <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex justify-end gap-3">
                    <button
                        onClick={onClose}
                        disabled={isAnalyzing}
                        className="px-4 py-2 text-slate-600 hover:bg-slate-200 rounded-lg transition-colors disabled:opacity-50"
                    >
                        Hủy
                    </button>
                    <button
                        onClick={handleAnalyze}
                        disabled={!rawRequest.trim() || isAnalyzing}
                        className="flex items-center gap-2 px-5 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 disabled:from-slate-400 disabled:to-slate-500 text-white rounded-lg font-medium transition-all disabled:cursor-not-allowed"
                    >
                        {isAnalyzing ? (
                            <>
                                <Loader2 size={18} className="animate-spin" />
                                Đang phân tích...
                            </>
                        ) : (
                            <>
                                <Sparkles size={18} />
                                Phân tích với AI
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default TestCaseForm;
