import React, { useState } from 'react';
import { Share2, Link, QrCode, Copy, Check, ExternalLink, Eye } from 'lucide-react';
import { Project } from '../../types';

interface ShareModalProps {
    isOpen: boolean;
    onClose: () => void;
    project: Project;
}

const ShareModal: React.FC<ShareModalProps> = ({ isOpen, onClose, project }) => {
    const [copied, setCopied] = useState(false);
    const [activeTab, setActiveTab] = useState<'link' | 'qr' | 'export'>('link');

    if (!isOpen) return null;

    // Generate shareable data
    const shareData = {
        id: project.id,
        name: project.name,
        description: project.description,
        testCases: project.testCases.map(tc => ({
            title: tc.title,
            wstgId: tc.wstgId,
            status: tc.status,
            severity: tc.severity,
            target: tc.target
        })),
        exportedAt: Date.now()
    };

    const shareJson = JSON.stringify(shareData, null, 2);
    const shareUrl = `data:application/json;base64,${btoa(unescape(encodeURIComponent(shareJson)))}`;

    const handleCopy = () => {
        navigator.clipboard.writeText(shareJson);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleDownload = () => {
        const blob = new Blob([shareJson], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${project.name.replace(/\s+/g, '_')}_share.json`;
        a.click();
        URL.revokeObjectURL(url);
    };

    // Simple QR code generation using a service
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(shareUrl)}`;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
            onClick={onClose}
        >
            <div
                className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden"
                onClick={e => e.stopPropagation()}
            >
                {/* Header */}
                <div className="px-6 py-4 border-b border-slate-200">
                    <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                        <Share2 className="w-5 h-5 text-indigo-600" />
                        Chia sẻ Project
                    </h2>
                    <p className="text-sm text-slate-500 mt-1">{project.name}</p>
                </div>

                {/* Tabs */}
                <div className="flex border-b border-slate-200">
                    {[
                        { id: 'link', label: 'Copy Data', icon: Link },
                        { id: 'qr', label: 'QR Code', icon: QrCode },
                        { id: 'export', label: 'Export File', icon: ExternalLink },
                    ].map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id as any)}
                            className={`flex-1 py-3 text-sm font-medium flex items-center justify-center gap-2 transition-colors ${activeTab === tab.id
                                    ? 'text-indigo-600 border-b-2 border-indigo-600'
                                    : 'text-slate-500 hover:text-slate-700'
                                }`}
                        >
                            <tab.icon className="w-4 h-4" />
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Content */}
                <div className="p-6">
                    {activeTab === 'link' && (
                        <div className="space-y-4">
                            <p className="text-sm text-slate-600">
                                Copy dữ liệu project để chia sẻ với đồng nghiệp
                            </p>
                            <div className="bg-slate-100 rounded-lg p-3 max-h-40 overflow-auto">
                                <pre className="text-xs text-slate-600 whitespace-pre-wrap break-all">
                                    {shareJson.slice(0, 500)}...
                                </pre>
                            </div>
                            <button
                                onClick={handleCopy}
                                className={`w-full py-3 rounded-lg font-medium flex items-center justify-center gap-2 transition-colors ${copied
                                        ? 'bg-green-100 text-green-700'
                                        : 'bg-indigo-600 text-white hover:bg-indigo-700'
                                    }`}
                            >
                                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                                {copied ? 'Đã copy!' : 'Copy JSON'}
                            </button>
                        </div>
                    )}

                    {activeTab === 'qr' && (
                        <div className="text-center space-y-4">
                            <p className="text-sm text-slate-600">
                                Quét QR code để nhận dữ liệu project
                            </p>
                            <div className="inline-block p-4 bg-white rounded-xl border border-slate-200 shadow-sm">
                                <img
                                    src={qrUrl}
                                    alt="QR Code"
                                    className="w-48 h-48"
                                />
                            </div>
                            <p className="text-xs text-slate-400">
                                QR chứa link tới dữ liệu project
                            </p>
                        </div>
                    )}

                    {activeTab === 'export' && (
                        <div className="space-y-4">
                            <p className="text-sm text-slate-600">
                                Tải xuống file JSON để chia sẻ hoặc backup
                            </p>
                            <div className="p-4 bg-slate-50 rounded-lg">
                                <div className="flex items-center gap-3">
                                    <div className="p-3 bg-indigo-100 rounded-lg text-indigo-600">
                                        <ExternalLink className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <div className="font-medium text-slate-900">
                                            {project.name.replace(/\s+/g, '_')}_share.json
                                        </div>
                                        <div className="text-xs text-slate-500">
                                            {project.testCases.length} test cases • {(shareJson.length / 1024).toFixed(1)} KB
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <button
                                onClick={handleDownload}
                                className="w-full py-3 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 flex items-center justify-center gap-2"
                            >
                                <ExternalLink className="w-4 h-4" />
                                Tải xuống
                            </button>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="px-6 py-4 border-t border-slate-200 bg-slate-50">
                    <button
                        onClick={onClose}
                        className="w-full py-2 text-slate-600 hover:bg-slate-200 rounded-lg transition-colors"
                    >
                        Đóng
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ShareModal;
