import React, { useCallback, useState } from 'react';
import { Image, Paperclip, X, Upload } from 'lucide-react';
import { TestCaseAttachment } from '../../types';

interface ImagePasteProps {
    attachments: TestCaseAttachment[];
    onAddAttachment: (attachment: Omit<TestCaseAttachment, 'id' | 'createdAt'>) => void;
    onRemoveAttachment: (id: string) => void;
    maxSize?: number; // MB
}

const ImagePaste: React.FC<ImagePasteProps> = ({
    attachments,
    onAddAttachment,
    onRemoveAttachment,
    maxSize = 5
}) => {
    const [isDragging, setIsDragging] = useState(false);

    const processFile = useCallback((file: File) => {
        if (file.size > maxSize * 1024 * 1024) {
            alert(`File quá lớn. Tối đa ${maxSize}MB`);
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            const data = e.target?.result as string;
            onAddAttachment({
                name: file.name,
                type: file.type.startsWith('image/') ? 'image' : 'file',
                data: data,
                mimeType: file.type
            });
        };
        reader.readAsDataURL(file);
    }, [onAddAttachment, maxSize]);

    const handlePaste = useCallback((e: React.ClipboardEvent) => {
        const items = e.clipboardData.items;
        for (let i = 0; i < items.length; i++) {
            const item = items[i];
            if (item.type.startsWith('image/')) {
                const file = item.getAsFile();
                if (file) {
                    e.preventDefault();
                    processFile(file);
                }
            }
        }
    }, [processFile]);

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);

        const files = Array.from(e.dataTransfer.files);
        files.forEach(processFile);
    }, [processFile]);

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (files) {
            Array.from(files).forEach(processFile);
        }
        e.target.value = '';
    };

    return (
        <div className="space-y-3">
            {/* Drop Zone */}
            <div
                onPaste={handlePaste}
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-lg p-4 text-center transition-colors ${isDragging
                        ? 'border-indigo-500 bg-indigo-50'
                        : 'border-slate-300 hover:border-indigo-400'
                    }`}
            >
                <div className="flex items-center justify-center gap-4 text-sm text-slate-500">
                    <div className="flex items-center gap-2">
                        <Image className="w-5 h-5" />
                        <span>Paste (Ctrl+V) hoặc kéo thả ảnh</span>
                    </div>
                    <span className="text-slate-300">|</span>
                    <label className="cursor-pointer text-indigo-600 hover:underline flex items-center gap-1">
                        <Paperclip className="w-4 h-4" />
                        Chọn file
                        <input
                            type="file"
                            accept="image/*,.pdf,.txt,.doc,.docx"
                            multiple
                            onChange={handleFileSelect}
                            className="hidden"
                        />
                    </label>
                </div>
            </div>

            {/* Attachments Preview */}
            {attachments.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {attachments.map((att) => (
                        <div
                            key={att.id}
                            className="relative group border border-slate-200 rounded-lg overflow-hidden"
                        >
                            {att.type === 'image' ? (
                                <img
                                    src={att.data}
                                    alt={att.name}
                                    className="w-full h-24 object-cover"
                                />
                            ) : (
                                <div className="w-full h-24 bg-slate-100 flex items-center justify-center">
                                    <Paperclip className="w-8 h-8 text-slate-400" />
                                </div>
                            )}
                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <button
                                    onClick={() => onRemoveAttachment(att.id)}
                                    className="p-2 bg-red-500 text-white rounded-full hover:bg-red-600"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                            <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-xs p-1 truncate">
                                {att.name}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default ImagePaste;
