import React, { useState, useRef, useCallback } from 'react';
import { Bold, Italic, Code, Link, Image, List, Eye, Edit3 } from 'lucide-react';
import MarkdownPreview from './MarkdownPreview';

interface RichTextEditorProps {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    minHeight?: string;
    onImagePaste?: (base64: string) => void;
}

const RichTextEditor: React.FC<RichTextEditorProps> = ({
    value,
    onChange,
    placeholder = 'Nhập nội dung...',
    minHeight = '200px',
    onImagePaste
}) => {
    const [isPreview, setIsPreview] = useState(false);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const insertText = useCallback((before: string, after: string = '') => {
        const textarea = textareaRef.current;
        if (!textarea) return;

        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const selectedText = value.substring(start, end);
        const newValue = value.substring(0, start) + before + selectedText + after + value.substring(end);

        onChange(newValue);

        // Set cursor position
        setTimeout(() => {
            textarea.focus();
            const newCursorPos = start + before.length + selectedText.length + after.length;
            textarea.setSelectionRange(newCursorPos, newCursorPos);
        }, 0);
    }, [value, onChange]);

    const handlePaste = useCallback((e: React.ClipboardEvent) => {
        const items = e.clipboardData.items;
        for (let i = 0; i < items.length; i++) {
            const item = items[i];
            if (item.type.startsWith('image/')) {
                e.preventDefault();
                const file = item.getAsFile();
                if (file) {
                    const reader = new FileReader();
                    reader.onload = (event) => {
                        const base64 = event.target?.result as string;
                        // Insert markdown image
                        insertText(`![Pasted Image](${base64})\n`);
                        onImagePaste?.(base64);
                    };
                    reader.readAsDataURL(file);
                }
                break;
            }
        }
    }, [insertText, onImagePaste]);

    const toolbarButtons = [
        { icon: Bold, action: () => insertText('**', '**'), title: 'Bold' },
        { icon: Italic, action: () => insertText('*', '*'), title: 'Italic' },
        { icon: Code, action: () => insertText('`', '`'), title: 'Code' },
        { icon: Link, action: () => insertText('[', '](url)'), title: 'Link' },
        { icon: List, action: () => insertText('- '), title: 'List' },
    ];

    return (
        <div className="border border-slate-300 dark:border-slate-600 rounded-lg overflow-hidden bg-white dark:bg-slate-800">
            {/* Toolbar */}
            <div className="flex items-center justify-between px-3 py-2 bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-700">
                <div className="flex items-center gap-1">
                    {toolbarButtons.map(({ icon: Icon, action, title }) => (
                        <button
                            key={title}
                            onClick={action}
                            disabled={isPreview}
                            className="p-1.5 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 rounded disabled:opacity-50"
                            title={title}
                        >
                            <Icon className="w-4 h-4" />
                        </button>
                    ))}
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setIsPreview(false)}
                        className={`flex items-center gap-1 px-2 py-1 text-xs rounded transition-colors ${!isPreview
                                ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300'
                                : 'text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                            }`}
                    >
                        <Edit3 className="w-3 h-3" /> Edit
                    </button>
                    <button
                        onClick={() => setIsPreview(true)}
                        className={`flex items-center gap-1 px-2 py-1 text-xs rounded transition-colors ${isPreview
                                ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300'
                                : 'text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                            }`}
                    >
                        <Eye className="w-3 h-3" /> Preview
                    </button>
                </div>
            </div>

            {/* Content */}
            {isPreview ? (
                <div className="p-4 prose prose-sm dark:prose-invert max-w-none" style={{ minHeight }}>
                    {value ? (
                        <MarkdownPreview content={value} />
                    ) : (
                        <p className="text-slate-400 italic">Không có nội dung để xem trước</p>
                    )}
                </div>
            ) : (
                <textarea
                    ref={textareaRef}
                    value={value}
                    onChange={e => onChange(e.target.value)}
                    onPaste={handlePaste}
                    placeholder={placeholder}
                    className="w-full p-4 text-sm text-slate-900 dark:text-slate-100 bg-transparent resize-none focus:outline-none"
                    style={{ minHeight }}
                />
            )}

            {/* Footer hint */}
            <div className="px-3 py-1.5 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-200 dark:border-slate-700">
                <p className="text-xs text-slate-400">
                    Hỗ trợ Markdown • Paste ảnh từ clipboard (Ctrl+V)
                </p>
            </div>
        </div>
    );
};

export default RichTextEditor;
