import React, { useState, useRef } from 'react';
import { Upload, FileJson, X, AlertCircle, CheckCircle, FileText } from 'lucide-react';
import { importFromFile } from '../../utils/import';
import { ProjectTestCase } from '../../types';

interface ImportModalProps {
    isOpen: boolean;
    onClose: () => void;
    onImport: (testCases: Omit<ProjectTestCase, 'id' | 'projectId' | 'createdAt'>[]) => void;
    projectId: string;
}

const ImportModal: React.FC<ImportModalProps> = ({ isOpen, onClose, onImport, projectId }) => {
    const [isDragging, setIsDragging] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [preview, setPreview] = useState<Omit<ProjectTestCase, 'id' | 'projectId' | 'createdAt'>[] | null>(null);
    const [fileName, setFileName] = useState<string>('');
    const fileInputRef = useRef<HTMLInputElement>(null);

    if (!isOpen) return null;

    const handleFile = (file: File) => {
        setError(null);
        setFileName(file.name);

        const reader = new FileReader();
        reader.onload = (e) => {
            const content = e.target?.result as string;
            const testCases = importFromFile(content, file.name, projectId);

            if (testCases && testCases.length > 0) {
                setPreview(testCases);
            } else {
                setError('Không thể phân tích file. Đảm bảo đây là file Burp Suite XML hoặc OWASP ZAP JSON.');
                setPreview(null);
            }
        };
        reader.onerror = () => {
            setError('Lỗi đọc file.');
        };
        reader.readAsText(file);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);

        const file = e.dataTransfer.files[0];
        if (file) handleFile(file);
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) handleFile(file);
    };

    const handleImport = () => {
        if (preview) {
            onImport(preview);
            onClose();
        }
    };

    const reset = () => {
        setPreview(null);
        setFileName('');
        setError(null);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[80vh] overflow-hidden">
                {/* Header */}
                <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                    <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                        <Upload className="w-5 h-5 text-indigo-600" />
                        Import từ Tools
                    </h2>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 overflow-auto max-h-[60vh]">
                    {!preview ? (
                        <>
                            {/* Drop zone */}
                            <div
                                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                                onDragLeave={() => setIsDragging(false)}
                                onDrop={handleDrop}
                                onClick={() => fileInputRef.current?.click()}
                                className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${isDragging
                                        ? 'border-indigo-500 bg-indigo-50'
                                        : 'border-slate-300 hover:border-indigo-400 hover:bg-slate-50'
                                    }`}
                            >
                                <Upload className={`w-12 h-12 mx-auto mb-4 ${isDragging ? 'text-indigo-500' : 'text-slate-400'}`} />
                                <p className="text-lg font-medium text-slate-700">
                                    Kéo thả file hoặc click để chọn
                                </p>
                                <p className="text-sm text-slate-500 mt-2">
                                    Hỗ trợ: Burp Suite XML, OWASP ZAP JSON
                                </p>
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept=".xml,.json"
                                    onChange={handleFileSelect}
                                    className="hidden"
                                />
                            </div>

                            {/* Supported formats */}
                            <div className="mt-6 grid grid-cols-2 gap-4">
                                <div className="p-4 bg-slate-50 rounded-lg">
                                    <div className="flex items-center gap-2 mb-2">
                                        <FileText className="w-5 h-5 text-orange-500" />
                                        <span className="font-medium text-slate-700">Burp Suite</span>
                                    </div>
                                    <p className="text-sm text-slate-500">
                                        Export từ Proxy → HTTP history → Save items (XML)
                                    </p>
                                </div>
                                <div className="p-4 bg-slate-50 rounded-lg">
                                    <div className="flex items-center gap-2 mb-2">
                                        <FileJson className="w-5 h-5 text-green-500" />
                                        <span className="font-medium text-slate-700">OWASP ZAP</span>
                                    </div>
                                    <p className="text-sm text-slate-500">
                                        Report → Generate JSON Report
                                    </p>
                                </div>
                            </div>

                            {/* Error */}
                            {error && (
                                <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
                                    <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                                    <div>
                                        <p className="font-medium text-red-800">Import thất bại</p>
                                        <p className="text-sm text-red-600">{error}</p>
                                    </div>
                                </div>
                            )}
                        </>
                    ) : (
                        <>
                            {/* Preview */}
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-2">
                                    <CheckCircle className="w-5 h-5 text-green-500" />
                                    <span className="font-medium text-slate-700">
                                        Tìm thấy {preview.length} test cases từ {fileName}
                                    </span>
                                </div>
                                <button onClick={reset} className="text-sm text-indigo-600 hover:underline">
                                    Chọn file khác
                                </button>
                            </div>

                            <div className="border border-slate-200 rounded-lg overflow-hidden">
                                <table className="w-full text-sm">
                                    <thead className="bg-slate-50">
                                        <tr>
                                            <th className="text-left px-4 py-2 font-medium text-slate-600">Title</th>
                                            <th className="text-left px-4 py-2 font-medium text-slate-600">WSTG</th>
                                            <th className="text-left px-4 py-2 font-medium text-slate-600">Severity</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {preview.slice(0, 10).map((tc, i) => (
                                            <tr key={i} className="border-t border-slate-100">
                                                <td className="px-4 py-2 truncate max-w-xs">{tc.title}</td>
                                                <td className="px-4 py-2 font-mono text-xs">{tc.wstgId}</td>
                                                <td className="px-4 py-2">
                                                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${tc.severity === 'High' || tc.severity === 'Critical'
                                                            ? 'bg-red-100 text-red-700'
                                                            : tc.severity === 'Medium'
                                                                ? 'bg-orange-100 text-orange-700'
                                                                : 'bg-slate-100 text-slate-600'
                                                        }`}>
                                                        {tc.severity}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                {preview.length > 10 && (
                                    <div className="text-center py-2 text-sm text-slate-500 bg-slate-50">
                                        ... và {preview.length - 10} mục khác
                                    </div>
                                )}
                            </div>
                        </>
                    )}
                </div>

                {/* Footer */}
                <div className="px-6 py-4 border-t border-slate-200 flex justify-end gap-3">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                    >
                        Hủy
                    </button>
                    {preview && (
                        <button
                            onClick={handleImport}
                            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2"
                        >
                            <Upload className="w-4 h-4" />
                            Import {preview.length} test cases
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ImportModal;
