import React from 'react';
import { Globe, Zap, ShoppingCart, Shield, Smartphone, FileText, Plus } from 'lucide-react';
import { ProjectTemplate } from '../../types';
import { PROJECT_TEMPLATES } from '../../data/templates';

interface TemplateSelectorProps {
    onSelectTemplate: (template: ProjectTemplate) => void;
    onSkip: () => void;
}

const ICONS: Record<string, React.ReactNode> = {
    Globe: <Globe className="w-8 h-8" />,
    Zap: <Zap className="w-8 h-8" />,
    ShoppingCart: <ShoppingCart className="w-8 h-8" />,
    Shield: <Shield className="w-8 h-8" />,
    Smartphone: <Smartphone className="w-8 h-8" />,
};

const CATEGORY_COLORS: Record<string, string> = {
    web: 'bg-blue-500',
    api: 'bg-purple-500',
    mobile: 'bg-green-500',
    custom: 'bg-slate-500',
};

const TemplateSelector: React.FC<TemplateSelectorProps> = ({ onSelectTemplate, onSkip }) => {
    return (
        <div className="p-8 max-w-4xl mx-auto">
            <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-slate-900 mb-2">Chọn Template</h2>
                <p className="text-slate-600">Bắt đầu nhanh với template có sẵn hoặc tạo project trống</p>
            </div>

            {/* Templates Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
                {PROJECT_TEMPLATES.map((template) => (
                    <button
                        key={template.id}
                        onClick={() => onSelectTemplate(template)}
                        className="group p-6 bg-white border border-slate-200 rounded-xl hover:border-indigo-400 hover:shadow-lg transition-all text-left"
                    >
                        <div className="flex items-start gap-4">
                            <div className={`p-3 rounded-xl text-white ${CATEGORY_COLORS[template.category]}`}>
                                {ICONS[template.icon] || <FileText className="w-8 h-8" />}
                            </div>
                            <div className="flex-1 min-w-0">
                                <h3 className="font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                                    {template.name}
                                </h3>
                                <p className="text-sm text-slate-500 mt-1 line-clamp-2">
                                    {template.description}
                                </p>
                                <div className="flex items-center gap-2 mt-3">
                                    <span className="text-xs font-medium text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                                        {template.testCases.length} test cases
                                    </span>
                                    {template.tags?.map((tag) => (
                                        <span key={tag} className="text-xs text-slate-400">
                                            #{tag}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </button>
                ))}

                {/* Empty Project Option */}
                <button
                    onClick={onSkip}
                    className="group p-6 bg-slate-50 border-2 border-dashed border-slate-300 rounded-xl hover:border-indigo-400 hover:bg-indigo-50 transition-all text-left"
                >
                    <div className="flex items-start gap-4">
                        <div className="p-3 rounded-xl bg-slate-200 text-slate-500 group-hover:bg-indigo-100 group-hover:text-indigo-600">
                            <Plus className="w-8 h-8" />
                        </div>
                        <div className="flex-1">
                            <h3 className="font-bold text-slate-700 group-hover:text-indigo-600 transition-colors">
                                Project Trống
                            </h3>
                            <p className="text-sm text-slate-500 mt-1">
                                Bắt đầu từ đầu, tự thêm test cases
                            </p>
                        </div>
                    </div>
                </button>
            </div>

            {/* Categories Legend */}
            <div className="flex items-center justify-center gap-6 text-sm text-slate-500">
                <span className="flex items-center gap-2">
                    <span className={`w-3 h-3 rounded-full ${CATEGORY_COLORS.web}`}></span>
                    Web
                </span>
                <span className="flex items-center gap-2">
                    <span className={`w-3 h-3 rounded-full ${CATEGORY_COLORS.api}`}></span>
                    API
                </span>
                <span className="flex items-center gap-2">
                    <span className={`w-3 h-3 rounded-full ${CATEGORY_COLORS.mobile}`}></span>
                    Mobile
                </span>
            </div>
        </div>
    );
};

export default TemplateSelector;
