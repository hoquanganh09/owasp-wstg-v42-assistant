import React, { useState } from 'react';
import { FolderPlus, X, Save } from 'lucide-react';
import { validateProjectName, validateProjectDescription } from '../../utils/validation';

// ============ Types ============

interface ProjectFormData {
    name: string;
    description: string;
}

interface ProjectFormProps {
    onSubmit: (name: string, description: string) => void;
    onCancel: () => void;
    initialData?: Partial<ProjectFormData>;
    existingNames?: string[];
    isEdit?: boolean;
}

// ============ Component ============

const ProjectForm: React.FC<ProjectFormProps> = ({
    onSubmit,
    onCancel,
    initialData,
    existingNames = [],
    isEdit = false,
}) => {
    const [formData, setFormData] = useState<ProjectFormData>({
        name: initialData?.name || '',
        description: initialData?.description || '',
    });

    const [errors, setErrors] = useState<Partial<ProjectFormData>>({});
    const [touched, setTouched] = useState<Set<keyof ProjectFormData>>(new Set());

    const validate = (): boolean => {
        const newErrors: Partial<ProjectFormData> = {};

        // Filter out current name if editing
        const namesToCheck = isEdit && initialData?.name
            ? existingNames.filter(n => n !== initialData.name)
            : existingNames;

        const nameResult = validateProjectName(formData.name, namesToCheck);
        if (!nameResult.isValid) {
            newErrors.name = nameResult.error;
        }

        const descResult = validateProjectDescription(formData.description);
        if (!descResult.isValid) {
            newErrors.description = descResult.error;
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleChange = (field: keyof ProjectFormData, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));

        // Clear error when user starts typing
        if (errors[field]) {
            setErrors(prev => ({ ...prev, [field]: undefined }));
        }
    };

    const handleBlur = (field: keyof ProjectFormData) => {
        setTouched(prev => new Set(prev).add(field));
        validate();
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        // Mark all as touched
        setTouched(new Set(['name', 'description']));

        if (validate()) {
            onSubmit(formData.name.trim(), formData.description.trim());
        }
    };

    const getFieldError = (field: keyof ProjectFormData): string | undefined => {
        return touched.has(field) ? errors[field] : undefined;
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            {/* Project Name */}
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Tên dự án <span className="text-red-500">*</span>
                </label>
                <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => handleChange('name', e.target.value)}
                    onBlur={() => handleBlur('name')}
                    placeholder="VD: E-commerce Security Audit"
                    autoFocus
                    className={`w-full px-4 py-3 border rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors ${getFieldError('name')
                            ? 'border-red-300 bg-red-50 focus:ring-red-500 focus:border-red-500'
                            : 'border-slate-300'
                        }`}
                />
                {getFieldError('name') && (
                    <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1">
                        <span>⚠</span> {getFieldError('name')}
                    </p>
                )}
            </div>

            {/* Description */}
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Mô tả
                </label>
                <textarea
                    value={formData.description}
                    onChange={(e) => handleChange('description', e.target.value)}
                    onBlur={() => handleBlur('description')}
                    placeholder="Mô tả ngắn về mục tiêu và phạm vi kiểm thử..."
                    rows={3}
                    className={`w-full px-4 py-3 border rounded-xl text-sm resize-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors ${getFieldError('description')
                            ? 'border-red-300 bg-red-50 focus:ring-red-500 focus:border-red-500'
                            : 'border-slate-300'
                        }`}
                />
                {getFieldError('description') && (
                    <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1">
                        <span>⚠</span> {getFieldError('description')}
                    </p>
                )}
                <p className="text-xs text-slate-400 mt-1">
                    {formData.description.length}/500 ký tự
                </p>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-2">
                <button
                    type="submit"
                    disabled={!formData.name.trim()}
                    className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
                >
                    {isEdit ? (
                        <>
                            <Save size={18} />
                            Lưu thay đổi
                        </>
                    ) : (
                        <>
                            <FolderPlus size={18} />
                            Tạo dự án
                        </>
                    )}
                </button>
                <button
                    type="button"
                    onClick={onCancel}
                    className="px-5 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-medium transition-colors"
                >
                    Hủy
                </button>
            </div>
        </form>
    );
};

export default ProjectForm;
