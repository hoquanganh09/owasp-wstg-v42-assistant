import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Search, Command, ArrowRight, FileText, Folder, Shield, Zap } from 'lucide-react';
import { WSTGTest, Project } from '../../types';
import { WSTG_CATEGORIES } from '../../constants';

interface CommandPaletteProps {
    isOpen: boolean;
    onClose: () => void;
    onSelectTest: (test: WSTGTest) => void;
    onSelectProject: (projectId: string) => void;
    onAction: (action: string) => void;
    projects: Project[];
}

interface CommandItem {
    id: string;
    type: 'test' | 'project' | 'action';
    title: string;
    subtitle?: string;
    icon: React.ReactNode;
    action: () => void;
}

const CommandPalette: React.FC<CommandPaletteProps> = ({
    isOpen,
    onClose,
    onSelectTest,
    onSelectProject,
    onAction,
    projects
}) => {
    const [query, setQuery] = useState('');
    const [selectedIndex, setSelectedIndex] = useState(0);
    const inputRef = useRef<HTMLInputElement>(null);
    const listRef = useRef<HTMLDivElement>(null);

    // Build command list
    const allCommands: CommandItem[] = React.useMemo(() => {
        const commands: CommandItem[] = [];

        // Actions
        commands.push({
            id: 'action-new-project',
            type: 'action',
            title: 'Tạo Project mới',
            subtitle: 'Tạo một dự án pentest mới',
            icon: <Folder className="w-4 h-4 text-indigo-500" />,
            action: () => onAction('new-project'),
        });
        commands.push({
            id: 'action-dashboard',
            type: 'action',
            title: 'Mở Dashboard',
            subtitle: 'Xem thống kê tổng quan',
            icon: <Zap className="w-4 h-4 text-yellow-500" />,
            action: () => onAction('dashboard'),
        });
        commands.push({
            id: 'action-import',
            type: 'action',
            title: 'Import từ Burp/ZAP',
            subtitle: 'Import test cases từ tools',
            icon: <Shield className="w-4 h-4 text-green-500" />,
            action: () => onAction('import'),
        });

        // Projects
        projects.forEach(project => {
            commands.push({
                id: `project-${project.id}`,
                type: 'project',
                title: project.name,
                subtitle: `${project.testCases.length} test cases`,
                icon: <Folder className="w-4 h-4 text-blue-500" />,
                action: () => onSelectProject(project.id),
            });
        });

        // WSTG Tests
        WSTG_CATEGORIES.forEach(category => {
            category.tests.forEach(test => {
                commands.push({
                    id: `test-${test.id}`,
                    type: 'test',
                    title: `${test.id}: ${test.title}`,
                    subtitle: test.category,
                    icon: <FileText className="w-4 h-4 text-slate-400" />,
                    action: () => onSelectTest(test),
                });
            });
        });

        return commands;
    }, [projects, onSelectTest, onSelectProject, onAction]);

    // Filter commands
    const filteredCommands = React.useMemo(() => {
        if (!query) return allCommands.slice(0, 10);

        const lowerQuery = query.toLowerCase();
        return allCommands
            .filter(cmd =>
                cmd.title.toLowerCase().includes(lowerQuery) ||
                cmd.subtitle?.toLowerCase().includes(lowerQuery)
            )
            .slice(0, 10);
    }, [allCommands, query]);

    // Reset on open
    useEffect(() => {
        if (isOpen) {
            setQuery('');
            setSelectedIndex(0);
            setTimeout(() => inputRef.current?.focus(), 50);
        }
    }, [isOpen]);

    // Keyboard navigation
    const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
        switch (e.key) {
            case 'ArrowDown':
                e.preventDefault();
                setSelectedIndex(i => Math.min(i + 1, filteredCommands.length - 1));
                break;
            case 'ArrowUp':
                e.preventDefault();
                setSelectedIndex(i => Math.max(i - 1, 0));
                break;
            case 'Enter':
                e.preventDefault();
                if (filteredCommands[selectedIndex]) {
                    filteredCommands[selectedIndex].action();
                    onClose();
                }
                break;
            case 'Escape':
                onClose();
                break;
        }
    }, [filteredCommands, selectedIndex, onClose]);

    // Scroll selected into view
    useEffect(() => {
        const list = listRef.current;
        const selectedEl = list?.children[selectedIndex] as HTMLElement;
        if (selectedEl) {
            selectedEl.scrollIntoView({ block: 'nearest' });
        }
    }, [selectedIndex]);

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh] bg-black/50 backdrop-blur-sm"
            onClick={onClose}
        >
            <div
                className="w-full max-w-xl bg-white rounded-xl shadow-2xl overflow-hidden animate-scale-in"
                onClick={e => e.stopPropagation()}
            >
                {/* Search input */}
                <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-200">
                    <Search className="w-5 h-5 text-slate-400" />
                    <input
                        ref={inputRef}
                        type="text"
                        value={query}
                        onChange={e => { setQuery(e.target.value); setSelectedIndex(0); }}
                        onKeyDown={handleKeyDown}
                        placeholder="Tìm kiếm test, project, hoặc lệnh..."
                        className="flex-1 outline-none text-slate-700 placeholder-slate-400"
                    />
                    <kbd className="px-2 py-0.5 bg-slate-100 rounded text-xs text-slate-500">ESC</kbd>
                </div>

                {/* Results */}
                <div ref={listRef} className="max-h-80 overflow-auto py-2">
                    {filteredCommands.length === 0 ? (
                        <div className="px-4 py-8 text-center text-slate-400">
                            Không tìm thấy kết quả
                        </div>
                    ) : (
                        filteredCommands.map((cmd, i) => (
                            <button
                                key={cmd.id}
                                onClick={() => { cmd.action(); onClose(); }}
                                className={`w-full px-4 py-3 flex items-center gap-3 text-left transition-colors ${i === selectedIndex ? 'bg-indigo-50' : 'hover:bg-slate-50'
                                    }`}
                            >
                                {cmd.icon}
                                <div className="flex-1 min-w-0">
                                    <div className={`font-medium truncate ${i === selectedIndex ? 'text-indigo-700' : 'text-slate-700'}`}>
                                        {cmd.title}
                                    </div>
                                    {cmd.subtitle && (
                                        <div className="text-xs text-slate-500 truncate">{cmd.subtitle}</div>
                                    )}
                                </div>
                                {i === selectedIndex && (
                                    <ArrowRight className="w-4 h-4 text-indigo-500" />
                                )}
                            </button>
                        ))
                    )}
                </div>

                {/* Footer */}
                <div className="px-4 py-2 border-t border-slate-100 bg-slate-50 flex items-center gap-4 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                        <kbd className="px-1.5 py-0.5 bg-white rounded border">↑↓</kbd> để chọn
                    </span>
                    <span className="flex items-center gap-1">
                        <kbd className="px-1.5 py-0.5 bg-white rounded border">Enter</kbd> để mở
                    </span>
                </div>
            </div>
        </div>
    );
};

export default CommandPalette;
