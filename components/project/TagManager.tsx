import React, { useState } from 'react';
import { Tag, X, Plus, Filter } from 'lucide-react';

interface TagManagerProps {
    availableTags: string[];
    selectedTags: string[];
    onTagSelect: (tag: string) => void;
    onTagRemove: (tag: string) => void;
    onTagCreate: (tag: string) => void;
    mode?: 'filter' | 'edit';
}

const TAG_COLORS: Record<string, string> = {
    'AI': 'bg-purple-100 text-purple-700 border-purple-200',
    'Burp Import': 'bg-orange-100 text-orange-700 border-orange-200',
    'ZAP Import': 'bg-green-100 text-green-700 border-green-200',
    'Critical': 'bg-red-100 text-red-700 border-red-200',
    'Priority': 'bg-yellow-100 text-yellow-700 border-yellow-200',
    'default': 'bg-slate-100 text-slate-700 border-slate-200',
};

const getTagColor = (tag: string): string => {
    return TAG_COLORS[tag] || TAG_COLORS.default;
};

const TagManager: React.FC<TagManagerProps> = ({
    availableTags,
    selectedTags,
    onTagSelect,
    onTagRemove,
    onTagCreate,
    mode = 'filter'
}) => {
    const [newTag, setNewTag] = useState('');
    const [isAdding, setIsAdding] = useState(false);

    const handleCreateTag = () => {
        if (newTag.trim() && !availableTags.includes(newTag.trim())) {
            onTagCreate(newTag.trim());
            setNewTag('');
            setIsAdding(false);
        }
    };

    const unselectedTags = availableTags.filter(t => !selectedTags.includes(t));

    return (
        <div className="space-y-3">
            {/* Selected Tags */}
            {selectedTags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                    {selectedTags.map(tag => (
                        <span
                            key={tag}
                            className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium border ${getTagColor(tag)}`}
                        >
                            <Tag className="w-3 h-3" />
                            {tag}
                            <button
                                onClick={() => onTagRemove(tag)}
                                className="hover:bg-black/10 rounded-full p-0.5"
                            >
                                <X className="w-3 h-3" />
                            </button>
                        </span>
                    ))}
                </div>
            )}

            {/* Available Tags */}
            <div className="flex flex-wrap items-center gap-2">
                {mode === 'filter' && (
                    <span className="text-xs text-slate-500 flex items-center gap-1">
                        <Filter className="w-3 h-3" />
                        Filter:
                    </span>
                )}

                {unselectedTags.map(tag => (
                    <button
                        key={tag}
                        onClick={() => onTagSelect(tag)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200 transition-colors"
                    >
                        <Tag className="w-3 h-3" />
                        {tag}
                    </button>
                ))}

                {/* Add New Tag */}
                {mode === 'edit' && (
                    <>
                        {isAdding ? (
                            <div className="flex items-center gap-1">
                                <input
                                    type="text"
                                    value={newTag}
                                    onChange={(e) => setNewTag(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleCreateTag()}
                                    placeholder="Tag mới..."
                                    className="w-24 px-2 py-1 text-xs border border-slate-300 rounded focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                    autoFocus
                                />
                                <button
                                    onClick={handleCreateTag}
                                    className="p-1 text-green-600 hover:bg-green-50 rounded"
                                >
                                    <Plus className="w-3 h-3" />
                                </button>
                                <button
                                    onClick={() => { setIsAdding(false); setNewTag(''); }}
                                    className="p-1 text-slate-500 hover:bg-slate-100 rounded"
                                >
                                    <X className="w-3 h-3" />
                                </button>
                            </div>
                        ) : (
                            <button
                                onClick={() => setIsAdding(true)}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium text-indigo-600 hover:bg-indigo-50 border border-dashed border-indigo-300 transition-colors"
                            >
                                <Plus className="w-3 h-3" />
                                Thêm tag
                            </button>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default TagManager;
