import React, { useState } from 'react';
import { Keyboard, Command } from 'lucide-react';

interface KeyboardShortcutsHelpProps {
    isOpen: boolean;
    onClose: () => void;
}

const shortcuts = [
    { keys: ['Ctrl', 'K'], description: 'Mở Command Palette' },
    { keys: ['Ctrl', 'B'], description: 'Toggle Sidebar' },
    { keys: ['Ctrl', 'Shift', 'D'], description: 'Mở Dashboard' },
    { keys: ['Ctrl', 'Shift', 'N'], description: 'Tạo Project mới' },
    { keys: ['Ctrl', 'Shift', 'I'], description: 'Import từ Burp/ZAP' },
    { keys: ['Ctrl', '/'], description: 'Hiển thị phím tắt' },
    { keys: ['Escape'], description: 'Đóng modal/dialog' },
];

const KeyboardShortcutsHelp: React.FC<KeyboardShortcutsHelpProps> = ({ isOpen, onClose }) => {
    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm"
            onClick={onClose}
        >
            <div
                className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-scale-in"
                onClick={e => e.stopPropagation()}
            >
                <div className="px-6 py-4 border-b border-slate-200 flex items-center gap-3">
                    <Keyboard className="w-5 h-5 text-indigo-600" />
                    <h2 className="text-lg font-bold text-slate-900">Phím tắt</h2>
                </div>

                <div className="p-4 space-y-2">
                    {shortcuts.map((shortcut, i) => (
                        <div key={i} className="flex items-center justify-between py-2">
                            <span className="text-slate-600">{shortcut.description}</span>
                            <div className="flex items-center gap-1">
                                {shortcut.keys.map((key, j) => (
                                    <React.Fragment key={j}>
                                        {j > 0 && <span className="text-slate-400">+</span>}
                                        <kbd className="px-2 py-1 bg-slate-100 rounded text-sm font-mono text-slate-700 border border-slate-200">
                                            {key}
                                        </kbd>
                                    </React.Fragment>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>

                <div className="px-6 py-3 border-t border-slate-100 bg-slate-50 text-center">
                    <button
                        onClick={onClose}
                        className="text-sm text-indigo-600 hover:underline"
                    >
                        Đóng (ESC)
                    </button>
                </div>
            </div>
        </div>
    );
};

export default KeyboardShortcutsHelp;
